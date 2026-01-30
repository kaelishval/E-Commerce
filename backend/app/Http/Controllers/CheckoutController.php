<?php

namespace App\Http\Controllers;

use App\Http\Requests\Checkout\CreateCheckoutRequest;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Services\StripeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class CheckoutController extends Controller
{
    public function __construct(private StripeService $stripeService) {}

    public function validateCart(CreateCheckoutRequest $request): JsonResponse
    {
        $validatedItems = [];
        $errors = [];
        $total = 0;

        foreach ($request->items as $item) {
            $product = Product::find($item['product_id']);

            if (!$product) {
                $errors[] = ['product_id' => $item['product_id'], 'error' => 'Product not found'];
                continue;
            }

            if (!$product->is_active) {
                $errors[] = ['product_id' => $item['product_id'], 'error' => 'Product is no longer available'];
                continue;
            }

            if (!$product->hasStock($item['qty'])) {
                $errors[] = [
                    'product_id' => $item['product_id'],
                    'error' => "Only {$product->stock_qty} items available",
                    'available_qty' => $product->stock_qty,
                ];
                continue;
            }

            $lineTotal = $product->price * $item['qty'];
            $total += $lineTotal;

            $validatedItems[] = [
                'product_id' => $product->id,
                'name' => $product->name,
                'price' => $product->price,
                'qty' => $item['qty'],
                'line_total' => $lineTotal,
                'image_url' => $product->image_url,
            ];
        }

        if (!empty($errors)) {
            return response()->json(['valid' => false, 'errors' => $errors, 'items' => $validatedItems, 'total' => $total], 422);
        }

        return response()->json(['valid' => true, 'items' => $validatedItems, 'total' => $total]);
    }

    public function createSession(CreateCheckoutRequest $request): JsonResponse
    {
        $user = $request->user();

        try {
            return DB::transaction(function () use ($request, $user) {
                $items = [];
                $total = 0;
                $lineItems = [];

                foreach ($request->items as $item) {
                    $product = Product::lockForUpdate()->find($item['product_id']);

                    if (!$product || !$product->is_active) {
                        throw new \Exception("Product {$item['product_id']} is not available");
                    }

                    if (!$product->hasStock($item['qty'])) {
                        throw new \Exception("Insufficient stock for {$product->name}");
                    }

                    $lineTotal = $product->price * $item['qty'];
                    $total += $lineTotal;

                    $items[] = [
                        'product_id' => $product->id,
                        'qty' => $item['qty'],
                        'unit_price' => $product->price,
                        'line_total' => $lineTotal,
                    ];

                    $lineItems[] = [
                        'price_data' => [
                            'currency' => strtolower($product->currency),
                            'product_data' => [
                                'name' => $product->name,
                                'description' => $product->description ? substr($product->description, 0, 500) : null,
                                'images' => $product->image_url ? [$product->image_url] : [],
                            ],
                            'unit_amount' => $product->price,
                        ],
                        'quantity' => $item['qty'],
                    ];
                }

                $order = Order::create([
                    'user_id' => $user->id,
                    'status' => Order::STATUS_PENDING,
                    'total_amount' => $total,
                    'currency' => 'USD',
                ]);

                foreach ($items as $item) {
                    OrderItem::create([
                        'order_id' => $order->id,
                        'product_id' => $item['product_id'],
                        'qty' => $item['qty'],
                        'unit_price' => $item['unit_price'],
                        'line_total' => $item['line_total'],
                    ]);
                }

                $session = $this->stripeService->createCheckoutSession($lineItems, $order->id, $user->email);
                $order->update(['stripe_session_id' => $session->id]);

                return response()->json([
                    'session_id' => $session->id,
                    'checkout_url' => $session->url,
                    'order_id' => $order->id,
                ]);
            });
        } catch (\Exception $e) {
            Log::error('Checkout error: ' . $e->getMessage());
            return response()->json(['message' => $e->getMessage()], 422);
        }
    }

    public function getSessionStatus(Request $request): JsonResponse
    {
        $sessionId = $request->get('session_id');
        if (!$sessionId) {
            return response()->json(['message' => 'Session ID required'], 400);
        }

        $order = Order::where('stripe_session_id', $sessionId)
            ->where('user_id', $request->user()->id)
            ->first();

        if (!$order) {
            return response()->json(['message' => 'Order not found'], 404);
        }

        return response()->json([
            'order_id' => $order->id,
            'status' => $order->status,
            'total' => $order->total_amount,
            'total_formatted' => '$' . number_format($order->total_amount / 100, 2),
        ]);
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Product;
use App\Services\StripeService;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class WebhookController extends Controller
{
    public function __construct(private StripeService $stripeService) {}

    public function handleStripe(Request $request): Response
    {
        $payload = $request->getContent();
        $sigHeader = $request->header('Stripe-Signature');

        if (!$sigHeader) {
            return response('Missing signature', 400);
        }

        try {
            $event = $this->stripeService->constructWebhookEvent($payload, $sigHeader);
        } catch (\Exception $e) {
            Log::warning('Stripe webhook error: ' . $e->getMessage());
            return response('Invalid signature', 400);
        }

        Log::info('Stripe webhook: ' . $event->type);

        switch ($event->type) {
            case 'checkout.session.completed':
                $this->handleCheckoutCompleted($event->data->object);
                break;
            case 'checkout.session.expired':
                $this->handleCheckoutExpired($event->data->object);
                break;
        }

        return response('OK', 200);
    }

    private function handleCheckoutCompleted($session): void
    {
        $sessionId = $session->id;
        $paymentIntentId = $session->payment_intent;

        try {
            DB::transaction(function () use ($sessionId, $paymentIntentId, $session) {
                $order = Order::where('stripe_session_id', $sessionId)->lockForUpdate()->first();

                if (!$order || $order->isPaid()) return;

                foreach ($order->items as $item) {
                    Product::where('id', $item->product_id)
                        ->where('stock_qty', '>=', $item->qty)
                        ->decrement('stock_qty', $item->qty);
                }

                $order->markAsPaid($paymentIntentId, [
                    'customer_email' => $session->customer_email ?? null,
                    'amount_total' => $session->amount_total,
                    'currency' => $session->currency,
                    'processed_at' => now()->toIso8601String(),
                ]);

                Log::info("Order {$order->id} marked as paid");
            });
        } catch (\Exception $e) {
            Log::error("Checkout webhook error: " . $e->getMessage());
        }
    }

    private function handleCheckoutExpired($session): void
    {
        $order = Order::where('stripe_session_id', $session->id)->first();
        if ($order && $order->isPending()) {
            $order->markAsCanceled();
        }
    }
}

<?php

namespace App\Http\Controllers;

use App\Http\Resources\OrderResource;
use App\Models\Order;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class OrderController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $orders = Order::where('user_id', $request->user()->id)
            ->with('items.product')
            ->orderBy('created_at', 'desc')
            ->paginate($request->get('per_page', 10));

        return OrderResource::collection($orders);
    }

    public function show(Request $request, Order $order): OrderResource|JsonResponse
    {
        if ($order->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Order not found'], 404);
        }

        return new OrderResource($order->load('items.product'));
    }

    public function adminIndex(Request $request): AnonymousResourceCollection
    {
        $query = Order::with(['user', 'items.product']);

        if ($request->has('status')) {
            $query->where('status', $request->get('status'));
        }

        return OrderResource::collection($query->orderBy('created_at', 'desc')->paginate($request->get('per_page', 20)));
    }

    public function adminShow(Order $order): OrderResource
    {
        return new OrderResource($order->load(['user', 'items.product']));
    }

    public function updateStatus(Request $request, Order $order): JsonResponse
    {
        $request->validate(['status' => ['required', 'in:pending,paid,canceled,failed']]);
        $order->update(['status' => $request->status]);

        return response()->json([
            'message' => 'Order status updated',
            'order' => new OrderResource($order->load('items.product')),
        ]);
    }
}

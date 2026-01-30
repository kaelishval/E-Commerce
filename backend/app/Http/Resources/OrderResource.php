<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'status' => $this->status,
            'total_amount' => $this->total_amount,
            'total_formatted' => '$' . number_format($this->total_amount / 100, 2),
            'currency' => $this->currency,
            'stripe_session_id' => $this->stripe_session_id,
            'items' => OrderItemResource::collection($this->whenLoaded('items')),
            'user' => $this->when($this->relationLoaded('user'), function () {
                return [
                    'id' => $this->user->id,
                    'name' => $this->user->name,
                    'email' => $this->user->email,
                ];
            }),
            'items_count' => $this->when($this->relationLoaded('items'), fn() => $this->items->sum('qty')),
            'created_at' => $this->created_at->toIso8601String(),
            'updated_at' => $this->updated_at->toIso8601String(),
        ];
    }
}

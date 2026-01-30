<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderItemResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'product_id' => $this->product_id,
            'qty' => $this->qty,
            'unit_price' => $this->unit_price,
            'unit_price_formatted' => '$' . number_format($this->unit_price / 100, 2),
            'line_total' => $this->line_total,
            'line_total_formatted' => '$' . number_format($this->line_total / 100, 2),
            'product' => $this->when($this->relationLoaded('product'), function () {
                return [
                    'id' => $this->product->id,
                    'name' => $this->product->name,
                    'image_url' => $this->product->image_url,
                ];
            }),
        ];
    }
}

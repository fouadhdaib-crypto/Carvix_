<?php

namespace App\Http\Resources\Api\Seller;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SellerOrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'recipient_name' => $this->order?->shipping_address['name'] ?? null,
            'customer_name' => $this->order?->user?->name,
            'order_number' => $this->order?->order_number,
            'fulfillment_status' => $this->fulfillment_status,
            'currency' => $this->currency,
            'subtotal' => $this->subtotal,
            'shipping_total' => $this->shipping_total,
            'grand_total' => $this->grand_total,
            'shipping_carrier' => $this->shipping_carrier,
            'tracking_number' => $this->tracking_number,
            'shipped_at' => $this->shipped_at,
            'delivered_at' => $this->delivered_at,
            'placed_at' => $this->order?->getAttribute('placed_at') ?? $this->order?->created_at,
            'shipping_address' => $this->order?->shipping_address,
            'items' => OrderItemResource::collection($this->whenLoaded('orderItems')),
        ];
    }
}

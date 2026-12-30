<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SellerOrder extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_id',
        'seller_id',
        'currency',
        'subtotal',
        'shipping_total',
        'grand_total',
        'fulfillment_status',
        'shipping_carrier',
        'tracking_number',
        'shipped_at',
        'delivered_at',
    ];

    protected function casts(): array
    {
        return [
            'subtotal' => 'decimal:3',
            'shipping_total' => 'decimal:3',
            'grand_total' => 'decimal:3',
            'shipped_at' => 'datetime',
            'delivered_at' => 'datetime',
        ];
    }

    // Older shipments used a different name for the same starting state.
    public function getFulfillmentStatusAttribute($value)
    {
        return $value === 'unfulfilled' ? 'pending' : $value;
    }

    public function scopeUnfinished($query)
    {
        return $query->whereNotIn('fulfillment_status', ['delivered', 'cancelled'])
            ->whereHas('order', fn ($order) => $order->whereNotIn('status', ['delivered', 'cancelled']));
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function seller(): BelongsTo
    {
        return $this->belongsTo(Seller::class);
    }

    public function orderItems(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function sellerTransfers(): HasMany
    {
        return $this->hasMany(SellerTransfer::class);
    }
}
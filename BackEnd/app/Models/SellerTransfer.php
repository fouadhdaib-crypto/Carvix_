<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SellerTransfer extends Model
{
    use HasFactory;

    protected $fillable = [
        'payment_id',
        'seller_order_id',
        'stripe_transfer_id',
        'idempotency_key',
        'amount_minor',
        'gross_amount_minor',
        'commission_minor',
        'commission_bps',
        'reversed_amount_minor',
        'currency',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'amount_minor' => 'integer',
            'gross_amount_minor' => 'integer',
            'commission_minor' => 'integer',
            'commission_bps' => 'integer',
            'reversed_amount_minor' => 'integer',
        ];
    }

    public function payment(): BelongsTo
    {
        return $this->belongsTo(Payment::class);
    }

    public function sellerOrder(): BelongsTo
    {
        return $this->belongsTo(SellerOrder::class);
    }
}

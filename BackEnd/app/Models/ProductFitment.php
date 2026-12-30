<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductFitment extends Model
{
    use HasFactory;

    protected $fillable = [
        'product_id',
        'variant_id',
    ];

    public $timestamps = false;

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function carVariant(): BelongsTo
    {
        return $this->belongsTo(CarVariant::class, 'variant_id');
    }
}
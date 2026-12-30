<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserCar extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'variant_id',
        'year',
        'mileage',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'year' => 'integer',
            'mileage' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function carVariant(): BelongsTo
    {
        return $this->belongsTo(CarVariant::class, 'variant_id');
    }
}

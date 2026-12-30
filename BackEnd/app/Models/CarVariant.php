<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CarVariant extends Model
{
    use HasFactory;

    protected $fillable = [
        'model_id',
        'trim',
        'year_from',
        'year_to',
        'body_type',
        'drivetrain',
        'engine_code',
        'transmission',
    ];

    public function carModel(): BelongsTo
    {
        return $this->belongsTo(CarModel::class, 'model_id');
    }

    public function userCars(): HasMany
    {
        return $this->hasMany(UserCar::class, 'variant_id');
    }

    public function productFitments(): HasMany
    {
        return $this->hasMany(ProductFitment::class, 'variant_id');
    }
}
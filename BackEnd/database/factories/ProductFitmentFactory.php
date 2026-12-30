<?php

namespace Database\Factories;

use App\Models\CarVariant;
use App\Models\Product;
use App\Models\ProductFitment;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ProductFitment>
 */
class ProductFitmentFactory extends Factory
{
    protected $model = ProductFitment::class;

    public function definition(): array
    {
        return [
            'product_id' => Product::factory(),
            'variant_id' => CarVariant::factory(),
        ];
    }
}

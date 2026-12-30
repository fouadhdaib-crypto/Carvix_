<?php

namespace Database\Factories;

use App\Models\Product;
use App\Models\Seller;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    protected $model = Product::class;

    public function definition(): array
    {
        return [
            'seller_id' => Seller::factory(),
            'name' => fake()->words(3, true),
            'sku' => strtoupper(fake()->unique()->bothify('SKU-########')),
            'description' => fake()->paragraph(),
            'price' => fake()->randomFloat(3, 10, 2500),
            'currency' => 'USD',
            'stock_quantity' => fake()->numberBetween(1, 100),
            'status' => 'active',
        ];
    }
}

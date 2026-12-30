<?php

namespace Database\Seeders;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use Illuminate\Database\Seeder;

class CartItemSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        if (Product::query()->doesntExist()) {
            $this->call(ProductSeeder::class);
        }

        $products = Product::query()->get();

        Cart::query()->get()->each(function (Cart $cart) use ($products): void {
            $products->shuffle()->take(min(3, $products->count()))->each(
                function (Product $product) use ($cart): void {
                    CartItem::firstOrCreate(
                        [
                            'cart_id' => $cart->id,
                            'product_id' => $product->id,
                        ],
                        ['quantity' => fake()->numberBetween(1, 5)]
                    );
                }
            );
        });
    }
}

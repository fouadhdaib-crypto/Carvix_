<?php

namespace Database\Seeders;

use App\Models\CarVariant;
use App\Models\Product;
use App\Models\ProductFitment;
use Illuminate\Database\Seeder;

class ProductFitmentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        if (CarVariant::query()->doesntExist()) {
            $this->call(CarVariantSeeder::class);
        }

        if (Product::query()->doesntExist()) {
            $this->call(ProductSeeder::class);
        }

        $variants = CarVariant::query()->get();

        Product::query()->get()->each(function (Product $product) use ($variants): void {
            $variants->shuffle()->take(min(3, $variants->count()))->each(
                function (CarVariant $variant) use ($product): void {
                    ProductFitment::firstOrCreate([
                        'product_id' => $product->id,
                        'variant_id' => $variant->id,
                    ]);
                }
            );
        });
    }
}

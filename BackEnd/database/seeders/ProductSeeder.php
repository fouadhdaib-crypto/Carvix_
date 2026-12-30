<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\Seller;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        if (Seller::query()->doesntExist()) {
            $this->call(SellerSeeder::class);
        }

        Seller::query()->get()->each(function (Seller $seller): void {
            Product::factory()
                ->count(4)
                ->for($seller)
                ->create();
        });
    }
}

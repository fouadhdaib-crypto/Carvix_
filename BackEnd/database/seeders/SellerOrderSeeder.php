<?php

namespace Database\Seeders;

use App\Models\Order;
use App\Models\Seller;
use App\Models\SellerOrder;
use Illuminate\Database\Seeder;

class SellerOrderSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $sellers = Seller::query()->whereHas('products')->get();

        if ($sellers->isEmpty()) {
            $this->call(ProductSeeder::class);
            $sellers = Seller::query()->whereHas('products')->get();
        }

        Order::query()->get()->each(function (Order $order) use ($sellers): void {
            if ($order->sellerOrders()->exists()) {
                return;
            }

            $seller = $sellers->random();

            SellerOrder::factory()
                ->for($order)
                ->for($seller)
                ->create([
                    'currency' => $order->currency,
                ]);
        });
    }
}

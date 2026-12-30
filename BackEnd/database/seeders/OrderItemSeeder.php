<?php

namespace Database\Seeders;

use App\Models\OrderItem;
use App\Models\Product;
use App\Models\SellerOrder;
use Illuminate\Database\Seeder;

class OrderItemSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        SellerOrder::query()->with('seller.products', 'order')->get()->each(
            function (SellerOrder $sellerOrder): void {
                if ($sellerOrder->orderItems()->exists()) {
                    return;
                }

                $products = $sellerOrder->seller->products;
                $subtotal = 0;

                foreach ($products->shuffle()->take(min(3, $products->count())) as $product) {
                    $quantity = fake()->numberBetween(1, min(3, max(1, $product->stock_quantity)));
                    $unitPrice = (float) $product->price;
                    $lineTotal = round($unitPrice * $quantity, 3);

                    OrderItem::factory()
                        ->for($sellerOrder)
                        ->for($product)
                        ->create([
                            'product_name' => $product->name,
                            'sku' => $product->sku,
                            'unit_price' => $unitPrice,
                            'quantity' => $quantity,
                            'line_total' => $lineTotal,
                        ]);

                    $subtotal += $lineTotal;
                }

                $shippingTotal = 10.000;
                $sellerOrder->update([
                    'subtotal' => number_format($subtotal, 3, '.', ''),
                    'shipping_total' => number_format($shippingTotal, 3, '.', ''),
                    'grand_total' => number_format($subtotal + $shippingTotal, 3, '.', ''),
                ]);
                $sellerOrder->order->update([
                    'subtotal' => number_format($subtotal, 3, '.', ''),
                    'shipping_total' => number_format($shippingTotal, 3, '.', ''),
                    'grand_total' => number_format($subtotal + $shippingTotal, 3, '.', ''),
                ]);
            }
        );
    }
}

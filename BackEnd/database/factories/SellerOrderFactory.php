<?php

namespace Database\Factories;

use App\Models\Order;
use App\Models\Seller;
use App\Models\SellerOrder;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<SellerOrder>
 */
class SellerOrderFactory extends Factory
{
    protected $model = SellerOrder::class;

    public function definition(): array
    {
        $subtotal = fake()->randomFloat(3, 10, 2500);
        $shippingTotal = fake()->randomFloat(3, 0, 40);

        return [
            'order_id' => Order::factory(),
            'seller_id' => Seller::factory(),
            'currency' => 'USD',
            'subtotal' => $subtotal,
            'shipping_total' => $shippingTotal,
            'grand_total' => $subtotal + $shippingTotal,
            'fulfillment_status' => 'pending',
            'shipping_carrier' => null,
            'tracking_number' => null,
            'shipped_at' => null,
            'delivered_at' => null,
        ];
    }
}

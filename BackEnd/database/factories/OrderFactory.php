<?php

namespace Database\Factories;

use App\Models\Order;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Order>
 */
class OrderFactory extends Factory
{
    protected $model = Order::class;

    public function definition(): array
    {
        $subtotal = fake()->randomFloat(3, 10, 2500);
        $shippingTotal = fake()->randomFloat(3, 0, 40);

        return [
            'order_number' => strtoupper(fake()->unique()->bothify('ORD-########')),
            'user_id' => User::factory()->customer(),
            'currency' => 'USD',
            'subtotal' => $subtotal,
            'shipping_total' => $shippingTotal,
            'grand_total' => $subtotal + $shippingTotal,
            'status' => 'pending',
            'shipping_address' => [
                'name' => fake()->name(),
                'line1' => fake()->streetAddress(),
                'city' => fake()->city(),
                'state' => fake()->state(),
                'postal_code' => fake()->postcode(),
                'country' => fake()->countryCode(),
            ],
            'placed_at' => now(),
        ];
    }
}

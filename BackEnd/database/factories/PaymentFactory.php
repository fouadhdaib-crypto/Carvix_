<?php

namespace Database\Factories;

use App\Models\Order;
use App\Models\Payment;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Payment>
 */
class PaymentFactory extends Factory
{
    protected $model = Payment::class;

    public function definition(): array
    {
        return [
            'order_id' => Order::factory(),
            'stripe_checkout_session_id' => null,
            'stripe_payment_intent_id' => null,
            'stripe_charge_id' => null,
            'idempotency_key' => fake()->unique()->uuid(),
            'amount_minor' => fake()->numberBetween(1000, 250000),
            'currency' => 'USD',
            'status' => 'pending',
            'paid_at' => null,
        ];
    }
}

<?php

namespace Database\Factories;

use App\Models\Payment;
use App\Models\SellerOrder;
use App\Models\SellerTransfer;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<SellerTransfer>
 */
class SellerTransferFactory extends Factory
{
    protected $model = SellerTransfer::class;

    public function definition(): array
    {
        return [
            'payment_id' => Payment::factory(),
            'seller_order_id' => SellerOrder::factory(),
            'stripe_transfer_id' => null,
            'idempotency_key' => fake()->unique()->uuid(),
            'amount_minor' => fake()->numberBetween(1000, 250000),
            'reversed_amount_minor' => 0,
            'currency' => 'USD',
            'status' => 'pending',
        ];
    }
}

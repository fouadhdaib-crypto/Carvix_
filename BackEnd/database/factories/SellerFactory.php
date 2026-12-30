<?php

namespace Database\Factories;

use App\Models\Seller;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Seller>
 */
class SellerFactory extends Factory
{
    protected $model = Seller::class;

    public function definition(): array
    {
        return [
            'user_id' => User::factory()->seller(),
            'store_name' => fake()->unique()->company(),
            'approval_status' => fake()->randomElement(['pending', 'approved']),
            'stripe_account_id' => null,
            'stripe_onboarding_status' => null,
            'stripe_charges_enabled' => false,
            'stripe_payouts_enabled' => false,
        ];
    }

    public function approved(): static
    {
        return $this->state(fn (array $attributes) => [
            'approval_status' => 'approved',
        ]);
    }
}

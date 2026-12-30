<?php

namespace Database\Factories;

use App\Models\CarVariant;
use App\Models\User;
use App\Models\UserCar;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<UserCar>
 */
class UserCarFactory extends Factory
{
    protected $model = UserCar::class;

    public function definition(): array
    {
        return [
            'user_id' => User::factory()->customer(),
            'variant_id' => CarVariant::factory(),
            'year' => fake()->numberBetween(2000, (int) date('Y')),
            'mileage' => fake()->optional()->numberBetween(0, 300000),
        ];
    }
}

<?php

namespace Database\Factories;

use App\Models\CarModel;
use App\Models\CarVariant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<CarVariant>
 */
class CarVariantFactory extends Factory
{
    protected $model = CarVariant::class;

    public function definition(): array
    {
        $yearFrom = fake()->numberBetween(2000, (int) date('Y'));

        return [
            'model_id' => CarModel::factory(),
            'trim' => fake()->optional()->randomElement(['Base', 'Sport', 'Premium', 'Limited']),
            'year_from' => $yearFrom,
            'year_to' => fake()->optional(0.7)->numberBetween($yearFrom, (int) date('Y')),
            'body_type' => fake()->randomElement(['sedan', 'SUV', 'hatchback', 'coupe', 'pickup']),
            'drivetrain' => fake()->randomElement(['FWD', 'RWD', 'AWD', '4WD']),
            'engine_code' => strtoupper(fake()->bothify('??##')),
            'transmission' => fake()->randomElement(['automatic', 'manual', 'CVT']),
        ];
    }
}

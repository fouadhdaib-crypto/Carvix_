<?php

namespace Database\Seeders;

use App\Models\CarVariant;
use App\Models\User;
use App\Models\UserCar;
use Illuminate\Database\Seeder;

class UserCarSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        if (CarVariant::query()->doesntExist()) {
            $this->call(CarVariantSeeder::class);
        }

        $variants = CarVariant::query()->get();

        User::query()->where('role', 'customer')->get()->each(
            function (User $user) use ($variants): void {
                $variant = $variants->random();
                $lastYear = $variant->year_to ?? (int) date('Y');

                UserCar::factory()
                    ->for($user)
                    ->for($variant, 'carVariant')
                    ->create([
                        'year' => fake()->numberBetween($variant->year_from, $lastYear),
                    ]);
            }
        );
    }
}

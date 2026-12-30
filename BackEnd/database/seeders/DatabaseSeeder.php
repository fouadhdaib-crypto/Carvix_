<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            UserSeeder::class,
            CarBrandSeeder::class,
            CarModelSeeder::class,
            CarVariantSeeder::class,
            ManufacturerSeeder::class,
            SellerSeeder::class,
            UserCarSeeder::class,
            // Commerce demo data is seeded explicitly when needed for tests.
        ]);
    }
}

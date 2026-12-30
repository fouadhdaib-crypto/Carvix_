<?php

namespace Database\Seeders;

use App\Models\Manufacturer;
use Illuminate\Database\Seeder;

class ManufacturerSeeder extends Seeder
{
    /**
     * Seed recognizable vehicle makers and automotive parts brands.
     * These are master manufacturer records; seller access is controlled
     * separately through the seller_manufacturer pivot table.
     */
    public function run(): void
    {
        $manufacturers = [
            // Vehicle makers shown in the shop make filters (OEM parts).
            'Toyota',
            'BMW',
            'Honda',
            'Mercedes-Benz',
            'Hyundai',
            'BYD',
            'Changan',

            // Common automotive parts manufacturers and suppliers.
            'AISIN',
            'Akebono',
            'Bosch',
            'Brembo',
            'Continental',
            'DENSO',
            'FEBI Bilstein',
            'Gates',
            'HELLA',
            'KYB',
            'MAHLE',
            'MANN-FILTER',
            'Monroe',
            'NGK',
            'SKF',
            'TRW',
            'Valeo',
            'ZF',
        ];

        foreach ($manufacturers as $name) {
            Manufacturer::query()->firstOrCreate(['name' => $name]);
        }
    }
}

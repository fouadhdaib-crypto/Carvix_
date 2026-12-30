<?php

namespace Database\Seeders;

use App\Models\Manufacturer;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

/**
 * Local/demo helper: makes the seeded manufacturer catalog available to
 * seller accounts so the product form can be exercised without manual admin setup.
 * Run explicitly; it is intentionally not called by DatabaseSeeder.
 */
class SellerManufacturerSeeder extends Seeder
{
    public function run(): void
    {
        $manufacturerIds = Manufacturer::query()->pluck('id');
        $sellerIds = DB::table('sellers')
            ->join('users', 'users.id', '=', 'sellers.user_id')
            ->where('users.role', 'seller')
            ->pluck('sellers.id');
        $now = now();
        $assignments = [];

        foreach ($sellerIds as $sellerId) {
            foreach ($manufacturerIds as $manufacturerId) {
                $assignments[] = [
                    'seller_id' => $sellerId,
                    'manufacturer_id' => $manufacturerId,
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }
        }

        if ($assignments !== []) {
            DB::table('seller_manufacturer')->insertOrIgnore($assignments);
        }
    }
}

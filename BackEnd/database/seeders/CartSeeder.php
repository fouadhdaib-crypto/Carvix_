<?php

namespace Database\Seeders;

use App\Models\Cart;
use App\Models\User;
use Illuminate\Database\Seeder;

class CartSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::query()->where('role', 'customer')->get()->each(
            fn (User $user) => Cart::firstOrCreate(
                ['user_id' => $user->id],
                ['status' => 'active']
            )
        );
    }
}

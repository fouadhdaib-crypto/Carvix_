<?php

namespace Database\Seeders;

use App\Models\Order;
use App\Models\User;
use Illuminate\Database\Seeder;

class OrderSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::query()->where('role', 'customer')->get()->each(
            fn (User $user) => Order::factory()->for($user)->create()
        );
    }
}

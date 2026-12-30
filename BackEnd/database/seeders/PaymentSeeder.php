<?php

namespace Database\Seeders;

use App\Models\Order;
use App\Models\Payment;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class PaymentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        Order::query()->get()->each(function (Order $order): void {
            Payment::firstOrCreate(
                ['order_id' => $order->id],
                [
                    'idempotency_key' => (string) Str::uuid(),
                    'amount_minor' => (int) round((float) $order->grand_total * 100),
                    'currency' => $order->currency,
                    'status' => 'pending',
                ]
            );
        });
    }
}

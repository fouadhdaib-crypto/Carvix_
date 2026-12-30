<?php

namespace Database\Seeders;

use App\Models\Payment;
use App\Models\SellerTransfer;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class SellerTransferSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        Payment::query()->with('order.sellerOrders')->get()->each(
            function (Payment $payment): void {
                foreach ($payment->order->sellerOrders as $sellerOrder) {
                    SellerTransfer::firstOrCreate(
                        [
                            'payment_id' => $payment->id,
                            'seller_order_id' => $sellerOrder->id,
                        ],
                        [
                            'idempotency_key' => (string) Str::uuid(),
                            'amount_minor' => $payment->amount_minor,
                            'currency' => $payment->currency,
                            'status' => 'pending',
                        ]
                    );
                }
            }
        );
    }
}

<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Payment;
use App\Models\User;
use App\Models\UserAddress;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Validator;

class SimulatedPaymentService
{
    public function __construct(private PaymentMoney $money, private CheckoutQuoteService $quotes) {}

    public function checkout(User $user, int $addressId, string $requestKey, string $delivery = 'standard', ?string $expectedFingerprint = null, ?string $expectedAddressHash = null): Payment
    {
        Validator::make(['delivery' => $delivery], ['delivery' => ['required', Rule::in(CheckoutQuoteService::DELIVERY_OPTIONS)]])->validate();
        abort_unless(config('marketplace.simulated_payments_enabled'), 403, 'Simulated payments are disabled.');
        $basisPoints = (int) config('marketplace.commission_bps');
        abort_unless($basisPoints >= 0 && $basisPoints <= 10000, 500, 'Invalid commission configuration.');
        $key = 'simulation:'.$user->id.':'.$requestKey;

        return DB::transaction(function () use ($user, $addressId, $key, $basisPoints, $expectedFingerprint, $expectedAddressHash): Payment {
            // Serialize checkouts for this customer, including retries.
            User::query()->whereKey($user->id)->lockForUpdate()->firstOrFail();
            $existing = Payment::query()->where('idempotency_key', $key)->first();
            if ($existing !== null) {
                return $existing->load('order');
            }

            $address = $user->addresses()->whereKey($addressId)->lockForUpdate()->firstOrFail();
            if ($expectedAddressHash !== null && ! hash_equals($expectedAddressHash, CheckoutProgressService::hashAddress($address))) {
                throw ValidationException::withMessages(['address_id' => ['Your delivery address changed. Please review it again.']]);
            }
            $quote = $this->quotes->quote($user, true);
            if ($expectedFingerprint !== null && ! hash_equals($expectedFingerprint, $quote['fingerprint'])) {
                throw ValidationException::withMessages(['cart' => ['Your cart changed. Please review the order again.']]);
            }
            $currency = $quote['currency'];
            $total = $quote['total'];
            $groups = [];
            foreach ($quote['lines'] as $line) {
                $product = $line['product'];
                $groups[$product->seller_id][] = [$product, $line['quantity'], $line['unit'], $line['line']];
            }

            $order = $this->createOrder($user, $address, $currency, $total);
            foreach ($groups as $sellerId => $lines) {
                $this->createSellerOrder($order, (int) $sellerId, $lines, $currency);
            }
            $payment = $order->payments()->create([
                'idempotency_key' => $key,
                'amount_minor' => $total,
                'currency' => $currency,
                'status' => 'paid',
                'is_simulated' => true,
                'paid_at' => now(),
            ]);
            foreach ($order->sellerOrders()->get() as $sellerOrder) {
                $this->recordSellerTransfer($payment, $sellerOrder->id, $sellerOrder->subtotal, $currency, $basisPoints);
            }
            \App\Models\CartItem::query()->where('cart_id', $quote['cart_id'])->delete();

            return $payment->load('order');
        }, 3);
    }

    private function createOrder(User $user, UserAddress $address, string $currency, int $total): Order
    {
        return Order::query()->create([
            'order_number' => 'CVX-'.Str::upper((string) Str::ulid()),
            'user_id' => $user->id,
            'currency' => $currency,
            'subtotal' => $this->money->toDecimal($total, $currency),
            'shipping_total' => 0,
            'grand_total' => $this->money->toDecimal($total, $currency),
            'status' => 'paid',
            'shipping_address' => $address->only(['label', 'name', 'phone', 'address', 'city', 'district', 'notes']),
            'placed_at' => now(),
        ]);
    }

    private function createSellerOrder(Order $order, int $sellerId, array $lines, string $currency): void
    {
        $subtotal = array_sum(array_column($lines, 3));
        $sellerOrder = $order->sellerOrders()->create([
            'seller_id' => $sellerId,
            'currency' => $currency,
            'subtotal' => $this->money->toDecimal($subtotal, $currency),
            'shipping_total' => 0,
            'grand_total' => $this->money->toDecimal($subtotal, $currency),
            'fulfillment_status' => 'pending',
        ]);

        foreach ($lines as [$product, $quantity, $unit, $line]) {
            $sellerOrder->orderItems()->create([
                'product_id' => $product->id,
                'product_name' => $product->name,
                'sku' => $product->sku,
                'unit_price' => $this->money->toDecimal($unit, $currency),
                'quantity' => $quantity,
                'line_total' => $this->money->toDecimal($line, $currency),
            ]);
            $product->decrement('stock_quantity', $quantity);
        }
    }

    private function recordSellerTransfer(Payment $payment, int $sellerOrderId, string $subtotal, string $currency, int $basisPoints): void
    {
        $gross = $this->money->toMinor($subtotal, $currency);
        $commission = $this->money->commission($gross, $basisPoints);
        $payment->sellerTransfers()->create([
            'seller_order_id' => $sellerOrderId,
            'idempotency_key' => 'simulation:'.$payment->id.':'.$sellerOrderId,
            'gross_amount_minor' => $gross,
            'commission_minor' => $commission,
            'commission_bps' => $basisPoints,
            'amount_minor' => $gross - $commission,
            'reversed_amount_minor' => 0,
            'currency' => $currency,
            'status' => 'simulated',
        ]);
    }
}

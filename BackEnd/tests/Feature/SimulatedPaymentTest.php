<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\SimulatedPaymentService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Tests\TestCase;

class SimulatedPaymentTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        // Never use the project's configured database for these tests.
        config([
            'database.default' => 'sqlite',
            'database.connections.sqlite.database' => ':memory:',
            'marketplace.simulated_payments_enabled' => true,
            'marketplace.commission_bps' => 1000,
        ]);
        DB::purge('sqlite');
        $tables = [
            'users' => 'id INTEGER PRIMARY KEY, role TEXT, deleted_at TEXT',
            'user_addresses' => 'id INTEGER PRIMARY KEY, user_id INTEGER, label TEXT, name TEXT, phone TEXT, address TEXT, city TEXT, district TEXT, notes TEXT, is_default INTEGER DEFAULT 0',
            'sellers' => 'id INTEGER PRIMARY KEY, user_id INTEGER, approval_status TEXT, is_active INTEGER',
            'products' => 'id INTEGER PRIMARY KEY, seller_id INTEGER, name TEXT, sku TEXT, price TEXT, currency TEXT, stock_quantity INTEGER, status TEXT, is_active INTEGER, updated_at TEXT',
            'carts' => 'id INTEGER PRIMARY KEY, user_id INTEGER, status TEXT',
            'cart_items' => 'id INTEGER PRIMARY KEY, cart_id INTEGER, product_id INTEGER, quantity INTEGER',
            'orders' => 'id INTEGER PRIMARY KEY, order_number TEXT UNIQUE, user_id INTEGER, currency TEXT, subtotal TEXT, shipping_total TEXT, grand_total TEXT, status TEXT, shipping_address TEXT, placed_at TEXT, deleted_at TEXT, created_at TEXT, updated_at TEXT',
            'seller_orders' => 'id INTEGER PRIMARY KEY, order_id INTEGER, seller_id INTEGER, currency TEXT, subtotal TEXT, shipping_total TEXT, grand_total TEXT, fulfillment_status TEXT, created_at TEXT, updated_at TEXT',
            'order_items' => 'id INTEGER PRIMARY KEY, seller_order_id INTEGER, product_id INTEGER, product_name TEXT, sku TEXT, unit_price TEXT, quantity INTEGER, line_total TEXT, created_at TEXT, updated_at TEXT',
            'payments' => 'id INTEGER PRIMARY KEY, order_id INTEGER, idempotency_key TEXT UNIQUE, amount_minor INTEGER, currency TEXT, status TEXT, is_simulated INTEGER, paid_at TEXT, created_at TEXT, updated_at TEXT',
            'seller_transfers' => 'id INTEGER PRIMARY KEY, payment_id INTEGER, seller_order_id INTEGER, idempotency_key TEXT UNIQUE, gross_amount_minor INTEGER, commission_minor INTEGER, commission_bps INTEGER, amount_minor INTEGER, reversed_amount_minor INTEGER, currency TEXT, status TEXT, created_at TEXT, updated_at TEXT',
        ];
        foreach ($tables as $name => $columns) {
            DB::statement("CREATE TABLE {$name} ({$columns})");
        }
        DB::table('users')->insert(['id' => 1, 'role' => 'customer']);
        DB::table('user_addresses')->insert(['id' => 1, 'user_id' => 1, 'name' => 'Test', 'address' => 'Amman']);
        DB::table('sellers')->insert([
            ['id' => 1, 'user_id' => 2, 'approval_status' => 'approved', 'is_active' => 1],
            ['id' => 2, 'user_id' => 3, 'approval_status' => 'approved', 'is_active' => 1],
        ]);
        DB::table('products')->insert([
            ['id' => 1, 'seller_id' => 1, 'name' => 'Filter', 'sku' => 'F1', 'price' => '10.000', 'currency' => 'JOD', 'stock_quantity' => 5, 'status' => 'active', 'is_active' => 1],
            ['id' => 2, 'seller_id' => 2, 'name' => 'Brake pads', 'sku' => 'B1', 'price' => '20.000', 'currency' => 'JOD', 'stock_quantity' => 5, 'status' => 'active', 'is_active' => 1],
        ]);
        DB::table('carts')->insert(['id' => 1, 'user_id' => 1, 'status' => 'active']);
        DB::table('cart_items')->insert([
            ['id' => 1, 'cart_id' => 1, 'product_id' => 1, 'quantity' => 2],
            ['id' => 2, 'cart_id' => 1, 'product_id' => 2, 'quantity' => 1],
        ]);
    }

    public function test_checkout_splits_money_and_retries_without_duplicate_orders(): void
    {
        $user = User::findOrFail(1);
        $service = app(SimulatedPaymentService::class);
        $key = (string) Str::uuid();
        $payment = $service->checkout($user, 1, $key);
        $retry = $service->checkout($user, 1, $key);

        $this->assertSame($payment->id, $retry->id);
        $this->assertSame(40000, $payment->amount_minor);
        $this->assertSame(4000, (int) DB::table('seller_transfers')->sum('commission_minor'));
        $this->assertSame(36000, (int) DB::table('seller_transfers')->sum('amount_minor'));
        $this->assertDatabaseCount('orders', 1);
        $this->assertDatabaseCount('seller_transfers', 2);
        $this->assertDatabaseCount('cart_items', 0);
        $this->assertDatabaseHas('products', ['id' => 1, 'stock_quantity' => 3]);
    }

    public function test_unavailable_stock_does_not_create_an_order(): void
    {
        DB::table('products')->where('id', 1)->update(['stock_quantity' => 1]);
        $this->actingAs(User::findOrFail(1))->postJson('/api/customer/payments/simulate', [
            'address_id' => 1, 'idempotency_key' => (string) Str::uuid(),
        ])->assertUnprocessable();
        $this->assertDatabaseCount('orders', 0);
        $this->assertDatabaseCount('cart_items', 2);
    }

    public function test_payment_and_earnings_are_visible_only_to_their_owners(): void
    {
        DB::table('users')->insert([
            ['id' => 2, 'role' => 'seller'],
            ['id' => 3, 'role' => 'seller'],
            ['id' => 4, 'role' => 'admin'],
        ]);
        $this->completeCheckoutSteps();
        $response = $this->postJson('/shop/checkout/pay', [
            'idempotency_key' => (string) Str::uuid(),
        ])->assertOk();
        $paymentId = $response->json('data.payment_id');

        $this->actingAs(User::findOrFail(2))->getJson('/api/customer/payments/'.$paymentId)->assertForbidden();
        $this->actingAs(User::findOrFail(2))->getJson('/api/seller/transfers')
            ->assertOk()->assertJsonCount(1, 'data');
        $this->actingAs(User::findOrFail(4))->getJson('/api/admin/commissions')
            ->assertOk()->assertJsonPath('data.0.commission_minor', 4000);
    }

    private function completeCheckoutSteps(): void
    {
        $this->actingAs(User::findOrFail(1))->postJson('/shop/checkout/advance', [
            'step' => 'address', 'address_id' => 1,
        ])->assertOk()->assertJsonPath('data.step', 'delivery');
        $this->postJson('/shop/checkout/advance', [
            'step' => 'delivery', 'delivery' => 'standard',
        ])->assertOk()->assertJsonPath('data.step', 'review');
        $this->postJson('/shop/checkout/advance', [
            'step' => 'review',
        ])->assertOk()->assertJsonPath('data.step', 'payment');
    }

    public function test_checkout_blocks_skipping_and_invalid_address_or_delivery(): void
    {
        $this->actingAs(User::findOrFail(1))->getJson('/shop/checkout/state?step=payment')
            ->assertOk()->assertJsonPath('data.step', 'address')->assertJsonPath('data.completed', 0);
        $this->postJson('/shop/checkout/advance', ['step' => 'review'])->assertConflict();
        $this->postJson('/shop/checkout/advance', ['step' => 'address', 'address_id' => 999])->assertUnprocessable();
        $this->postJson('/shop/checkout/pay', ['idempotency_key' => (string) Str::uuid()])->assertConflict();
        $this->postJson('/shop/checkout/advance', ['step' => 'address', 'address_id' => 1])->assertOk();
        $this->postJson('/shop/checkout/advance', ['step' => 'delivery', 'delivery' => 'invalid'])->assertUnprocessable();
        $this->getJson('/shop/checkout/state?step=payment')->assertOk()->assertJsonPath('data.step', 'delivery');
    }

    public function test_changed_cart_requires_review_again_and_prices_are_rounded(): void
    {
        DB::table('products')->where('id', 1)->update(['price' => '1833.447', 'currency' => 'USD']);
        DB::table('products')->where('id', 2)->update(['currency' => 'USD']);
        $this->actingAs(User::findOrFail(1))->getJson('/shop/checkout/state')
            ->assertOk()->assertJsonPath('data.quote.subtotal', '3686.90');
        $this->completeCheckoutSteps();
        DB::table('products')->where('id', 1)->update(['price' => '1834.000']);
        $this->postJson('/shop/checkout/pay', ['idempotency_key' => (string) Str::uuid()])->assertConflict();
        $this->getJson('/shop/checkout/state?step=payment')->assertOk()->assertJsonPath('data.step', 'address');
        $this->assertDatabaseCount('orders', 0);
    }

    public function test_changed_address_requires_review_and_foreign_addresses_are_rejected(): void
    {
        DB::table('user_addresses')->insert(['id' => 2, 'user_id' => 2, 'name' => 'Other', 'address' => 'Other address']);
        $this->actingAs(User::findOrFail(1))->postJson('/shop/checkout/advance', [
            'step' => 'address', 'address_id' => 2,
        ])->assertUnprocessable();

        $this->completeCheckoutSteps();
        DB::table('user_addresses')->where('id', 1)->update(['address' => 'New address']);
        $this->getJson('/shop/checkout/state?step=payment')->assertOk()->assertJsonPath('data.step', 'address');
        $this->postJson('/shop/checkout/pay', ['idempotency_key' => (string) Str::uuid()])->assertConflict();
        $this->assertDatabaseCount('orders', 0);
    }

    public function test_empty_cart_and_guest_checkout_are_blocked(): void
    {
        $this->getJson('/shop/checkout/state')->assertUnauthorized();
        DB::table('cart_items')->delete();
        $this->actingAs(User::findOrFail(1))->getJson('/shop/checkout/state')->assertUnprocessable();
        $this->assertDatabaseCount('orders', 0);
    }
}

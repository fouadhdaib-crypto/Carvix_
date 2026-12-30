<?php

namespace Tests\Feature\Api\Seller;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Seller;
use App\Models\SellerOrder;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SellerOrderApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_unfulfilled_order_can_be_prepared_and_filtered(): void
    {
        $seller = $this->makeSeller();
        $order = $this->makeSellerOrder($seller, 'unfulfilled');
        $this->actingAs($seller['user']);
        $url = '/api/seller/orders';
        $customer = User::factory()->create(['name' => 'Customer Example']);
        $order->order()->update(['user_id' => $customer->id]);
        $this->getJson($url.'?search=Example')->assertOk()
            ->assertJsonPath('data.0.customer_name', $customer->name)
            ->assertJsonPath('seller_name', $seller['user']->name)
            ->assertJsonPath('store_name', $order->seller->store_name);
        $this->getJson($url.'?fulfillment_status=preparing')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson($url.'?fulfillment_status=pending')->assertOk()->assertJsonPath('data.0.fulfillment_status', 'pending');
        $this->patchJson($url.'/'.$order->id.'/status', ['status' => 'preparing'])->assertOk();
        $this->getJson($url.'?fulfillment_status=preparing&date_to=2099-01-01')->assertOk()->assertJsonPath('data.0.id', $order->id);
        $this->getJson($url.'?fulfillment_status=unfulfilled')->assertOk()->assertJsonCount(0, 'data');
    }

    public function test_seller_cannot_view_another_sellers_order(): void
    {
        $seller = $this->makeSeller();
        $otherSeller = $this->makeSeller();
        $sellerOrder = $this->makeSellerOrder($otherSeller, 'pending');

        $this->actingAs($seller['user'])
            ->getJson('/api/seller/orders/'.$sellerOrder->id)
            ->assertForbidden();
    }

    public function test_invalid_fulfilment_transition_is_rejected(): void
    {
        $seller = $this->makeSeller();
        $sellerOrder = $this->makeSellerOrder($seller, 'pending');

        $this->actingAs($seller['user'])
            ->patchJson('/api/seller/orders/'.$sellerOrder->id.'/status', ['status' => 'delivered'])
            ->assertUnprocessable()
            ->assertJsonPath('errors.status.0', 'The requested fulfillment status transition is not allowed.');

        $this->assertDatabaseHas('seller_orders', [
            'id' => $sellerOrder->id,
            'fulfillment_status' => 'pending',
        ]);
    }

    public function test_shipped_and_delivered_transitions_set_their_timestamps(): void
    {
        $seller = $this->makeSeller();
        $sellerOrder = $this->makeSellerOrder($seller, 'preparing');

        $this->actingAs($seller['user'])
            ->patchJson('/api/seller/orders/'.$sellerOrder->id.'/status', [
                'status' => 'shipped',
                'shipping_carrier' => 'DHL',
                'tracking_number' => 'DHL-829145',
            ])
            ->assertOk()
            ->assertJsonPath('data.fulfillment_status', 'shipped')
            ->assertJsonPath('data.shipping_carrier', 'DHL')
            ->assertJsonPath('data.tracking_number', 'DHL-829145');

        $this->assertDatabaseHas('seller_orders', [
            'id' => $sellerOrder->id,
            'fulfillment_status' => 'shipped',
            'shipping_carrier' => 'DHL',
            'tracking_number' => 'DHL-829145',
        ]);
        $this->assertNotNull($sellerOrder->fresh()->shipped_at);

        $this->patchJson('/api/seller/orders/'.$sellerOrder->id.'/status', ['status' => 'delivered'])
            ->assertOk()
            ->assertJsonPath('data.fulfillment_status', 'delivered');

        $this->assertNotNull($sellerOrder->fresh()->delivered_at);
    }

    public function test_order_filters_and_pagination_work_for_the_signed_in_seller(): void
    {
        $seller = $this->makeSeller();
        $first = $this->makeSellerOrder($seller, 'pending', 'ORD-202601-001', '2026-01-03 12:00:00');
        $this->makeSellerOrder($seller, 'pending', 'ORD-202601-002', '2026-01-08 12:00:00');
        $this->makeSellerOrder($seller, 'shipped', 'ORD-202601-003', '2026-01-05 12:00:00');
        $this->makeSellerOrder($this->makeSeller(), 'pending', 'ORD-202601-004', '2026-01-04 12:00:00');

        $this->actingAs($seller['user'])
            ->getJson('/api/seller/orders?search=ORD-202601&fulfillment_status=pending&date_from=2026-01-01&date_to=2026-01-10&sort=placed_at&direction=asc&per_page=1&page=1')
            ->assertOk()
            ->assertJsonPath('meta.total', 2)
            ->assertJsonPath('meta.per_page', 1)
            ->assertJsonPath('data.0.id', $first->id)
            ->assertJsonCount(1, 'data');
    }

    public function test_show_returns_only_items_for_the_seller_order(): void
    {
        $seller = $this->makeSeller();
        $sellerOrder = $this->makeSellerOrder($seller, 'pending');
        $otherSellerOrder = $this->makeSellerOrder($this->makeSeller(), 'pending');
        $ownItem = OrderItem::factory()->create(['seller_order_id' => $sellerOrder->id, 'product_id' => null]);
        OrderItem::factory()->create(['seller_order_id' => $otherSellerOrder->id, 'product_id' => null]);

        $this->actingAs($seller['user'])
            ->getJson('/api/seller/orders/'.$sellerOrder->id)
            ->assertOk()
            ->assertJsonPath('data.items.0.id', $ownItem->id)
            ->assertJsonCount(1, 'data.items')
            ->assertJsonPath('data.shipping_address.city', 'Amman');
    }

    /** @return array{user: User, seller: Seller} */
    private function makeSeller(): array
    {
        $user = User::factory()->seller()->create();
        $seller = Seller::factory()->create(['user_id' => $user->id]);

        return compact('user', 'seller');
    }

    private function makeSellerOrder(array $sellerData, string $status, ?string $orderNumber = null, ?string $placedAt = null): SellerOrder
    {
        $order = Order::query()->create([
            'order_number' => $orderNumber ?? strtoupper(fake()->unique()->bothify('ORD-########')),
            'user_id' => User::factory()->customer()->create()->id,
            'currency' => 'JOD',
            'subtotal' => 50,
            'shipping_total' => 3,
            'grand_total' => 53,
            'status' => 'pending',
            'shipping_address' => ['name' => 'Sample Customer', 'city' => 'Amman', 'country' => 'JO'],
        ]);
        if ($placedAt !== null) {
            $order->created_at = $placedAt;
            $order->save();
        }

        return SellerOrder::factory()->create([
            'order_id' => $order->id,
            'seller_id' => $sellerData['seller']->id,
            'fulfillment_status' => $status,
        ]);
    }
}

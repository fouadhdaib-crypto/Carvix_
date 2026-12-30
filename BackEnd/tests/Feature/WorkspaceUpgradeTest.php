<?php

namespace Tests\Feature;

use App\Models\CarBrand;
use App\Models\Order;
use App\Models\Product;
use App\Models\Seller;
use App\Models\SellerOrder;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class WorkspaceUpgradeTest extends TestCase
{
    use RefreshDatabase;

    public function test_deactivation_protects_orders_and_hides_products(): void
    {
        $seller = Seller::factory()->approved()->create(['is_active' => true]);
        $product = Product::factory()->create(['seller_id' => $seller->id, 'status' => 'active', 'is_active' => true]);
        $order = SellerOrder::factory()->create(['seller_id' => $seller->id, 'order_id' => Order::factory()->create(['status' => 'paid'])->id]);
        $url = '/api/admin/sellers/'.$seller->id;
        $this->actingAs($seller->user)->patchJson($url.'/deactivate', ['reason' => 'Test'])->assertForbidden();
        $this->actingAs(User::factory()->create(['role' => 'admin']));
        $this->getJson('/api/admin/sellers/getAllSellers')->assertOk()->assertJsonPath('data.0.unfinished_count', 1);
        $this->patchJson($url.'/deactivate', ['reason' => 'Test'])->assertStatus(409);
        $order->update(['fulfillment_status' => 'delivered']);
        $this->patchJson($url.'/deactivate', ['reason' => 'Test'])->assertOk();
        $this->getJson('/api/products/'.$product->id)->assertNotFound();
        $this->getJson('/api/products')->assertJsonCount(0, 'data');
        $this->assertSame('Test', $seller->fresh()->deactivation_reason);
        $this->assertFalse($seller->fresh()->is_active);
        $this->patchJson($url.'/activate')->assertOk();
        $this->getJson('/api/products/'.$product->id)->assertOk();
        $this->assertModelExists($order);
    }

    public function test_pending_stores_must_be_approved_before_activation(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'admin']));
        $seller = Seller::factory()->create(['approval_status' => 'pending', 'is_active' => false]);
        $url = '/api/admin/sellers/'.$seller->id;
        $this->patchJson($url.'/activate')->assertStatus(409);
        $this->patchJson($url.'/approve')->assertOk();
        $this->assertTrue($seller->fresh()->is_active);
        $this->patchJson($url.'/deactivate')->assertUnprocessable();
        $this->deleteJson($url.'/permanent')->assertNotFound();
        $this->assertModelExists($seller);
    }

    public function test_sales_are_separated_by_currency_and_period(): void
    {
        $this->travelTo(now()->setDate(2026, 12, 14)->setTime(13, 0));
        $this->actingAs(User::factory()->create(['role' => 'admin']));
        Order::factory()->create(['status' => 'paid', 'grand_total' => 50]);
        Order::factory()->create(['status' => 'delivered', 'grand_total' => 60, 'currency' => 'JOD']);
        Order::factory()->create(['status' => 'pending', 'grand_total' => 90]);
        Order::factory()->create(['status' => 'shipped', 'grand_total' => 30, 'created_at' => now()->subDay()]);
        foreach (['today', 'week', 'month', 'year'] as $period) {
            $report = $this->getJson('/api/admin/orders/summary?period='.$period)->assertOk()->json('data');
            $this->assertSame(60.0, (float) $report['revenue']['JOD']);
            $this->assertSame(in_array($period, ['today', 'week']) ? 50.0 : 80.0, (float) $report['revenue']['USD']);
            if ($period === 'today') {
                $this->assertSame(30.0, (float) $report['previous']['USD']);
            }
        }
        $this->getJson('/api/admin/orders/summary?period=bad')->assertUnprocessable();
    }

    public function test_admin_cancellation_preserves_order_and_blocks_paid_orders(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'admin']));
        $pending = Order::factory()->create();
        $paid = Order::factory()->create(['status' => 'paid']);
        $this->putJson('/api/admin/orders/'.$pending->id, ['status' => 'cancelled'])->assertOk();
        $this->assertSame('cancelled', $pending->fresh()->status);
        $this->putJson('/api/admin/orders/'.$paid->id, ['status' => 'cancelled'])->assertUnprocessable();
    }

    public function test_access_and_session_controls(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create(['role' => 'seller']);
        $this->actingAs($admin);
        $this->putJson('/api/admin/users/'.$admin->id, ['disabled' => true])->assertUnprocessable();
        $this->putJson('/api/admin/users/'.$user->id, ['disabled' => true])->assertOk();
        $this->assertNotNull($user->fresh()->disabled_at);
        $this->actingAs($user->fresh())->withHeaders(['Origin' => 'http://localhost:5173'])->getJson('/api/seller/dashboard')->assertUnauthorized();
    }

    public function test_disabled_account_cannot_login(): void
    {
        $user = User::factory()->create(['disabled_at' => now()]);
        $this->postJson('/login', ['email' => $user->email, 'password' => 'password'])->assertUnprocessable();
    }

    public function test_variants_are_validated_and_stored(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'admin']));
        $brand = CarBrand::create(['name' => 'Demo']);
        $model = $brand->carModels()->create(['name' => 'Sample']);
        $path = '/api/admin/models/'.$model->id.'/variants';
        $fields = ['engine_code' => 'X', 'trim' => 'Demo', 'year_from' => 2011, 'year_to' => 2010];
        $this->postJson($path, $fields)->assertUnprocessable();
        $fields['year_to'] = 2014;
        $this->postJson($path, $fields)->assertNoContent();
        $this->getJson($path)->assertJsonPath('data.0.engine_code', 'X');
    }

    public function test_session_management_is_scoped_to_owner(): void
    {
        config(['session.driver' => 'database']);
        $user = User::factory()->create(['role' => 'admin']);
        $other = User::factory()->create(['role' => 'seller']);
        foreach ([$user, $other] as $account) {
            DB::table('sessions')->insert([
                'id' => 'test-'.$account->id, 'user_id' => $account->id, 'payload' => '', 'last_activity' => time(),
            ]);
        }
        $this->actingAs($user)->withHeaders(['Origin' => 'http://localhost:5173']);
        $this->getJson('/api/profile/sessions')->assertOk();
        $this->postJson('/api/profile/revoke', ['current_password' => 'incorrect'])->assertUnprocessable();
        $this->postJson('/api/profile/revoke', ['current_password' => 'password'])->assertNoContent();
        $this->assertDatabaseHas('sessions', ['id' => 'test-'.$other->id]);
        $this->assertDatabaseMissing('sessions', ['id' => 'test-'.$user->id]);
    }
}

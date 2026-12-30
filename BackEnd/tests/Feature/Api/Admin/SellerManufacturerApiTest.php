<?php

namespace Tests\Feature\Api\Admin;

use App\Models\Manufacturer;
use App\Models\Product;
use App\Models\Seller;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SellerManufacturerApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_non_admin_cannot_access_seller_manufacturer_assignment_api(): void
    {
        $seller = Seller::factory()->create();

        $this->actingAs(User::factory()->seller()->create())
            ->getJson("/api/admin/sellers/{$seller->id}/manufacturers")
            ->assertForbidden();
    }

    public function test_admin_can_list_assigned_and_available_manufacturers(): void
    {
        $seller = Seller::factory()->create();
        $assigned = Manufacturer::query()->create(['name' => 'Assigned Co']);
        $available = Manufacturer::query()->create(['name' => 'Available Co']);
        $seller->manufacturers()->attach($assigned->id);

        $this->actingAs(User::factory()->admin()->create())
            ->getJson("/api/admin/sellers/{$seller->id}/manufacturers")
            ->assertOk()
            ->assertJsonPath('data.assigned.0.id', $assigned->id)
            ->assertJsonPath('data.available.0.assigned', true)
            ->assertJsonPath('data.available.1.id', $available->id)
            ->assertJsonPath('data.available.1.assigned', false);
    }

    public function test_admin_can_sync_manufacturer_assignments(): void
    {
        $seller = Seller::factory()->create();
        $current = Manufacturer::query()->create(['name' => 'Current Co']);
        $replacement = Manufacturer::query()->create(['name' => 'Replacement Co']);
        $seller->manufacturers()->attach($current->id);

        $this->actingAs(User::factory()->admin()->create())
            ->putJson("/api/admin/sellers/{$seller->id}/manufacturers", [
                'manufacturer_ids' => [$replacement->id],
            ])
            ->assertOk()
            ->assertJsonPath('data.manufacturer_ids.0', $replacement->id)
            ->assertJsonPath('data.affected_products_count', 0);

        $this->assertDatabaseMissing('seller_manufacturer', [
            'seller_id' => $seller->id,
            'manufacturer_id' => $current->id,
        ]);
        $this->assertDatabaseHas('seller_manufacturer', [
            'seller_id' => $seller->id,
            'manufacturer_id' => $replacement->id,
        ]);
    }

    public function test_revoking_manufacturer_with_products_needs_confirmation_and_preserves_products(): void
    {
        $seller = Seller::factory()->create();
        $manufacturer = Manufacturer::query()->create(['name' => 'Acme Parts']);
        $seller->manufacturers()->attach($manufacturer->id);
        $affected = Product::factory()->create([
            'seller_id' => $seller->id,
            'manufacturer_id' => $manufacturer->id,
        ]);
        $legacy = Product::factory()->create([
            'seller_id' => $seller->id,
            'manufacturer_id' => null,
        ]);
        $admin = User::factory()->admin()->create();
        $url = "/api/admin/sellers/{$seller->id}/manufacturers";

        $this->actingAs($admin)
            ->putJson($url, ['manufacturer_ids' => []])
            ->assertStatus(409)
            ->assertJsonPath('affected_products_count', 1)
            ->assertJsonPath('manufacturers.0', 'Acme Parts');

        $this->assertDatabaseHas('seller_manufacturer', [
            'seller_id' => $seller->id,
            'manufacturer_id' => $manufacturer->id,
        ]);

        $this->putJson($url, ['manufacturer_ids' => [], 'confirm' => true])
            ->assertOk()
            ->assertJsonPath('data.affected_products_count', 1);

        $this->assertDatabaseMissing('seller_manufacturer', [
            'seller_id' => $seller->id,
            'manufacturer_id' => $manufacturer->id,
        ]);
        $this->assertDatabaseHas('products', ['id' => $affected->id, 'manufacturer_id' => $manufacturer->id]);
        $this->assertDatabaseHas('products', ['id' => $legacy->id, 'manufacturer_id' => null]);
    }
}

<?php

namespace Tests\Feature\Api\Seller;

use App\Models\Manufacturer;
use App\Models\Seller;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SellerStoreApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_seller_can_fetch_store_profile_and_authorized_manufacturers(): void
    {
        [$user, $seller] = $this->makeSeller();
        $manufacturer = Manufacturer::query()->create(['name' => 'Acme Parts']);
        $seller->manufacturers()->attach($manufacturer->id);

        $this->actingAs($user)
            ->getJson('/api/seller/store')
            ->assertOk()
            ->assertJsonPath('data.store_name', $seller->store_name)
            ->assertJsonPath('data.contact_email', null)
            ->assertJsonPath('data.manufacturers.0.id', $manufacturer->id)
            ->assertJsonPath('data.manufacturers.0.name', 'Acme Parts');
    }

    public function test_seller_can_update_store_fields_but_cannot_change_manufacturer_assignments(): void
    {
        [$user, $seller] = $this->makeSeller();
        $authorized = Manufacturer::query()->create(['name' => 'Authorized Co']);
        $unauthorized = Manufacturer::query()->create(['name' => 'Other Co']);
        $seller->manufacturers()->attach($authorized->id);

        $this->actingAs($user)
            ->putJson('/api/seller/store', [
                'store_name' => 'Carvix Auto Parts',
                'contact_email' => 'parts@example.com',
                'phone' => '+962 6 555 0101',
                'address' => 'Amman, Jordan',
                'return_policy' => 'Returns accepted within 14 days.',
                'manufacturers' => [$unauthorized->id],
            ])
            ->assertOk()
            ->assertJsonPath('data.store_name', 'Carvix Auto Parts')
            ->assertJsonPath('data.contact_email', 'parts@example.com')
            ->assertJsonPath('data.phone', '+962 6 555 0101')
            ->assertJsonPath('data.address', 'Amman, Jordan')
            ->assertJsonPath('data.return_policy', 'Returns accepted within 14 days.')
            ->assertJsonPath('data.manufacturers.0.id', $authorized->id)
            ->assertJsonCount(1, 'data.manufacturers');

        $this->assertDatabaseHas('seller_manufacturer', [
            'seller_id' => $seller->id,
            'manufacturer_id' => $authorized->id,
        ]);
        $this->assertDatabaseMissing('seller_manufacturer', [
            'seller_id' => $seller->id,
            'manufacturer_id' => $unauthorized->id,
        ]);
        $this->assertDatabaseHas('sellers', [
            'id' => $seller->id,
            'store_name' => 'Carvix Auto Parts',
            'contact_email' => 'parts@example.com',
            'phone' => '+962 6 555 0101',
            'address' => 'Amman, Jordan',
            'return_policy' => 'Returns accepted within 14 days.',
        ]);
    }

    public function test_non_seller_cannot_access_store_endpoints(): void
    {
        $customer = User::factory()->customer()->create();

        $this->actingAs($customer)
            ->getJson('/api/seller/store')
            ->assertForbidden();
    }

    /** @return array{0: User, 1: Seller} */
    private function makeSeller(): array
    {
        $user = User::factory()->seller()->create();
        $seller = Seller::factory()->create(['user_id' => $user->id]);

        return [$user, $seller];
    }
}

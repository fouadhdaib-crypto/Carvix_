<?php

namespace Tests\Feature\Api\Seller;

use App\Models\Manufacturer;
use App\Models\Product;
use App\Models\Seller;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class SellerProductManufacturerTest extends TestCase
{
    use RefreshDatabase;

    public function test_seller_can_create_a_product_for_an_assigned_manufacturer(): void
    {
        Storage::fake('public');
        [$user, $seller] = $this->makeSeller();
        $manufacturer = $this->makeManufacturer();
        $seller->manufacturers()->attach($manufacturer->id);

        $payload = $this->productPayload($manufacturer->id);
        $this->actingAs($user)->postJson('/api/seller/products', [...$payload, 'variant_ids' => []])
            ->assertUnprocessable()->assertJsonValidationErrors('variant_ids');
        $this->actingAs($user)->getJson('/api/seller/vehicle-options')
            ->assertOk()->assertJsonPath('manufacturers.0.id', $manufacturer->id);
        $this->actingAs($user)
            ->postJson('/api/seller/products', $payload)
            ->assertCreated()
            ->assertJsonPath('data.manufacturer_id', $manufacturer->id);

        $this->assertDatabaseHas('product_fitments', [
            'variant_id' => $payload['variant_ids'][0],
            'is_verified' => false,
        ]);
        $this->assertDatabaseHas('products', [
            'seller_id' => $seller->id,
            'manufacturer_id' => $manufacturer->id,
            'sku' => 'SKU-MFG-001',
        ]);
    }

    public function test_seller_cannot_create_a_product_for_an_unassigned_manufacturer(): void
    {
        Storage::fake('public');
        [$user, $seller] = $this->makeSeller();
        $assigned = $this->makeManufacturer('Assigned Manufacturer');
        $unassigned = $this->makeManufacturer('Unassigned Manufacturer');
        $seller->manufacturers()->attach($assigned->id);

        $this->actingAs($user)
            ->postJson('/api/seller/products', $this->productPayload($unassigned->id))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('manufacturer_id')
            ->assertJsonPath('errors.manufacturer_id.0', 'The selected manufacturer does not exist or is not assigned to your seller account.');

        $this->assertDatabaseMissing('products', ['seller_id' => $seller->id, 'sku' => 'SKU-MFG-001']);
    }

    public function test_seller_cannot_change_an_existing_product_to_an_unassigned_manufacturer(): void
    {
        [$user, $seller] = $this->makeSeller();
        $assigned = $this->makeManufacturer('Current Manufacturer');
        $unassigned = $this->makeManufacturer('Other Manufacturer');
        $seller->manufacturers()->attach($assigned->id);
        $product = $this->makeProduct($seller, $assigned);

        $this->actingAs($user)
            ->putJson('/api/seller/products/'.$product->id, ['manufacturer_id' => $unassigned->id])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('manufacturer_id');

        $this->assertDatabaseHas('products', ['id' => $product->id, 'manufacturer_id' => $assigned->id]);
    }

    public function test_legacy_product_can_be_edited_without_a_manufacturer_and_remains_unassigned(): void
    {
        [$user, $seller] = $this->makeSeller();
        $product = $this->makeProduct($seller, null);

        $this->actingAs($user)
            ->putJson('/api/seller/products/'.$product->id, ['name' => 'Updated legacy part'])
            ->assertOk()
            ->assertJsonPath('data.name', 'Updated legacy part')
            ->assertJsonPath('data.manufacturer_id', null);

        $this->assertDatabaseHas('products', [
            'id' => $product->id,
            'name' => 'Updated legacy part',
            'manufacturer_id' => null,
        ]);
    }

    /** @return array{0: User, 1: Seller} */
    private function makeSeller(): array
    {
        $user = User::factory()->seller()->create();
        $seller = Seller::factory()->create(['user_id' => $user->id]);

        return [$user, $seller];
    }

    private function makeManufacturer(string $name = 'Acme Parts'): Manufacturer
    {
        return Manufacturer::query()->create(['name' => $name]);
    }

    private function makeProduct(Seller $seller, ?Manufacturer $manufacturer): Product
    {
        return Product::factory()->create([
            'seller_id' => $seller->id,
            'manufacturer_id' => $manufacturer?->id,
            'category' => 'Brakes',
        ]);
    }

    private function productPayload(int $manufacturerId): array
    {
        return [
            'variant_ids' => [\App\Models\CarVariant::factory()->create()->id],
            'name' => 'Front brake pads',
            'category' => 'Brakes',
            'sku' => 'SKU-MFG-001',
            'manufacturer_id' => $manufacturerId,
            'description' => 'Ceramic brake pads.',
            'price' => 42.5,
            'currency' => 'JOD',
            'stock_quantity' => 10,
            'images' => [UploadedFile::fake()->create('brake-pads.jpg', 50, 'image/jpeg')],
        ];
    }
}

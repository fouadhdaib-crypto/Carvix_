<?php

namespace Tests\Feature;

use App\Models\CarVariant;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ActiveVehicleFitmentTest extends TestCase
{
    use RefreshDatabase;

    public function test_only_verified_matches_for_the_active_vehicle_are_returned(): void
    {
        $user = User::factory()->customer()->create();
        $variant = CarVariant::factory()->create(['year_from' => 2018, 'year_to' => 2022]);
        $car = $user->userCars()->create(['variant_id' => $variant->id, 'year' => 2020, 'is_active' => true]);
        $products = Product::factory()->count(4)->create(['category' => 'Brakes', 'status' => 'active', 'is_active' => true]);
        $products[0]->carVariants()->attach($variant->id, ['is_verified' => true]);
        $products[1]->carVariants()->attach($variant->id);
        $products[2]->carVariants()->attach(CarVariant::factory()->create()->id, ['is_verified' => true]);

        $url = '/api/products?shop=1&vehicle_id='.$car->id;
        $this->getJson($url)->assertUnauthorized();
        $this->actingAs($user)->getJson($url)->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('ids', [$products[0]->id])
            ->assertJsonPath('data.0.fitment', 'verified');
        $car->update(['year' => 2023]);
        $this->getJson($url)->assertUnprocessable();
        $this->actingAs(User::factory()->customer()->create(), 'sanctum')->getJson($url)->assertNotFound();
    }
}

<?php

namespace Database\Seeders;

use App\Models\CarBrand;
use App\Models\Manufacturer;
use App\Models\Product;
use App\Models\Seller;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;

class CarBrandDemoProductSeeder extends Seeder
{
    // Illustrative catalog entries only. Part numbers, prices and fitment links are sample data.
    public function run(): void
    {
        if (! app()->environment(['local', 'testing'])) {
            throw new RuntimeException('Demo products can only be seeded locally or in tests.');
        }

        $catalog = [
            'Toyota' => ['Camry', 'Corolla', 'RAV4', 'Prius', 'Hilux'],
            'BMW' => ['3 Series', '5 Series', 'X3', 'X5', 'X1'],
            'Honda' => ['Civic', 'Accord', 'CR-V', 'City', 'HR-V'],
            'Mercedes-Benz' => ['C-Class', 'E-Class', 'GLC', 'GLE', 'S-Class'],
            'Hyundai' => ['Elantra', 'Sonata', 'Tucson', 'Accent', 'Santa Fe'],
            'BYD' => ['Atto 3', 'Song Plus', 'Seal', 'Qin Plus', 'Dolphin'],
            'Changan' => ['CS55 Plus', 'CS75 Plus', 'UNI-T', 'CS35 Plus', 'Eado Plus'],
        ];
        $parts = [
            ['Front Brake Rotor', 'Brakes', ['rotor', 'slotted-rotor'], '32.500'],
            ['Cabin Air Filter', 'Filters', ['filter', 'carbon-filter'], '12.000'],
            ['Front Suspension Strut', 'Suspension', ['strut', 'coilover'], '68.000'],
            ['Headlamp Assembly', 'Lighting', ['headlamp', 'led-headlamp'], '95.000'],
            ['Wheel Hub Assembly', 'Wheels', ['hub'], '48.000'],
        ];

        DB::transaction(function () use ($catalog, $parts): void {
            $user = User::query()->firstOrNew(['email' => 'catalog-demo@carvix.invalid']);
            if (! $user->exists) {
                $user->forceFill([
                    'name' => 'CARVIX Demo Catalog',
                    'role' => 'seller',
                    'password' => Hash::make(Str::random(64)),
                ])->save();
            }
            $seller = Seller::query()->firstOrCreate(
                ['user_id' => $user->id],
                ['store_name' => 'CARVIX Demo Catalog', 'approval_status' => 'approved', 'is_active' => true]
            );

            $brandIndex = 0;
            foreach ($catalog as $brandName => $models) {
                $brand = CarBrand::query()->where('name', $brandName)->firstOrFail();
                $manufacturer = Manufacturer::query()->where('name', $brandName)->firstOrFail();
                $seller->manufacturers()->syncWithoutDetaching([$manufacturer->id]);

                foreach ($parts as $index => [$part, $category, $images, $price]) {
                    $model = $brand->carModels()->where('name', $models[$index])->firstOrFail();
                    $variant = $model->carVariants()->orderByDesc('year_from')->firstOrFail();
                    $sku = 'DEMO-'.Str::upper(Str::slug($brandName)).'-'.($index + 1);
                    $image = $images[$brandIndex % count($images)].'.png';
                    $base = 'demo-catalog/'.Str::slug($sku);
                    $path = $base.'-'.$image;
                    $product = Product::query()->firstOrCreate(
                        ['seller_id' => $seller->id, 'sku' => $sku],
                        [
                            'manufacturer_id' => $manufacturer->id,
                            'name' => $brandName.' '.$models[$index].' '.$part,
                            'category' => $category,
                            'description' => 'Demo listing for catalog testing. Image, price and vehicle links are illustrative. Verify the exact part number and fitment before buying.',
                            'image_path' => $path,
                            'price' => $price,
                            'currency' => 'JOD',
                            'stock_quantity' => 12,
                            'status' => 'active',
                            'is_active' => true,
                        ]
                    );
                    if (in_array($product->image_path, [$base.'.jpg', $base.'.webp', $path], true)) {
                        $source = database_path('seeders/images/carvix/'.$image);
                        if (! Storage::disk('public')->put($path, file_get_contents($source))) {
                            throw new RuntimeException("Could not store {$path}");
                        }
                        if ($product->image_path !== $path) {
                            $product->timestamps = false;
                            $product->image_path = $path;
                            $product->saveQuietly();
                        }
                    }
                    if ($product->wasRecentlyCreated) {
                        $product->carVariants()->attach($variant->id);
                    }
                }
                $brandIndex++;
            }
        });
    }
}

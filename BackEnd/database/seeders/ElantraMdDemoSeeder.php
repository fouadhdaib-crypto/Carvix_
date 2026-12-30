<?php

namespace Database\Seeders;

use App\Models\CarBrand;
use App\Models\Seller;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class ElantraMdDemoSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment(['local', 'testing'])) {
            throw new RuntimeException('Demo data is for local and test databases only.');
        }

        $brand = CarBrand::where('name', 'Hyundai')->firstOrFail();
        $model = $brand->carModels()->where('name', 'Elantra')->firstOrFail();
        $variant = $model->carVariants()
            ->where('trim', 'MD 1.6')
            ->where('engine_code', '1.6L I4')
            ->where('year_from', '<=', 2011)
            ->where('year_to', '>=', 2011)
            ->sole();

        // Reuse the existing demo catalog photos and sample prices, never its fitment links.
        $owner = User::where('email', 'catalog-demo@carvix.invalid')->firstOrFail();
        $seller = Seller::where('user_id', $owner->id)->firstOrFail();
        $parts = ['Front Brake Rotor', 'Cabin Air Filter', 'Front Suspension Strut', 'Headlamp Assembly', 'Wheel Hub Assembly'];

        DB::transaction(function () use ($seller, $variant, $parts) {
            foreach ($parts as $index => $name) {
                $number = $index + 1;
                $sample = $seller->products()->where('sku', 'DEMO-HYUNDAI-'.$number)->firstOrFail();
                $product = $seller->products()->firstOrCreate(
                    ['sku' => 'DEMO-ELANTRA-MD-'.$number],
                    [
                        'name' => 'Hyundai Elantra MD 1.6 '.$name.' (Demo)',
                        'description' => 'Demo listing for the 2011 Elantra catalog. Images and prices are illustrative. Compatibility is not verified.',
                        'manufacturer_id' => $sample->manufacturer_id,
                        'category' => $sample->category,
                        'image_path' => $sample->image_path,
                        'price' => $sample->price,
                        'currency' => $sample->currency,
                        'stock_quantity' => 12,
                        'status' => 'active',
                        'is_active' => true,
                    ]
                );
                $product->carVariants()->syncWithoutDetaching([$variant->id => ['is_verified' => false]]);
            }
        });
    }
}

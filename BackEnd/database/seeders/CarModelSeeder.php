<?php

namespace Database\Seeders;

use App\Models\CarBrand;
use App\Models\CarModel;
use Illuminate\Database\Seeder;

class CarModelSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $this->call(CarBrandSeeder::class);

        foreach (VehicleCatalog::data() as $brandName => $models) {
            $brand = CarBrand::query()->where('name', $brandName)->firstOrFail();

            // Normalize an old BMW generation-code entry while preserving its model ID and relations.
            if ($brandName === 'BMW') {
                $legacy3Series = $brand->carModels()->where('name', 'E46')->first();
                $canonical3Series = $brand->carModels()->where('name', '3 Series')->first();

                if ($legacy3Series && ! $canonical3Series) {
                    $legacy3Series->update(['name' => '3 Series']);
                }
            }

            foreach (array_keys($models) as $modelName) {
                $model = CarModel::query()->where('brand_id', $brand->id)->where('name', $modelName)->first();
                if (! $model) {
                    $placeholder = $brand->carModels()->where('name', 'like', 'Model-%')->orderBy('id')->first();
                    if ($placeholder) {
                        $placeholder->update(['name' => $modelName]);
                    } else {
                        $brand->carModels()->create(['name' => $modelName]);
                    }
                }
            }
        }
    }
}

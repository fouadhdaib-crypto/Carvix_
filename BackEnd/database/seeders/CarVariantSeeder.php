<?php

namespace Database\Seeders;

use App\Models\CarModel;
use Illuminate\Database\Seeder;

class CarVariantSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $this->call(CarModelSeeder::class);

        foreach (VehicleCatalog::data() as $brandName => $models) {
            $brand = \App\Models\CarBrand::query()->where('name', $brandName)->firstOrFail();
            foreach ($models as $modelName => $variants) {
                $model = CarModel::query()->where('brand_id', $brand->id)->where('name', $modelName)->firstOrFail();
                foreach ($variants as $attributes) {
                    // Preserve existing IDs and their product fitments and saved cars.
                    $model->carVariants()->firstOrCreate($attributes);
                }
            }
        }
    }
}

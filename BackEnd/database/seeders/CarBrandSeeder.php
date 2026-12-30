<?php

namespace Database\Seeders;

use App\Models\CarBrand;
use Illuminate\Database\Seeder;

class CarBrandSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        foreach (array_keys(VehicleCatalog::data()) as $name) {
            $brand = CarBrand::withTrashed()->firstOrCreate(['name' => $name]);
            if ($brand->trashed()) {
                $brand->restore();
            }
        }

        // Hide only old factory-generated makes, identified by their placeholder model names.
        CarBrand::query()->whereNotIn('name', array_keys(VehicleCatalog::data()))->get()->each(
            function (CarBrand $brand): void {
                $models = $brand->carModels;
                if ($models->isNotEmpty() && $models->every(
                    fn ($model): bool => preg_match('/^Model-\d{4}$/', $model->name) === 1
                )) {
                    $brand->delete();
                }
            }
        );
    }
}

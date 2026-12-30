<?php

namespace Database\Seeders;

use App\Models\CarBrand;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class HistoricalVehicleSeeder extends Seeder
{
    public function run(): void
    {
        // Catalog options for selection. Specifications vary by market and must be verified.
        // Additive only, so existing vehicle IDs and fitment links remain intact.
        $catalog = [
            'BMW' => [
                '3 Series' => [
                    ['E46 318i', 2001, 2005, 'Sedan', 'RWD', '2.0L I4', 'Manual'],
                    ['E46 320i', 2001, 2005, 'Sedan', 'RWD', '2.2L I6', 'Manual'],
                    ['E46 325i', 2000, 2005, 'Sedan', 'RWD', '2.5L I6', 'Automatic'],
                    ['E46 330i', 2000, 2005, 'Sedan', 'RWD', '3.0L I6', 'Automatic'],
                ],
                '5 Series' => [
                    ['E39 520i', 2001, 2003, 'Sedan', 'RWD', '2.2L I6', 'Automatic'],
                    ['E39 530i', 2000, 2003, 'Sedan', 'RWD', '3.0L I6', 'Automatic'],
                    ['E60 525i', 2003, 2005, 'Sedan', 'RWD', '2.5L I6', 'Automatic'],
                    ['E60 530i', 2003, 2005, 'Sedan', 'RWD', '3.0L I6', 'Automatic'],
                ],
                '7 Series' => [
                    ['E38 735i', 2000, 2001, 'Sedan', 'RWD', '3.5L V8', 'Automatic'],
                    ['E65 735i', 2001, 2005, 'Sedan', 'RWD', '3.6L V8', 'Automatic'],
                    ['E65 745i', 2001, 2005, 'Sedan', 'RWD', '4.4L V8', 'Automatic'],
                ],
                'X5' => [
                    ['E53 3.0i', 2000, 2005, 'SUV', 'AWD', '3.0L I6', 'Automatic'],
                    ['E53 4.4i', 2000, 2005, 'SUV', 'AWD', '4.4L V8', 'Automatic'],
                ],
            ],
            'Hyundai' => [
                'Elantra' => [
                    ['MD 1.6', 2011, 2016, 'Sedan', 'FWD', '1.6L I4', 'Automatic'],
                    ['AD 2.0', 2016, 2020, 'Sedan', 'FWD', '2.0L I4', 'Automatic'],
                    ['CN7 2.0', 2021, 2022, 'Sedan', 'FWD', '2.0L I4', 'IVT'],
                ],
                'Sonata' => [
                    ['YF 2.4', 2011, 2014, 'Sedan', 'FWD', '2.4L I4', 'Automatic'],
                    ['LF 2.4', 2015, 2019, 'Sedan', 'FWD', '2.4L I4', 'Automatic'],
                    ['DN8 2.5', 2020, 2022, 'Sedan', 'FWD', '2.5L I4', 'Automatic'],
                ],
                'Tucson' => [
                    ['LM 2.0', 2011, 2015, 'SUV', 'FWD', '2.0L I4', 'Automatic'],
                    ['TL 2.0', 2016, 2020, 'SUV', 'FWD', '2.0L I4', 'Automatic'],
                    ['NX4 2.5', 2021, 2022, 'SUV', 'AWD', '2.5L I4', 'Automatic'],
                ],
                'Accent' => [
                    ['RB 1.6', 2011, 2017, 'Sedan', 'FWD', '1.6L I4', 'Automatic'],
                    ['HC 1.6', 2018, 2022, 'Sedan', 'FWD', '1.6L I4', 'Automatic'],
                ],
                'Santa Fe' => [
                    ['CM 2.4', 2011, 2012, 'SUV', 'AWD', '2.4L I4', 'Automatic'],
                    ['DM 2.4', 2013, 2018, 'SUV', 'AWD', '2.4L I4', 'Automatic'],
                    ['TM 2.5', 2020, 2022, 'SUV', 'AWD', '2.5L I4', 'Automatic'],
                ],
            ],
        ];

        $created = 0;
        DB::transaction(function () use ($catalog, &$created): void {
            foreach ($catalog as $brandName => $models) {
                $brand = CarBrand::query()->firstOrCreate(['name' => $brandName]);
                foreach ($models as $modelName => $variants) {
                    $model = $brand->carModels()->firstOrCreate(['name' => $modelName]);
                    foreach ($variants as [$trim, $from, $to, $body, $drive, $engine, $transmission]) {
                        $variant = $model->carVariants()->firstOrCreate([
                            'trim' => $trim,
                            'year_from' => $from,
                            'year_to' => $to,
                            'body_type' => $body,
                            'drivetrain' => $drive,
                            'engine_code' => $engine,
                            'transmission' => $transmission,
                        ]);
                        if ($variant->wasRecentlyCreated) {
                            $created++;
                        }
                    }
                }
            }
        });
        $this->command?->info("Added {$created} vehicle versions.");
    }
}

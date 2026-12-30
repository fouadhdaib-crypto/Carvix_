<?php

namespace Database\Seeders;

/**
 * A small, stable demo catalog for local development.
 * Fitments are examples and should be verified before production use.
 */
final class VehicleCatalog
{
    public static function data(): array
    {
        return [
            'Toyota' => [
                'Corolla' => [
                    ['trim' => 'LE', 'year_from' => 2020, 'year_to' => 2024, 'body_type' => 'Sedan', 'drivetrain' => 'FWD', 'engine_code' => '2.0L I4', 'transmission' => 'CVT'],
                    ['trim' => 'Hybrid LE', 'year_from' => 2020, 'year_to' => 2024, 'body_type' => 'Sedan', 'drivetrain' => 'FWD', 'engine_code' => '1.8L Hybrid', 'transmission' => 'eCVT'],
                ],
                'Camry' => [
                    ['trim' => 'LE', 'year_from' => 2018, 'year_to' => 2024, 'body_type' => 'Sedan', 'drivetrain' => 'FWD', 'engine_code' => '2.5L I4', 'transmission' => 'Automatic'],
                    ['trim' => 'Hybrid LE', 'year_from' => 2018, 'year_to' => 2024, 'body_type' => 'Sedan', 'drivetrain' => 'FWD', 'engine_code' => '2.5L Hybrid', 'transmission' => 'eCVT'],
                ],
                'RAV4' => [
                    ['trim' => 'LE', 'year_from' => 2019, 'year_to' => 2024, 'body_type' => 'SUV', 'drivetrain' => 'AWD', 'engine_code' => '2.5L I4', 'transmission' => 'Automatic'],
                    ['trim' => 'Hybrid XLE', 'year_from' => 2019, 'year_to' => 2024, 'body_type' => 'SUV', 'drivetrain' => 'AWD', 'engine_code' => '2.5L Hybrid', 'transmission' => 'eCVT'],
                ],
                'Prius' => [
                    ['trim' => 'LE Hybrid', 'year_from' => 2016, 'year_to' => 2022, 'body_type' => 'Hatchback', 'drivetrain' => 'FWD', 'engine_code' => '1.8L Hybrid', 'transmission' => 'eCVT'],
                ],
                'Hilux' => [
                    ['trim' => 'Double Cab', 'year_from' => 2016, 'year_to' => 2024, 'body_type' => 'Pickup', 'drivetrain' => '4WD', 'engine_code' => '2.7L I4', 'transmission' => 'Automatic'],
                ],
            ],
            'Honda' => [
                'Civic' => [
                    ['trim' => 'LX', 'year_from' => 2022, 'year_to' => 2024, 'body_type' => 'Sedan', 'drivetrain' => 'FWD', 'engine_code' => '2.0L I4', 'transmission' => 'CVT'],
                    ['trim' => 'Sport Touring', 'year_from' => 2022, 'year_to' => 2024, 'body_type' => 'Hatchback', 'drivetrain' => 'FWD', 'engine_code' => '1.5L Turbo', 'transmission' => 'CVT'],
                ],
                'Accord' => [
                    ['trim' => 'Sport', 'year_from' => 2018, 'year_to' => 2022, 'body_type' => 'Sedan', 'drivetrain' => 'FWD', 'engine_code' => '1.5L Turbo', 'transmission' => 'CVT'],
                    ['trim' => 'Hybrid EX', 'year_from' => 2018, 'year_to' => 2022, 'body_type' => 'Sedan', 'drivetrain' => 'FWD', 'engine_code' => '2.0L Hybrid', 'transmission' => 'eCVT'],
                ],
                'CR-V' => [
                    ['trim' => 'EX', 'year_from' => 2017, 'year_to' => 2022, 'body_type' => 'SUV', 'drivetrain' => 'AWD', 'engine_code' => '1.5L Turbo', 'transmission' => 'CVT'],
                    ['trim' => 'Hybrid EX', 'year_from' => 2020, 'year_to' => 2022, 'body_type' => 'SUV', 'drivetrain' => 'AWD', 'engine_code' => '2.0L Hybrid', 'transmission' => 'eCVT'],
                ],
                'City' => [
                    ['trim' => 'LX', 'year_from' => 2020, 'year_to' => 2024, 'body_type' => 'Sedan', 'drivetrain' => 'FWD', 'engine_code' => '1.5L I4', 'transmission' => 'CVT'],
                ],
                'HR-V' => [
                    ['trim' => 'EX', 'year_from' => 2016, 'year_to' => 2022, 'body_type' => 'SUV', 'drivetrain' => 'FWD', 'engine_code' => '1.8L I4', 'transmission' => 'CVT'],
                ],
            ],
            'Hyundai' => [
                'Elantra' => [
                    ['trim' => 'SEL', 'year_from' => 2021, 'year_to' => 2024, 'body_type' => 'Sedan', 'drivetrain' => 'FWD', 'engine_code' => '2.0L I4', 'transmission' => 'IVT'],
                    ['trim' => 'N Line', 'year_from' => 2021, 'year_to' => 2024, 'body_type' => 'Sedan', 'drivetrain' => 'FWD', 'engine_code' => '1.6L Turbo', 'transmission' => 'DCT'],
                ],
                'Tucson' => [
                    ['trim' => 'SEL', 'year_from' => 2022, 'year_to' => 2024, 'body_type' => 'SUV', 'drivetrain' => 'AWD', 'engine_code' => '2.5L I4', 'transmission' => 'Automatic'],
                    ['trim' => 'Hybrid Blue', 'year_from' => 2022, 'year_to' => 2024, 'body_type' => 'SUV', 'drivetrain' => 'AWD', 'engine_code' => '1.6L Turbo Hybrid', 'transmission' => 'Automatic'],
                ],
                'Accent' => [
                    ['trim' => 'GL', 'year_from' => 2018, 'year_to' => 2022, 'body_type' => 'Sedan', 'drivetrain' => 'FWD', 'engine_code' => '1.6L I4', 'transmission' => 'Automatic'],
                ],
                'Sonata' => [
                    ['trim' => 'GL', 'year_from' => 2018, 'year_to' => 2024, 'body_type' => 'Sedan', 'drivetrain' => 'FWD', 'engine_code' => '2.5L I4', 'transmission' => 'Automatic'],
                ],
                'Santa Fe' => [
                    ['trim' => 'GL', 'year_from' => 2019, 'year_to' => 2024, 'body_type' => 'SUV', 'drivetrain' => 'AWD', 'engine_code' => '2.5L I4', 'transmission' => 'Automatic'],
                ],
            ],
            'BYD' => [
                'Atto 3' => [
                    ['trim' => 'Comfort', 'year_from' => 2022, 'year_to' => 2025, 'body_type' => 'SUV', 'drivetrain' => 'FWD', 'engine_code' => 'Electric motor', 'transmission' => 'Single-speed'],
                ],
                'Song Plus' => [
                    ['trim' => 'DM-i', 'year_from' => 2021, 'year_to' => 2025, 'body_type' => 'SUV', 'drivetrain' => 'FWD', 'engine_code' => '1.5L Plug-in Hybrid', 'transmission' => 'E-CVT'],
                ],
                'Seal' => [
                    ['trim' => 'Premium', 'year_from' => 2023, 'year_to' => 2025, 'body_type' => 'Sedan', 'drivetrain' => 'RWD', 'engine_code' => 'Electric motor', 'transmission' => 'Single-speed'],
                ],
                'Qin Plus' => [
                    ['trim' => 'DM-i', 'year_from' => 2021, 'year_to' => 2025, 'body_type' => 'Sedan', 'drivetrain' => 'FWD', 'engine_code' => '1.5L Plug-in Hybrid', 'transmission' => 'E-CVT'],
                ],
                'Dolphin' => [
                    ['trim' => 'Design', 'year_from' => 2021, 'year_to' => 2025, 'body_type' => 'Hatchback', 'drivetrain' => 'FWD', 'engine_code' => 'Electric motor', 'transmission' => 'Single-speed'],
                ],
            ],
            'Changan' => [
                'CS35 Plus' => [
                    ['trim' => 'Limited', 'year_from' => 2019, 'year_to' => 2025, 'body_type' => 'SUV', 'drivetrain' => 'FWD', 'engine_code' => '1.4L Turbo', 'transmission' => 'DCT'],
                ],
                'CS75 Plus' => [
                    ['trim' => 'Limited', 'year_from' => 2020, 'year_to' => 2025, 'body_type' => 'SUV', 'drivetrain' => 'FWD', 'engine_code' => '1.5L Turbo', 'transmission' => 'Automatic'],
                ],
                'CS55 Plus' => [
                    ['trim' => 'Limited', 'year_from' => 2021, 'year_to' => 2025, 'body_type' => 'SUV', 'drivetrain' => 'FWD', 'engine_code' => '1.5L Turbo', 'transmission' => 'DCT'],
                ],
                'UNI-T' => [
                    ['trim' => 'Limited', 'year_from' => 2020, 'year_to' => 2025, 'body_type' => 'SUV', 'drivetrain' => 'FWD', 'engine_code' => '1.5L Turbo', 'transmission' => 'DCT'],
                ],
                'Eado Plus' => [
                    ['trim' => 'Limited', 'year_from' => 2020, 'year_to' => 2025, 'body_type' => 'Sedan', 'drivetrain' => 'FWD', 'engine_code' => '1.4L Turbo', 'transmission' => 'DCT'],
                ],
            ],
            'BMW' => [
                '3 Series' => [
                    ['trim' => '320i', 'year_from' => 2018, 'year_to' => 2025, 'body_type' => 'Sedan', 'drivetrain' => 'RWD', 'engine_code' => '2.0L Turbo', 'transmission' => '8-speed Automatic'],
                ],
                '5 Series' => [
                    ['trim' => '520i', 'year_from' => 2017, 'year_to' => 2025, 'body_type' => 'Sedan', 'drivetrain' => 'RWD', 'engine_code' => '2.0L Turbo', 'transmission' => '8-speed Automatic'],
                ],
                'X1' => [
                    ['trim' => 'sDrive20i', 'year_from' => 2016, 'year_to' => 2025, 'body_type' => 'SUV', 'drivetrain' => 'FWD', 'engine_code' => '2.0L Turbo', 'transmission' => '7-speed DCT'],
                ],
                'X3' => [
                    ['trim' => 'xDrive30i', 'year_from' => 2018, 'year_to' => 2025, 'body_type' => 'SUV', 'drivetrain' => 'AWD', 'engine_code' => '2.0L Turbo', 'transmission' => '8-speed Automatic'],
                ],
                'X5' => [
                    ['trim' => 'xDrive40i', 'year_from' => 2019, 'year_to' => 2025, 'body_type' => 'SUV', 'drivetrain' => 'AWD', 'engine_code' => '3.0L Turbo', 'transmission' => '8-speed Automatic'],
                ],
            ],
            'Mercedes-Benz' => [
                'C-Class' => [
                    ['trim' => 'C 200', 'year_from' => 2015, 'year_to' => 2025, 'body_type' => 'Sedan', 'drivetrain' => 'RWD', 'engine_code' => '2.0L Turbo', 'transmission' => '9-speed Automatic'],
                ],
                'E-Class' => [
                    ['trim' => 'E 200', 'year_from' => 2017, 'year_to' => 2025, 'body_type' => 'Sedan', 'drivetrain' => 'RWD', 'engine_code' => '2.0L Turbo', 'transmission' => '9-speed Automatic'],
                ],
                'S-Class' => [
                    ['trim' => 'S 450', 'year_from' => 2014, 'year_to' => 2025, 'body_type' => 'Sedan', 'drivetrain' => 'RWD', 'engine_code' => '3.0L Turbo', 'transmission' => '9-speed Automatic'],
                ],
                'GLC' => [
                    ['trim' => 'GLC 300', 'year_from' => 2016, 'year_to' => 2025, 'body_type' => 'SUV', 'drivetrain' => 'AWD', 'engine_code' => '2.0L Turbo', 'transmission' => '9-speed Automatic'],
                ],
                'GLE' => [
                    ['trim' => 'GLE 350', 'year_from' => 2016, 'year_to' => 2025, 'body_type' => 'SUV', 'drivetrain' => 'AWD', 'engine_code' => '2.0L Turbo', 'transmission' => '9-speed Automatic'],
                ],
            ],
        ];
    }
}

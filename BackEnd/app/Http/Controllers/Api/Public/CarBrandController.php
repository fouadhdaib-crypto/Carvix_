<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Models\CarBrand;
use Illuminate\Http\JsonResponse;

class CarBrandController extends Controller
{
    public function options(): JsonResponse
    {
        $makes = CarBrand::query()
            ->select('id', 'name')
            ->whereHas('carModels.carVariants')
            ->with(['carModels' => function ($models) {
                $models->select('id', 'brand_id', 'name')->has('carVariants')->orderBy('name')
                    ->with('carVariants:id,model_id,year_from,year_to,engine_code,trim');
            }])
            ->orderBy('name')->get();

        return response()->json(['data' => $makes, 'max_year' => now()->year + 1]);
    }

    public function index(): JsonResponse
    {
        $carBrands = CarBrand::all();

        return response()->json($carBrands);
    }

    public function show(CarBrand $carBrand): JsonResponse
    {
        return response()->json([
            'data' => $carBrand,
        ]);
    }
}

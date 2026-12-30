<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\CarBrand;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CarBrandController extends Controller
{
    public function index(): JsonResponse
    {
        $brands = CarBrand::query()
            ->withCount('carModels')
            ->orderBy('name')
            ->get();

        return response()->json(['data' => $brands]);
    }

    public function getAllBrandCount(): JsonResponse
    {
        $count = CarBrand::query()->count();

        return response()->json([
            'data' => ['total_brands' => $count],
        ]);
    }

    public function getInactiveBrands(): JsonResponse
    {
        $brands = CarBrand::onlyTrashed()
            ->withCount('carModels')
            ->orderBy('name')
            ->get();

        return response()->json([
            'data' => $brands,
        ]);
    }

    public function getInactiveBrandCount(): JsonResponse
    {
        return response()->json([
            'data' => ['inactive_brands' => CarBrand::onlyTrashed()->count()],
        ]);
    }

    public function restoreBrand(int $brandId): JsonResponse
    {
        $brand = CarBrand::withTrashed()->findOrFail($brandId);

        if (!$brand->trashed()) {
            return response()->json([
                'message' => 'Car brand is already active.',
                'data' => $brand->loadCount('carModels'),
            ], 409);
        }

        $brand->restore();

        return response()->json([
            'message' => 'Car brand restored successfully.',
            'data' => $brand->fresh()->loadCount('carModels'),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120', Rule::unique('car_brands', 'name')],
        ]);

        $brand = CarBrand::create($validated);

        return response()->json([
            'message' => 'Car brand created successfully.',
            'data' => $brand->loadCount('carModels'),
        ], 201);
    }

    public function show(CarBrand $carBrand): JsonResponse
    {
        $carBrand->load(['carModels' => fn ($query) => $query->orderBy('name')]);

        return response()->json(['data' => $carBrand]);
    }

    public function update(Request $request, CarBrand $carBrand): JsonResponse
    {
        $validated = $request->validate([
            'name' => [
                'sometimes',
                'required',
                'string',
                'max:120',
                Rule::unique('car_brands', 'name')->ignore($carBrand->id),
            ],
        ]);

        $carBrand->update($validated);

        return response()->json([
            'message' => 'Car brand updated successfully.',
            'data' => $carBrand->fresh()->loadCount('carModels'),
        ]);
    }

    public function destroy(CarBrand $carBrand): JsonResponse
    {
        $carBrand->delete();

        return response()->json(null, 204);
    }
}

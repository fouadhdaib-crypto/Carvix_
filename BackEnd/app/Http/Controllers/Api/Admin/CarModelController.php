<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\CarModel;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CarModelController extends Controller
{
    public function getAllModelCount(): JsonResponse
    {
        return response()->json([
            'data' => [
                'total_models' => CarModel::query()->count(),
            ],
        ]);
    }

    public function index(): JsonResponse
    {
        $models = CarModel::query()
            ->with('brand:id,name')
            ->withCount('carVariants')
            ->orderBy('name')
            ->get();

        return response()->json(['data' => $models]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'brand_id' => ['required', 'integer', 'exists:car_brands,id'],
            'name' => [
                'required',
                'string',
                'max:120',
                Rule::unique('car_models', 'name')->where(
                    fn ($query) => $query->where('brand_id', $request->input('brand_id'))
                ),
            ],
        ]);

        $model = CarModel::create($validated);
        $model->load('brand:id,name')->loadCount('carVariants');

        return response()->json([
            'message' => 'Car model created successfully.',
            'data' => $model,
        ], 201);
    }

    public function show(CarModel $carModel): JsonResponse
    {
        $carModel->load(['brand:id,name', 'carVariants']);

        return response()->json(['data' => $carModel]);
    }

    public function update(Request $request, CarModel $carModel): JsonResponse
    {
        $validated = $request->validate([
            'brand_id' => ['sometimes', 'required', 'integer', 'exists:car_brands,id'],
            'name' => ['sometimes', 'required', 'string', 'max:120'],
        ]);

        $targetBrandId = $validated['brand_id'] ?? $carModel->brand_id;
        if (array_key_exists('name', $validated)) {
            $request->validate([
                'name' => [
                    Rule::unique('car_models', 'name')
                        ->where(fn ($query) => $query->where('brand_id', $targetBrandId))
                        ->ignore($carModel->id),
                ],
            ]);
        }

        $carModel->update($validated);
        $carModel->load('brand:id,name')->loadCount('carVariants');

        return response()->json([
            'message' => 'Car model updated successfully.',
            'data' => $carModel,
        ]);
    }

    public function destroy(CarModel $carModel): JsonResponse
    {
        if ($carModel->carVariants()->exists()) {
            return response()->json([
                'message' => 'Cannot delete this model while it has vehicle variants.',
            ], 409);
        }

        $carModel->delete();

        return response()->json(null, 204);
    }
}

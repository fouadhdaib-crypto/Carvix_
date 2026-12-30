<?php

namespace App\Http\Controllers\Api\Customer;

use App\Http\Controllers\Controller;
use App\Models\CarBrand;
use App\Models\UserCar;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;
use OpenApi\Attributes as OA;

class UserCarController extends Controller
{
    #[OA\Get(
        path: '/api/customer/cars',
        operationId: 'listCustomerCars',
        summary: 'List vehicles saved by the signed-in customer',
        tags: ['Customer cars'],
        security: [['sanctum' => []]],
        responses: [
            new OA\Response(response: 200, description: 'Saved vehicles with catalog details', content: new OA\JsonContent(ref: '#/components/schemas/CustomerCarCollection')),
            new OA\Response(response: 401, description: 'Unauthenticated'),
            new OA\Response(response: 403, description: 'Customer role required'),
        ]
    )]
    public function index(Request $request): JsonResponse
    {
        $vehicles = $request->user()->userCars()
            ->with(['carVariant.carModel.brand'])
            ->orderByDesc('is_active')
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (UserCar $vehicle): array => $this->vehicleData($vehicle))
            ->values();

        return response()->json(['data' => $vehicles]);
    }

    #[OA\Get(
        path: '/api/customer/car-options',
        operationId: 'getCustomerCarOptions',
        summary: 'Get brands, models, years, engines and trims for the garage form',
        tags: ['Customer cars'],
        security: [['sanctum' => []]],
        responses: [
            new OA\Response(response: 200, description: 'Vehicle catalog options', content: new OA\JsonContent(ref: '#/components/schemas/CustomerCarCatalogResponse')),
            new OA\Response(response: 401, description: 'Unauthenticated'),
            new OA\Response(response: 403, description: 'Customer role required'),
        ]
    )]
    public function options(): JsonResponse
    {
        $brands = $this->getAllBrands();

        return response()->json(['data' => $brands]);
    }

    /** Fetch the related catalog in a small number of queries. */
    private function getAllBrands(): Collection
    {
        return CarBrand::query()
            ->with(['carModels.carVariants' => fn ($query) => $query->orderBy('year_from')->orderBy('trim')])
            ->orderBy('name')
            ->get();
    }

    #[OA\Post(
        path: '/api/customer/cars',
        operationId: 'storeCustomerCar',
        summary: 'Save a vehicle in the signed-in customer garage',
        tags: ['Customer cars'],
        security: [['sanctum' => []]],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/CustomerCarRequest')),
        responses: [
            new OA\Response(response: 201, description: 'Vehicle saved', content: new OA\JsonContent(ref: '#/components/schemas/CustomerCarResponse')),
            new OA\Response(response: 401, description: 'Unauthenticated'),
            new OA\Response(response: 403, description: 'Customer role required'),
            new OA\Response(response: 422, description: 'Invalid catalog variant or year', content: new OA\JsonContent(ref: '#/components/schemas/ApiValidationError')),
        ]
    )]
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'variant_id' => ['required', 'integer', 'exists:car_variants,id'],
            'year' => ['required', 'integer', 'min:1886', 'max:'.(now()->year + 1)],
            'mileage' => ['sometimes', 'nullable', 'integer', 'min:0', 'max:2000000'],
        ]);

        $user = $request->user();
        $mileage = null;
        if (array_key_exists('mileage', $data)) {
            $mileage = $data['mileage'];
        }

        $vehicle = DB::transaction(function () use ($user, $data, $mileage): UserCar {
            $user->userCars()->update(['is_active' => false]);

            return $user->userCars()->create([
                'variant_id' => $data['variant_id'],
                'year' => $data['year'],
                'mileage' => $mileage,
                'is_active' => true,
            ]);
        });

        return response()->json([
            'data' => $this->vehicleData($vehicle->load('carVariant.carModel.brand')),
            'message' => 'Vehicle saved successfully.',
        ], 201);
    }

    #[OA\Put(
        path: '/api/customer/cars/{userCar}',
        operationId: 'updateCustomerCar',
        summary: 'Update a vehicle owned by the signed-in customer',
        tags: ['Customer cars'],
        security: [['sanctum' => []]],
        parameters: [new OA\Parameter(name: 'userCar', in: 'path', required: true, schema: new OA\Schema(type: 'integer', example: 17))],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/CustomerCarUpdateRequest')),
        responses: [
            new OA\Response(response: 200, description: 'Vehicle updated', content: new OA\JsonContent(ref: '#/components/schemas/CustomerCarResponse')),
            new OA\Response(response: 401, description: 'Unauthenticated'),
            new OA\Response(response: 403, description: 'Customer role required'),
            new OA\Response(response: 404, description: 'Vehicle not found for this customer', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
            new OA\Response(response: 422, description: 'Invalid catalog variant or year', content: new OA\JsonContent(ref: '#/components/schemas/ApiValidationError')),
        ]
    )]
    public function update(Request $request, UserCar $userCar): JsonResponse
    {
        $this->authorizeOwner($request, $userCar);
        $data = $request->validate([
            'variant_id' => ['sometimes', 'required', 'integer', 'exists:car_variants,id'],
            'year' => ['sometimes', 'required', 'integer', 'min:1886', 'max:'.(now()->year + 1)],
            'mileage' => ['sometimes', 'nullable', 'integer', 'min:0', 'max:2000000'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $variantId = (int) $userCar->variant_id;
        if (array_key_exists('variant_id', $data)) {
            $variantId = (int) $data['variant_id'];
        }

        $year = (int) $userCar->year;
        if (array_key_exists('year', $data)) {
            $year = (int) $data['year'];
        }

        $mileage = $userCar->mileage;
        if (array_key_exists('mileage', $data)) {
            $mileage = $data['mileage'];
        }

        if (array_key_exists('is_active', $data)) {
            $isActive = $request->boolean('is_active');
        } else {
            $isActive = $userCar->is_active;
        }

        DB::transaction(function () use ($request, $userCar, $variantId, $year, $mileage, $isActive): void {
            if ($isActive) {
                $request->user()->userCars()->where('id', '<>', $userCar->getKey())->update(['is_active' => false]);
            }

            $userCar->fill([
                'variant_id' => $variantId,
                'year' => $year,
                'mileage' => $mileage,
                'is_active' => $isActive,
            ])->save();
        });

        return response()->json([
            'data' => $this->vehicleData($userCar->fresh()->load('carVariant.carModel.brand')),
            'message' => 'Vehicle updated successfully.',
        ]);
    }

    #[OA\Patch(
        path: '/api/customer/cars/{userCar}/active',
        operationId: 'activateCustomerCar',
        summary: 'Set one of the customer vehicles as active',
        tags: ['Customer cars'],
        security: [['sanctum' => []]],
        parameters: [new OA\Parameter(name: 'userCar', in: 'path', required: true, schema: new OA\Schema(type: 'integer', example: 17))],
        responses: [
            new OA\Response(response: 200, description: 'Active vehicle updated', content: new OA\JsonContent(ref: '#/components/schemas/CustomerCarResponse')),
            new OA\Response(response: 401, description: 'Unauthenticated'),
            new OA\Response(response: 403, description: 'Customer role required'),
            new OA\Response(response: 404, description: 'Vehicle not found for this customer', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
        ]
    )]
    public function setActive(Request $request, UserCar $userCar): JsonResponse
    {
        $this->authorizeOwner($request, $userCar);

        DB::transaction(function () use ($request, $userCar): void {
            $request->user()->userCars()->update(['is_active' => false]);
            $userCar->update(['is_active' => true]);
        });

        return response()->json([
            'data' => $this->vehicleData($userCar->fresh()->load('carVariant.carModel.brand')),
            'message' => 'Active vehicle updated.',
        ]);
    }

    #[OA\Delete(
        path: '/api/customer/cars/{userCar}',
        operationId: 'deleteCustomerCar',
        summary: 'Remove a vehicle from the signed-in customer garage',
        tags: ['Customer cars'],
        security: [['sanctum' => []]],
        parameters: [new OA\Parameter(name: 'userCar', in: 'path', required: true, schema: new OA\Schema(type: 'integer', example: 17))],
        responses: [
            new OA\Response(response: 200, description: 'Vehicle removed'),
            new OA\Response(response: 401, description: 'Unauthenticated'),
            new OA\Response(response: 403, description: 'Customer role required'),
            new OA\Response(response: 404, description: 'Vehicle not found for this customer', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
        ]
    )]
    public function destroy(Request $request, UserCar $userCar): JsonResponse
    {
        $this->authorizeOwner($request, $userCar);
        $wasActive = $userCar->is_active;

        DB::transaction(function () use ($request, $userCar, $wasActive): void {
            $userCar->delete();
            if ($wasActive) {
                $request->user()->userCars()->update(['is_active' => false]);
                $next = $request->user()->userCars()->orderByDesc('created_at')->first();
                if ($next !== null) {
                    $next->update(['is_active' => true]);
                }
            }
        });

        if ($userCar->image_path) {
            Storage::disk('local')->delete($userCar->image_path);
        }

        return response()->json(['message' => 'Vehicle removed successfully.']);
    }

    public function uploadImage(Request $request, UserCar $userCar): JsonResponse
    {
        $this->authorizeOwner($request, $userCar);
        $request->validate([
            'image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);

        $path = $request->file('image')->store('car-images/'.$userCar->user_id, 'local');
        abort_unless($path, 500, 'Could not store the photo.');

        // Remove the old photo only after its replacement is saved.
        try {
            $previous = DB::transaction(function () use ($userCar, $path) {
                $car = UserCar::lockForUpdate()->findOrFail($userCar->id);
                $oldPath = $car->image_path;
                $car->image_path = $path;
                $car->saveOrFail();

                return $oldPath;
            });
        } catch (\Throwable $error) {
            Storage::disk('local')->delete($path);
            throw $error;
        }

        if ($previous) {
            Storage::disk('local')->delete($previous);
        }

        return response()->json(['data' => $this->vehicleData($userCar->refresh())]);
    }

    public function image(Request $request, UserCar $userCar): StreamedResponse
    {
        $this->authorizeOwner($request, $userCar);
        $disk = Storage::disk('local');
        abort_unless($userCar->image_path && $disk->exists($userCar->image_path), 404);

        return $disk->response($userCar->image_path, null, [
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    private function authorizeOwner(Request $request, UserCar $userCar): void
    {
        if ((int) $userCar->user_id !== (int) $request->user()->getKey()) {
            abort(404);
        }
    }

    /** @return array<string, mixed> */
    private function vehicleData(UserCar $vehicle): array
    {
        $variant = $vehicle->carVariant;
        $model = null;
        if ($variant !== null) {
            $model = $variant->carModel;
        }

        $brand = null;
        if ($model !== null) {
            $brand = $model->brand;
        }

        $brandData = null;
        if ($brand !== null) {
            $brandData = ['id' => $brand->id, 'name' => $brand->name];
        }

        $modelData = null;
        if ($model !== null) {
            $modelData = ['id' => $model->id, 'name' => $model->name];
        }

        $trim = null;
        $engineCode = null;
        $yearFrom = null;
        $yearTo = null;
        if ($variant !== null) {
            $trim = $variant->trim;
            $engineCode = $variant->engine_code;
            $yearFrom = $variant->year_from;
            $yearTo = $variant->year_to;
        }

        return [
            'id' => $vehicle->id,
            'image_url' => $vehicle->image_path
                ? route('api.customer.cars.image', $vehicle).'?v='.md5($vehicle->image_path)
                : null,
            'variant_id' => $vehicle->variant_id,
            'year' => $vehicle->year,
            'mileage' => $vehicle->mileage,
            'is_active' => (bool) $vehicle->is_active,
            'brand' => $brandData,
            'model' => $modelData,
            'trim' => $trim,
            'engine_code' => $engineCode,
            'year_from' => $yearFrom,
            'year_to' => $yearTo,
        ];
    }
}

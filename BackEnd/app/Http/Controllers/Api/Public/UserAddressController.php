<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Models\UserAddress;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use OpenApi\Attributes as OA;

class UserAddressController extends Controller
{
    #[OA\Get(
        path: '/api/addresses',
        operationId: 'listUserAddresses',
        summary: 'List saved addresses for the signed-in user',
        tags: ['Addresses'],
        security: [['sanctum' => []]],
        responses: [
            new OA\Response(response: 200, description: 'Saved addresses', content: new OA\JsonContent(ref: '#/components/schemas/UserAddressCollection')),
            new OA\Response(response: 401, description: 'Unauthenticated'),
        ]
    )]
    public function index(Request $request): JsonResponse
    {
        $addresses = $request->user()->addresses()
            ->orderByDesc('is_default')
            ->orderByDesc('updated_at')
            ->get();

        return response()->json(['data' => $addresses]);
    }

    #[OA\Post(
        path: '/api/addresses',
        operationId: 'storeUserAddress',
        summary: 'Save an address for the signed-in user',
        tags: ['Addresses'],
        security: [['sanctum' => []]],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/UserAddressRequest')),
        responses: [
            new OA\Response(response: 201, description: 'Address saved', content: new OA\JsonContent(ref: '#/components/schemas/UserAddressResponse')),
            new OA\Response(response: 401, description: 'Unauthenticated'),
            new OA\Response(response: 422, description: 'Address validation failed', content: new OA\JsonContent(ref: '#/components/schemas/ApiValidationError')),
        ]
    )]
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'label' => ['sometimes', 'required', 'string', 'max:50'],
            'name' => ['required', 'string', 'max:150'],
            'phone' => ['required', 'string', 'max:30'],
            'address' => ['required', 'string', 'max:10000'],
            'city' => ['required', 'string', 'max:120'],
            'district' => ['sometimes', 'nullable', 'string', 'max:120'],
            'notes' => ['sometimes', 'nullable', 'string', 'max:10000'],
            'is_default' => ['sometimes', 'boolean'],
        ]);

        $user = $request->user();
        $isDefault = $request->boolean('is_default');
        if (! $user->addresses()->exists()) {
            $isDefault = true;
        }
        $data['is_default'] = $isDefault;

        $address = DB::transaction(function () use ($user, $data, $isDefault): UserAddress {
            if ($isDefault) {
                $user->addresses()->update(['is_default' => false]);
            }

            return $user->addresses()->create($data);
        });

        return response()->json([
            'data' => $address,
            'message' => 'Address saved successfully.',
        ], 201);
    }

    #[OA\Get(
        path: '/api/addresses/{address}',
        operationId: 'showUserAddress',
        summary: 'Show one saved address owned by the signed-in user',
        tags: ['Addresses'],
        security: [['sanctum' => []]],
        parameters: [new OA\Parameter(name: 'address', in: 'path', required: true, schema: new OA\Schema(type: 'integer', example: 9))],
        responses: [
            new OA\Response(response: 200, description: 'Saved address', content: new OA\JsonContent(ref: '#/components/schemas/UserAddressResponse')),
            new OA\Response(response: 401, description: 'Unauthenticated'),
            new OA\Response(response: 404, description: 'Address not found for this user', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
        ]
    )]
    public function show(Request $request, UserAddress $address): JsonResponse
    {
        $this->authorizeOwner($request, $address);

        return response()->json(['data' => $address]);
    }

    #[OA\Put(
        path: '/api/addresses/{address}',
        operationId: 'updateUserAddress',
        summary: 'Update one saved address owned by the signed-in user',
        tags: ['Addresses'],
        security: [['sanctum' => []]],
        parameters: [new OA\Parameter(name: 'address', in: 'path', required: true, schema: new OA\Schema(type: 'integer', example: 9))],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/UserAddressUpdateRequest')),
        responses: [
            new OA\Response(response: 200, description: 'Address updated', content: new OA\JsonContent(ref: '#/components/schemas/UserAddressResponse')),
            new OA\Response(response: 401, description: 'Unauthenticated'),
            new OA\Response(response: 404, description: 'Address not found for this user', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
            new OA\Response(response: 422, description: 'Address validation failed', content: new OA\JsonContent(ref: '#/components/schemas/ApiValidationError')),
        ]
    )]
    public function update(Request $request, UserAddress $address): JsonResponse
    {
        $this->authorizeOwner($request, $address);
        $data = $request->validate([
            'label' => ['sometimes', 'required', 'string', 'max:50'],
            'name' => ['sometimes', 'required', 'string', 'max:150'],
            'phone' => ['sometimes', 'required', 'string', 'max:30'],
            'address' => ['sometimes', 'required', 'string', 'max:10000'],
            'city' => ['sometimes', 'required', 'string', 'max:120'],
            'district' => ['sometimes', 'nullable', 'string', 'max:120'],
            'notes' => ['sometimes', 'nullable', 'string', 'max:10000'],
            'is_default' => ['sometimes', 'boolean'],
        ]);

        $wasDefault = $address->is_default;
        $hasDefaultInput = array_key_exists('is_default', $data);
        $isDefault = $wasDefault;
        if ($hasDefaultInput) {
            $isDefault = $request->boolean('is_default');
            $data['is_default'] = $isDefault;
        }

        DB::transaction(function () use ($request, $address, $data, $isDefault, $hasDefaultInput, $wasDefault): void {
            if ($hasDefaultInput && $isDefault) {
                $request->user()->addresses()->where('id', '<>', $address->getKey())->update(['is_default' => false]);
            }

            $address->fill($data)->save();

            if ($hasDefaultInput && ! $isDefault && $wasDefault) {
                $nextAddress = $request->user()->addresses()
                    ->where('id', '<>', $address->getKey())
                    ->orderByDesc('updated_at')
                    ->first();

                if ($nextAddress !== null) {
                    $nextAddress->update(['is_default' => true]);
                }
            }
        });

        return response()->json([
            'data' => $address->fresh(),
            'message' => 'Address updated successfully.',
        ]);
    }

    #[OA\Patch(
        path: '/api/addresses/{address}/default',
        operationId: 'setDefaultUserAddress',
        summary: 'Set a saved address as the default address',
        tags: ['Addresses'],
        security: [['sanctum' => []]],
        parameters: [new OA\Parameter(name: 'address', in: 'path', required: true, schema: new OA\Schema(type: 'integer', example: 9))],
        responses: [
            new OA\Response(response: 200, description: 'Default address updated', content: new OA\JsonContent(ref: '#/components/schemas/UserAddressResponse')),
            new OA\Response(response: 401, description: 'Unauthenticated'),
            new OA\Response(response: 404, description: 'Address not found for this user', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
        ]
    )]
    public function setDefault(Request $request, UserAddress $address): JsonResponse
    {
        $this->authorizeOwner($request, $address);

        DB::transaction(function () use ($request, $address): void {
            $request->user()->addresses()->update(['is_default' => false]);
            $address->update(['is_default' => true]);
        });

        return response()->json([
            'data' => $address->fresh(),
            'message' => 'Default address updated.',
        ]);
    }

    #[OA\Delete(
        path: '/api/addresses/{address}',
        operationId: 'deleteUserAddress',
        summary: 'Delete one saved address owned by the signed-in user',
        tags: ['Addresses'],
        security: [['sanctum' => []]],
        parameters: [new OA\Parameter(name: 'address', in: 'path', required: true, schema: new OA\Schema(type: 'integer', example: 9))],
        responses: [
            new OA\Response(response: 200, description: 'Address deleted'),
            new OA\Response(response: 401, description: 'Unauthenticated'),
            new OA\Response(response: 404, description: 'Address not found for this user', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
        ]
    )]
    public function destroy(Request $request, UserAddress $address): JsonResponse
    {
        $this->authorizeOwner($request, $address);
        $wasDefault = $address->is_default;
        $user = $request->user();

        DB::transaction(function () use ($address, $wasDefault, $user): void {
            $address->delete();

            if ($wasDefault) {
                $nextAddress = $user->addresses()->orderByDesc('updated_at')->first();

                if ($nextAddress !== null) {
                    $nextAddress->update(['is_default' => true]);
                }
            }
        });

        return response()->json(['message' => 'Address deleted successfully.']);
    }

    private function authorizeOwner(Request $request, UserAddress $address): void
    {
        if ((int) $address->user_id !== (int) $request->user()->getKey()) {
            abort(404);
        }
    }
}

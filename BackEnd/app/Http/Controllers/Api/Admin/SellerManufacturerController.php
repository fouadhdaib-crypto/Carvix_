<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\Admin\SyncSellerManufacturersRequest;
use App\Models\Manufacturer;
use App\Models\Seller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class SellerManufacturerController extends Controller
{
    public function index(Seller $seller): JsonResponse
    {
        $assignedIds = $seller->manufacturers()->pluck('manufacturers.id')->all();
        $manufacturers = Manufacturer::query()->orderBy('name')->get(['id', 'name']);

        return response()->json([
            'data' => [
                'seller_id' => $seller->id,
                'assigned' => $manufacturers->whereIn('id', $assignedIds)->values(),
                'available' => $manufacturers->map(fn (Manufacturer $manufacturer): array => [
                    'id' => $manufacturer->id,
                    'name' => $manufacturer->name,
                    'assigned' => in_array($manufacturer->id, $assignedIds, true),
                ])->values(),
            ],
        ]);
    }

    public function update(SyncSellerManufacturersRequest $request, Seller $seller): JsonResponse
    {
        $validated = $request->validated();
        $newIds = array_map('intval', $validated['manufacturer_ids']);
        $confirm = (bool) ($validated['confirm'] ?? false);

        $result = DB::transaction(function () use ($seller, $newIds, $confirm): array {
            $currentIds = $seller->manufacturers()->pluck('manufacturers.id')->map(fn ($id): int => (int) $id)->all();
            $removedIds = array_values(array_diff($currentIds, $newIds));
            $affected = $seller->products()
                ->whereNotNull('manufacturer_id')
                ->whereIn('manufacturer_id', $removedIds)
                ->with('manufacturer:id,name')
                ->get(['id', 'manufacturer_id']);

            if ($affected->isNotEmpty() && ! $confirm) {
                return [
                    'conflict' => true,
                    'affected_products_count' => $affected->count(),
                    'manufacturers' => $affected->pluck('manufacturer.name')->filter()->unique()->values(),
                ];
            }

            $seller->manufacturers()->sync($newIds);

            return [
                'conflict' => false,
                'affected_products_count' => $affected->count(),
                'manufacturers' => [],
            ];
        });

        if ($result['conflict']) {
            return response()->json([
                'message' => 'Removing these manufacturers affects existing seller products. Confirm to apply the assignment changes.',
                'affected_products_count' => $result['affected_products_count'],
                'manufacturers' => $result['manufacturers'],
            ], 409);
        }

        return response()->json([
            'message' => 'Seller manufacturers updated successfully.',
            'data' => [
                'seller_id' => $seller->id,
                'manufacturer_ids' => $newIds,
                'affected_products_count' => $result['affected_products_count'],
            ],
        ]);
    }
}

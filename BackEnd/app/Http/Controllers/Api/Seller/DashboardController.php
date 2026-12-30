<?php

namespace App\Http\Controllers\Api\Seller;

use App\Http\Controllers\Controller;
use App\Models\Seller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

class DashboardController extends Controller
{
    #[OA\Get(
        path: '/api/seller/dashboard',
        operationId: 'getSellerDashboard',
        summary: 'Get the signed-in seller product overview',
        tags: ['Seller dashboard'],
        security: [['sanctum' => []]],
        responses: [
            new OA\Response(response: 200, description: 'Product counts and five recent submissions'),
            new OA\Response(response: 401, description: 'Unauthenticated'),
            new OA\Response(response: 403, description: 'Seller account required'),
        ]
    )]
    public function index(Request $request): JsonResponse
    {
        $seller = Seller::query()->where('user_id', $request->user()->id)->first();
        abort_unless($seller, 403, 'A seller account is required.');

        $statusCounts = $seller->products()
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $counts = [
            'total' => (int) $statusCounts->sum(),
            'approved' => (int) $statusCounts->get('active', 0) + (int) $statusCounts->get('approved', 0),
            'rejected' => (int) $statusCounts->get('rejected', 0) + (int) $statusCounts->get('needs_changes', 0),
        ];
        $counts['pending'] = $counts['total'] - $counts['approved'] - $counts['rejected'];

        $submissions = $seller->products()
            ->with('carVariants.carModel.brand')
            ->latest('created_at')
            ->limit(5)
            ->get()
            ->map(function ($product): array {
                $status = match ($product->status) {
                    'active', 'approved' => 'approved',
                    'rejected', 'needs_changes' => 'rejected',
                    default => 'pending',
                };

                return [
                    'id' => $product->id,
                    'name' => $product->name,
                    'sku' => $product->sku,
                    'status' => $status,
                    'submitted_at' => $product->created_at?->toIso8601String(),
                    'vehicle_fitment' => $product->carVariants->map(fn ($variant) =>
                        trim(($variant->carModel?->brand?->name ?? '').' '.($variant->carModel?->name ?? ''))
                    )->filter()->unique()->values(),
                ];
            });

        return response()->json(['data' => ['store_name' => $seller->store_name, 'orders' => $seller->sellerOrders()->count(), 'manufacturers' => $seller->manufacturers()->count(), 'counts' => $counts, 'recent_submissions' => $submissions]]);
    }
}

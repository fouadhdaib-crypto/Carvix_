<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\SellerTransfer;
use Illuminate\Http\JsonResponse;
use OpenApi\Attributes as OA;

class CommissionController extends Controller
{
    #[OA\Get(
        path: '/api/admin/commissions',
        operationId: 'getSimulatedMarketplaceCommissions',
        summary: 'Get simulated marketplace commission totals by currency',
        tags: ['Admin commissions'],
        security: [['sanctum' => []]],
        responses: [
            new OA\Response(response: 200, description: 'Simulated commission totals'),
            new OA\Response(response: 401, description: 'Unauthenticated'),
            new OA\Response(response: 403, description: 'Admin role required'),
        ]
    )]
    public function index(): JsonResponse
    {
        $totals = SellerTransfer::query()
            ->whereHas('payment', fn ($query) => $query->where('is_simulated', true))
            ->selectRaw('currency, SUM(gross_amount_minor) as gross_amount_minor, SUM(commission_minor) as commission_minor, SUM(amount_minor) as seller_amount_minor')
            ->groupBy('currency')
            ->get()
            ->map(fn ($row) => [
                'currency' => $row->currency,
                'gross_amount_minor' => (int) $row->gross_amount_minor,
                'commission_minor' => (int) $row->commission_minor,
                'seller_amount_minor' => (int) $row->seller_amount_minor,
                'is_simulated' => true,
            ]);

        return response()->json(['data' => $totals]);
    }
}

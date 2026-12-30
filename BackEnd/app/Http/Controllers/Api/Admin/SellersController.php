<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Seller;
use App\Models\SellerOrder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SellersController extends Controller
{
    public function getAllSellers(): JsonResponse
    {
        $sellers = Seller::query()
            ->with('user:id,name,email')
            ->latest('created_at')
            ->select([
                'id',
                'user_id',
                'store_name', 'workspace_logo', 'deactivated_at', 'deactivation_reason',
                'approval_status',
                'is_active',
                'stripe_onboarding_status',
                'stripe_charges_enabled',
                'stripe_payouts_enabled',
                'created_at',
            ])
            ->withCount(['manufacturers', 'products', 'sellerOrders', 'sellerOrders as unfinished_count' => fn ($q) => $q->unfinished()])
            ->get();

        $sales = SellerOrder::whereHas('order', fn ($q) => $q->whereIn('status', ReportController::SALES))
            ->where('fulfillment_status', '!=', 'cancelled')->selectRaw('seller_id,currency,sum(grand_total) as amount')
            ->groupBy('seller_id', 'currency')->get()->groupBy('seller_id');
        foreach ($sellers as $seller) {
            $seller->store_status = $seller->is_active ? 'active' : 'inactive';
            if ($seller->approval_status === 'pending') {
                $seller->store_status = 'pending';
            }
            $seller->sales = $sales->get($seller->id, collect())->pluck('amount', 'currency');
        }

        return response()->json(['data' => $sellers]);
    }

    public function approveSeller(Seller $seller): JsonResponse
    {
        if ($seller->approval_status !== 'pending') {
            return response()->json([
                'message' => 'Only pending sellers can be approved.',
                'data' => $seller,
            ], 409);
        }

        $seller->update(['approval_status' => 'approved', 'is_active' => true]);
        $seller->load('user:id,name,email');

        return response()->json([
            'message' => 'Seller approved successfully.',
            'data' => $seller,
        ]);
    }

    public function activateSeller(Seller $seller): JsonResponse
    {
        abort_unless($seller->approval_status === 'approved', 409, 'Approve the store first.');
        if ($seller->is_active) {
            return response()->json([
                'message' => 'Seller is already active.',
                'data' => $seller->load('user:id,name,email'),
            ]);
        }

        $seller->update(['is_active' => true]);

        return response()->json([
            'message' => 'Seller activated successfully.',
            'data' => $seller->fresh()->load('user:id,name,email'),
        ]);
    }

    public function getSellerCounts(): JsonResponse
    {
        $total = Seller::query()->count();
        $pending = Seller::query()->where('approval_status', 'pending')->count();
        $inactive = Seller::query()->where('approval_status', '!=', 'pending')->where('is_active', false)->count();

        return response()->json([
            'data' => [
                'total_sellers' => $total,
                'pending_sellers' => $pending,
                'inactive_sellers' => $inactive,
            ],
        ]);
    }

    public function deactivate(Request $request, Seller $seller): JsonResponse
    {
        $data = $request->validate(['reason' => 'required|string|max:500']);
        DB::transaction(function () use ($seller, $request, $data) {
            $store = Seller::lockForUpdate()->findOrFail($seller->id);
            abort_unless($store->is_active && $store->approval_status === 'approved', 409, 'Only active stores can be deactivated.');
            abort_if($store->sellerOrders()->unfinished()->exists(), 409, 'Complete or cancel open orders before deactivating.');
            $store->is_active = false;
            $store->deactivated_at = now();
            $store->deactivated_by = $request->user()->id;
            $store->deactivation_reason = $data['reason'];
            $store->save();
        });

        return response()->json(['message' => 'Store deactivated.']);
    }
}

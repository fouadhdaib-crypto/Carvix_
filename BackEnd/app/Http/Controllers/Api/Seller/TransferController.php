<?php

namespace App\Http\Controllers\Api\Seller;

use App\Http\Controllers\Controller;
use App\Models\Seller;
use App\Models\SellerTransfer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

class TransferController extends Controller
{
    #[OA\Get(
        path: '/api/seller/transfers',
        operationId: 'listSellerTransfers',
        summary: 'List the signed-in seller earnings and transfers',
        tags: ['Seller transfers'],
        security: [['sanctum' => []]],
        responses: [
            new OA\Response(response: 200, description: 'Paginated transfers'),
            new OA\Response(response: 401, description: 'Unauthenticated'),
            new OA\Response(response: 403, description: 'Seller role required'),
        ]
    )]
    public function index(Request $request): JsonResponse
    {
        $seller = $this->getSeller($request);
        $transfers = SellerTransfer::query()
            ->whereHas('sellerOrder', fn ($query) => $query->where('seller_id', $seller->id))
            ->with(['sellerOrder.order', 'payment'])
            ->latest('id')->paginate(15);

        $transfers->through(fn (SellerTransfer $transfer) => $this->transferData($transfer));

        return response()->json($transfers);
    }

    #[OA\Get(
        path: '/api/seller/transfers/{transfer}',
        operationId: 'getSellerTransfer',
        summary: 'Get one transfer belonging to the signed-in seller',
        tags: ['Seller transfers'],
        security: [['sanctum' => []]],
        parameters: [new OA\Parameter(name: 'transfer', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))],
        responses: [
            new OA\Response(response: 200, description: 'Transfer details'),
            new OA\Response(response: 401, description: 'Unauthenticated'),
            new OA\Response(response: 403, description: 'Seller role required'),
            new OA\Response(response: 404, description: 'Transfer not found for seller'),
        ]
    )]
    public function show(Request $request, int $transfer): JsonResponse
    {
        $seller = $this->getSeller($request);
        $record = SellerTransfer::query()
            ->whereHas('sellerOrder', fn ($query) => $query->where('seller_id', $seller->id))
            ->with(['sellerOrder.order', 'payment'])->findOrFail($transfer);

        return response()->json(['data' => $this->transferData($record)]);
    }

    private function getSeller(Request $request): Seller
    {
        return Seller::query()->where('user_id', $request->user()->id)->firstOrFail();
    }

    private function transferData(SellerTransfer $transfer): array
    {
        return [
            'id' => $transfer->id,
            'order_number' => $transfer->sellerOrder->order->order_number,
            'gross_amount_minor' => $transfer->gross_amount_minor,
            'commission_minor' => $transfer->commission_minor,
            'commission_bps' => $transfer->commission_bps,
            'amount_minor' => $transfer->amount_minor,
            'currency' => $transfer->currency,
            'status' => $transfer->status,
            'is_simulated' => $transfer->payment->is_simulated,
            'created_at' => $transfer->created_at?->toISOString(),
        ];
    }
}

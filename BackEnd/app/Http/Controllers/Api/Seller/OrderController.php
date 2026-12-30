<?php

namespace App\Http\Controllers\Api\Seller;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\Seller\IndexSellerOrdersRequest;
use App\Http\Requests\Api\Seller\UpdateSellerOrderStatusRequest;
use App\Http\Resources\Api\Seller\SellerOrderResource;
use App\Models\Order;
use App\Models\Seller;
use App\Models\SellerOrder;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class OrderController extends Controller
{
    use AuthorizesRequests;

    public function index(IndexSellerOrdersRequest $request)
    {
        $this->authorize('viewAny', SellerOrder::class);
        $seller = Seller::where('user_id', $request->user()->id)->firstOrFail();
        $filters = $request->validated();
        // Older orders may have a creation date only.
        $orderDateColumn = Schema::hasColumn('orders', 'placed_at')
            ? DB::raw('COALESCE(orders.placed_at, orders.created_at)')
            : 'orders.created_at';

        $query = SellerOrder::query()
            ->where('seller_id', $seller->id)
            ->with([
                'order.user:id,name',
                'order:id,user_id,order_number,status,shipping_address,'.$this->orderDateColumn(),
                'orderItems.product.images',
                'orderItems:id,seller_order_id,product_id,product_name,sku,unit_price,quantity,line_total',
            ])
            ->whereHas('order', function ($orderQuery) use ($filters, $orderDateColumn): void {
                if (! empty($filters['search'])) {
                    $term = '%'.$filters['search'].'%';
                    $orderQuery->where(function ($match) use ($term) {
                        $match->where('order_number', 'like', $term)
                            ->orWhereHas('user', fn ($user) => $user->where('name', 'like', $term));
                    });
                }
                if (! empty($filters['date_from'])) {
                    $orderQuery->whereDate($orderDateColumn, '>=', $filters['date_from']);
                }
                if (! empty($filters['date_to'])) {
                    $orderQuery->whereDate($orderDateColumn, '<=', $filters['date_to']);
                }
            });

        $status = $filters['fulfillment_status'] ?? null;
        if (in_array($status, ['pending', 'unfulfilled'], true)) {
            $query->whereIn('fulfillment_status', ['pending', 'unfulfilled']);
        } elseif ($status) {
            $query->where('fulfillment_status', $status);
        }

        $direction = $filters['direction'] ?? 'desc';
        match ($filters['sort'] ?? 'placed_at') {
            'order_number' => $query->orderBy(
                Order::query()->select('order_number')->whereColumn('orders.id', 'seller_orders.order_id'),
                $direction
            ),
            'grand_total' => $query->orderBy('seller_orders.grand_total', $direction),
            'fulfillment_status' => $query->orderBy(DB::raw("CASE WHEN fulfillment_status = 'unfulfilled' THEN 'pending' ELSE fulfillment_status END"), $direction),
            default => $query->orderBy(
                Order::query()->select($orderDateColumn)->whereColumn('orders.id', 'seller_orders.order_id'),
                $direction
            ),
        };

        $paginator = $query
            ->orderBy('seller_orders.id', 'desc')
            ->paginate($filters['per_page'] ?? 15)
            ->withQueryString();

        return SellerOrderResource::collection($paginator)->additional([
            'store_name' => $seller->store_name,
            'seller_name' => $request->user()->name,
        ])->response();
    }

    private function orderDateColumn(): string
    {
        return Schema::hasColumn('orders', 'placed_at') ? 'placed_at,created_at' : 'created_at';
    }

    public function show(SellerOrder $sellerOrder): SellerOrderResource
    {
        $this->authorize('view', $sellerOrder);

        return new SellerOrderResource($sellerOrder->load([
            'order.user:id,name',
            'order:id,user_id,order_number,status,shipping_address,'.$this->orderDateColumn(),
            'orderItems.product.images',
            'orderItems:id,seller_order_id,product_id,product_name,sku,unit_price,quantity,line_total',
        ]));
    }

    public function updateStatus(UpdateSellerOrderStatusRequest $request, SellerOrder $sellerOrder): JsonResponse|SellerOrderResource
    {
        $this->authorize('updateStatus', $sellerOrder);

        $transitions = [
            'pending' => ['preparing', 'cancelled'],
            'preparing' => ['shipped', 'cancelled'],
            'shipped' => ['delivered'],
        ];
        $nextStatus = $request->validated('status');
        $allowed = $transitions[$sellerOrder->fulfillment_status] ?? [];

        if (! in_array($nextStatus, $allowed, true)) {
            $allowedText = $allowed === [] ? 'no transitions are available' : 'allowed next states: '.implode(', ', $allowed);

            return response()->json([
                'message' => "Cannot move this order from {$sellerOrder->fulfillment_status} to {$nextStatus}; {$allowedText}.",
                'errors' => ['status' => ['The requested fulfillment status transition is not allowed.']],
            ], 422);
        }

        DB::transaction(function () use ($request, $sellerOrder, $nextStatus): void {
            $current = SellerOrder::lockForUpdate()->findOrFail($sellerOrder->id);
            abort_if($current->fulfillment_status !== $sellerOrder->fulfillment_status, 422, 'Order changed. Refresh before updating.');
            $sellerOrder->fulfillment_status = $nextStatus;

            if ($nextStatus === 'shipped') {
                if ($request->exists('shipping_carrier')) {
                    $sellerOrder->shipping_carrier = $request->validated('shipping_carrier');
                }
                if ($request->exists('tracking_number')) {
                    $sellerOrder->tracking_number = $request->validated('tracking_number');
                }
                $sellerOrder->shipped_at = now();
            }

            if ($nextStatus === 'delivered') {
                $sellerOrder->delivered_at = now();
            }

            $sellerOrder->save();
        });

        return new SellerOrderResource($sellerOrder->fresh()->load([
            'order.user:id,name',
            'order:id,user_id,order_number,status,shipping_address,'.$this->orderDateColumn(),
            'orderItems.product.images',
            'orderItems:id,seller_order_id,product_id,product_name,sku,unit_price,quantity,line_total',
        ]));
    }
}

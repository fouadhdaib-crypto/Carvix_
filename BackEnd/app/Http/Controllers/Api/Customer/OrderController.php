<?php

namespace App\Http\Controllers\Api\Customer;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Support\Facades\Storage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use OpenApi\Attributes as OA;

class OrderController extends Controller
{
    #[OA\Get(
        path: '/api/customer/orders',
        operationId: 'listCustomerOrders',
        summary: 'List orders belonging to the signed-in customer',
        tags: ['Customer orders'],
        security: [['sanctum' => []]],
        parameters: [
            new OA\Parameter(name: 'search', in: 'query', required: false, schema: new OA\Schema(type: 'string', maxLength: 100), description: 'Search by order number.'),
            new OA\Parameter(name: 'status', in: 'query', required: false, schema: new OA\Schema(type: 'string', enum: ['pending', 'paid', 'shipped', 'delivered', 'cancelled'])),
            new OA\Parameter(name: 'page', in: 'query', required: false, schema: new OA\Schema(type: 'integer', minimum: 1)),
            new OA\Parameter(name: 'per_page', in: 'query', required: false, schema: new OA\Schema(type: 'integer', minimum: 1, maximum: 50, default: 10)),
        ],
        responses: [
            new OA\Response(response: 200, description: 'Customer orders', content: new OA\JsonContent(ref: '#/components/schemas/CustomerOrderCollection')),
            new OA\Response(response: 401, description: 'Unauthenticated'),
            new OA\Response(response: 403, description: 'Customer role required'),
            new OA\Response(response: 422, description: 'Invalid filters', content: new OA\JsonContent(ref: '#/components/schemas/ApiValidationError')),
        ]
    )]
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'search' => ['sometimes', 'nullable', 'string', 'max:100'],
            'status' => ['sometimes', 'nullable', Rule::in(['pending', 'paid', 'shipped', 'delivered', 'cancelled'])],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:50'],
        ]);

        $orders = Order::query()
            ->where('user_id', $request->user()->getKey())
            ->with(['sellerOrders.orderItems.product.images'])
            ->when($filters['search'] ?? null, fn ($query, string $search) => $query->where('order_number', 'like', '%'.$search.'%'))
            ->when($filters['status'] ?? null, fn ($query, string $status) => $query->where('status', $status))
            ->orderByRaw('COALESCE(placed_at, created_at) DESC')
            ->orderByDesc('id')
            ->paginate($filters['per_page'] ?? 10)
            ->withQueryString();

        $orders->through(fn (Order $order): array => $this->orderSummary($order));

        return response()->json([
            'data' => $orders->items(),
            'links' => [
                'first' => $orders->url(1),
                'last' => $orders->url($orders->lastPage()),
                'prev' => $orders->previousPageUrl(),
                'next' => $orders->nextPageUrl(),
            ],
            'meta' => [
                'current_page' => $orders->currentPage(),
                'last_page' => $orders->lastPage(),
                'per_page' => $orders->perPage(),
                'total' => $orders->total(),
            ],
        ]);
    }

    #[OA\Get(
        path: '/api/customer/orders/{order}',
        operationId: 'getCustomerOrder',
        summary: 'Show one order belonging to the signed-in customer',
        tags: ['Customer orders'],
        security: [['sanctum' => []]],
        parameters: [new OA\Parameter(name: 'order', in: 'path', required: true, schema: new OA\Schema(type: 'integer', example: 4182))],
        responses: [
            new OA\Response(response: 200, description: 'Order details', content: new OA\JsonContent(ref: '#/components/schemas/CustomerOrderDetailResponse')),
            new OA\Response(response: 401, description: 'Unauthenticated'),
            new OA\Response(response: 403, description: 'Customer role required'),
            new OA\Response(response: 404, description: 'Order not found for this account'),
        ]
    )]
    public function show(Request $request, Order $order): JsonResponse
    {
        abort_unless((int) $order->user_id === (int) $request->user()->getKey(), 404);

        $order->load(['sellerOrders.orderItems.product.images']);
        $items = $order->sellerOrders->flatMap(fn ($sellerOrder) => $sellerOrder->orderItems->map(fn ($item): array => [
            'id' => $item->id,
            'seller_order_id' => $item->seller_order_id,
            'product_id' => $item->product_id,
            'product_name' => $item->product_name,
            'image_url' => $this->productImage($item),
            'sku' => $item->sku,
            'unit_price' => $item->unit_price,
            'quantity' => $item->quantity,
            'line_total' => $item->line_total,
        ]))->values();

        return response()->json([
            'data' => [
                ...$this->orderSummary($order),
                'shipping_address' => $order->shipping_address,
                'seller_orders' => $order->sellerOrders->map(fn ($sellerOrder): array => [
                    'id' => $sellerOrder->id,
                    'fulfillment_status' => $sellerOrder->fulfillment_status,
                    'shipping_carrier' => $sellerOrder->shipping_carrier,
                    'tracking_number' => $sellerOrder->tracking_number,
                    'shipped_at' => $sellerOrder->shipped_at?->toISOString(),
                    'delivered_at' => $sellerOrder->delivered_at?->toISOString(),
                ])->values(),
                'items' => $items,
            ],
        ]);
    }

    private function productImage(OrderItem $item): ?string
    {
        $product = $item->product;
        if (! $product) {
            return null;
        }

        if ($product->image_path) {
            return Storage::disk('public')->url($product->image_path);
        }

        return $product->images->first()?->url;
    }

    private function orderSummary(Order $order): array
    {
        $itemCount = 0;
        $cover = null;
        foreach ($order->sellerOrders as $shipment) {
            foreach ($shipment->orderItems as $item) {
                $itemCount += $item->quantity;
                if (! $cover) {
                    $cover = $this->productImage($item);
                }
            }
        }

        return [
            'id' => $order->id,
            'order_number' => $order->order_number,
            'created_at' => $order->created_at?->toISOString(),
            'placed_at' => $order->placed_at?->toISOString(),
            'items_count' => $itemCount,
            'cover_url' => $cover,
            'currency' => $order->currency,
            'grand_total' => $order->grand_total,
            'status' => strtolower($order->status),
        ];
    }
}

<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OrdersController extends Controller
{
    public function GetAllOrders(Request $request): JsonResponse
    {
        $orders = Order::query()
            ->with('user:id,name')
            ->latest('created_at')
            ->get([
                'id',
                'order_number',
                'user_id',
                'grand_total',
                'currency',
                'status',
                'created_at',
            ]);

        return response()->json(['data' => $orders]);
    }

    public function getOrderDetails(Order $order): JsonResponse
    {
        $order->load([
            'user:id,name,email',
            'sellerOrders.orderItems.product.images',
        ]);

        return response()->json(['data' => $order]);
    }

    public function updateOrder(Request $request, Order $order): JsonResponse
    {
        $validated = $request->validate([
            'order_number' => ['sometimes', 'string', 'max:40', 'unique:orders,order_number,'.$order->id],
            'user_id' => ['sometimes', 'integer', 'exists:users,id'],
            'currency' => ['sometimes', 'string', 'size:3'],
            'subtotal' => ['sometimes', 'numeric', 'min:0'],
            'shipping_total' => ['sometimes', 'numeric', 'min:0'],
            'grand_total' => ['sometimes', 'numeric', 'min:0'],
            'status' => ['sometimes', 'in:pending,paid,processing,shipped,delivered,cancelled'],
            'shipping_address' => ['sometimes', 'array'],
            'placed_at' => ['sometimes', 'nullable', 'date'],
        ]);

        $order = DB::transaction(function () use ($order, $validated) {
            $locked = Order::lockForUpdate()->findOrFail($order->id);
            if (($validated['status'] ?? '') === 'cancelled') {
                abort_unless($locked->status === 'pending' && ! $locked->payments()->whereIn('status', ['paid', 'succeeded', 'completed'])->exists(), 422, 'Only unpaid pending orders can be cancelled.');
                $shipments = $locked->sellerOrders()->lockForUpdate()->get();
                abort_if($shipments->whereIn('fulfillment_status', ['shipped', 'delivered'])->isNotEmpty(), 422, 'This order has shipped.');
                $locked->sellerOrders()->update(['fulfillment_status' => 'cancelled']);
            }
            abort_if($locked->status === 'cancelled', 422, 'This order is already cancelled.');
            $locked->update($validated);

            return $locked;
        });
        $order->load('user:id,name');

        return response()->json([
            'message' => 'Order updated successfully.',
            'data' => $order,
        ]);
    }

    public function deleteOrder(Order $order): JsonResponse
    {
        $order->delete();

        return response()->json([
            'message' => 'Order deleted successfully.',
            'data' => ['id' => $order->id],
        ]);
    }
}

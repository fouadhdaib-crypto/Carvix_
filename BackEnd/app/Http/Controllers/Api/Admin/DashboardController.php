<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use App\Models\Seller;
use App\Models\SellerOrder;
use App\Models\User;
use Carbon\CarbonPeriod;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{


 public function elquent_function(Request $request){
    $user=User::get();

 }




    private const RECENT_ORDERS_LIMIT = 5;

    public function index(Request $request): JsonResponse
    {
         abort_unless($request->user()?->role === 'admin', 403, 'Forbidden');

        $sellerStats = Seller::query()
            ->toBase()
            ->selectRaw('COUNT(*) AS total')
            ->selectRaw("COALESCE(SUM(CASE WHEN approval_status = 'pending' THEN 1 ELSE 0 END), 0) AS pending")
            ->first();

        $recentOrders = Order::query()
            ->with('user:id,name')
            ->select(['id', 'order_number', 'user_id', 'grand_total', 'currency', 'status', 'created_at'])
            ->latest()
            ->limit(self::RECENT_ORDERS_LIMIT)
            ->get();

        $data = [
            'data' => [
                'counts' => [
                    'users'           => User::count(),
                    'sellers'         => Seller::count(),
                    'pending_sellers' => Seller::where('approval_status','pending')->count(),
                    'products'        => Product::count(),
                    'orders'          => Order::count(),
                ],
                'recent_orders' => $recentOrders,
                'sellerStats' => $sellerStats
            ],
        ];
        return response()->json([$data]);
    }

    public function Get_AllOrdersByStatus(Request $request): JsonResponse
    {


        $orderStatuses = Order::query()
            ->select('status')
            ->selectRaw('COUNT(*) as total')
            ->groupBy('status')
            ->orderByDesc('total')
            ->get();

              return response()
              ->json(['orders'=>$orderStatuses]);
    }


 

public function salesOverview(): JsonResponse
{
    $start = now()->startOfMonth();
    $end = now()->endOfMonth();

    $sales = Order::query()

        ->selectRaw('DATE(orders.created_at) AS day')
        ->addSelect('orders.currency')
        ->selectRaw('SUM(orders.grand_total) AS revenue')
        ->whereIn('orders.status', ReportController::SALES)
        ->whereBetween('orders.created_at', [$start, $end])
        ->groupBy('day', 'orders.currency')
        ->get();

    $currencies = $sales->pluck('currency')->unique()->sort()->values();
    $sales = $sales->groupBy('day');

    $data = [];

    for ($date = $start->copy(); $date->lte($end); $date->addDay()) {
        $day = $date->toDateString();
        $rows = $sales->get($day, collect());

        $data[] = [
            'date' => $day,
            'revenue' => $currencies->count() > 1 ? null : (float) $rows->sum('revenue'),
            'by_currency' => $rows->pluck('revenue', 'currency'),
        ];
    }

    return response()->json(['data' => $data, 'currencies' => $currencies]);
}

public function ordersOverview(): JsonResponse
{
    $start = now()->startOfMonth();
    $end = now()->endOfMonth();

    $ordersByDay = Order::query()
        ->selectRaw('DATE(created_at) AS day')
        ->selectRaw('COUNT(*) AS orders')
        ->whereBetween('created_at', [$start, $end])
        ->groupBy('day')
        ->get()
        ->keyBy('day');

    $data = [];

    for ($date = $start->copy(); $date->lte($end); $date->addDay()) {
        $day = $date->toDateString();
        $row = $ordersByDay->get($day);

        $data[] = [
            'date' => $day,
            'orders' => (int) ($row?->orders ?? 0),
        ];
    }

    return response()->json(['data' => $data]);
}






}

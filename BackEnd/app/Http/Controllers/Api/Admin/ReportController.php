<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\SellerOrder;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    public const SALES = ['paid', 'shipped', 'delivered'];

    private function totals($query)
    {
        return $query->whereIn('status', self::SALES)->selectRaw('currency, SUM(grand_total) as amount')
            ->groupBy('currency')->pluck('amount', 'currency');
    }

    public function summary(Request $request)
    {
        $request->validate(['period' => 'sometimes|in:today,week,month,year']);
        $period = $request->input('period', 'month');
        $end = now();
        $start = match ($period) {
            'today' => now()->startOfDay(),
            'week' => now()->startOfWeek(),
            'year' => now()->startOfYear(),
            default => now()->startOfMonth(),
        };
        $previous = match ($period) {
            'today' => $start->copy()->subDay(),
            'week' => $start->copy()->subWeek(),
            'year' => $start->copy()->subYear(),
            default => $start->copy()->subMonth(),
        };
        $until = min($start->copy()->subSecond(), $previous->copy()->addSeconds($end->timestamp - $start->timestamp));
        $orders = Order::whereBetween('created_at', [$start, $end]);
        $prior = Order::whereBetween('created_at', [$previous, $until]);
        $statuses = (clone $orders)->selectRaw('status,count(*) as total')->groupBy('status')->orderByDesc('total')->get();
        $unit = match ($period) {
            'today' => 'hour','year' => 'month',default => 'day'
        };
        $pattern = match ($unit) {
            'hour' => 'Y-m-d H','month' => 'Y-m',default => 'Y-m-d'
        };
        $sales = (clone $orders)->whereIn('status', self::SALES)->get(['currency', 'created_at', 'grand_total'])
            ->groupBy(fn ($order) => $order->created_at->format($pattern));
        $series = [];
        for ($date = $start->copy(); $date <= $end; $date->addUnit($unit)) {
            $group = $sales->get($date->format($pattern), collect());
            $series[] = ['date' => $date->toDateString(), 'label' => $date->format(match ($unit) {
                'hour' => 'H:00','month' => 'M',default => 'd M'
            }),
                'by_currency' => $group->groupBy('currency')->map(fn ($rows) => round($rows->sum('grand_total'), 3))];
        }
        $shipments = SellerOrder::whereHas('order', fn ($q) => $q->whereBetween('created_at', [$start, $end])->whereIn('status', self::SALES))
            ->where('fulfillment_status', '!=', 'cancelled');
        $products = OrderItem::whereIn('seller_order_id', (clone $shipments)->select('id'))
            ->selectRaw('product_name as name, sum(quantity) as units')->groupBy('product_name')->orderByDesc('units')->limit(5)->get();
        $sellers = $shipments->with('seller:id,store_name')->selectRaw('seller_id,count(*) as orders')
            ->groupBy('seller_id')->orderByDesc('orders')->limit(5)->get();

        return response()->json(['data' => [
            'total_orders' => (clone $orders)->count(),
            'previous_orders' => (clone $prior)->count(),
            'pending_orders' => (clone $orders)->where('status', 'pending')->count(),
            'cancelled_orders' => (clone $orders)->where('status', 'cancelled')->count(),
            'revenue' => $this->totals(clone $orders), 'previous' => $this->totals(clone $prior),
            'orders' => $statuses, 'series' => $series, 'products' => $products, 'sellers' => $sellers,
            'from' => $start->toDateString(), 'to' => $end->toDateString(),
        ]]);
    }
}

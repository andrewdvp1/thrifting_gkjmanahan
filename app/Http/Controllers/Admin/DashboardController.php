<?php

namespace App\Http\Controllers\Admin;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Enums\ProductStatus;
use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        $availableProducts = Product::query()
            ->where('status', ProductStatus::Available->value)
            ->where('stock', '>', 0)
            ->count();

        $reservedProducts = Product::query()
            ->where('status', ProductStatus::Reserved->value)
            ->count();

        $soldProducts = Product::query()
            ->where('status', ProductStatus::Sold->value)
            ->count();

        $pendingOrdersCount = Order::query()
            ->where('order_status', OrderStatus::MenungguPembayaran->value)
            ->count();

        $packingOrdersCount = Order::query()
            ->where('order_status', OrderStatus::SedangDikemas->value)
            ->count();

        $shippingOrdersCount = Order::query()
            ->where('order_status', OrderStatus::DalamPengiriman->value)
            ->count();

        $completedOrdersCount = Order::query()
            ->where('order_status', OrderStatus::Selesai->value)
            ->count();

        $totalRevenue = (int) Order::query()
            ->where('payment_status', PaymentStatus::Approved->value)
            ->sum('total_amount');

        $pendingOrders = Order::query()
            ->with(['user', 'items.product'])
            ->where('order_status', OrderStatus::MenungguPembayaran->value)
            ->latest('created_at')
            ->take(5)
            ->get()
            ->map(fn (Order $order): array => [
                ...$order->toArray(),
                'shipping_method_label' => $order->shipping_method->shortLabel(),
                'order_status_label' => $order->order_status->label(),
                'payment_proof_url' => $order->payment_proof !== null
                    ? route('admin.orders.proof', ['order' => $order->id])
                    : null,
            ]);

        return Inertia::render('admin/dashboard', [
            'stats' => [
                'availableProducts' => $availableProducts,
                'reservedProducts' => $reservedProducts,
                'soldProducts' => $soldProducts,
                'pendingOrders' => $pendingOrdersCount,
                'packingOrders' => $packingOrdersCount,
                'shippingOrders' => $shippingOrdersCount,
                'completedOrders' => $completedOrdersCount,
                'totalRevenue' => $totalRevenue,
            ],
            'pendingOrders' => $pendingOrders,
        ]);
    }
}

<?php

namespace App\Http\Controllers\Admin;

use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Models\Admin;
use App\Models\Order;
use App\Services\OrderVerificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class OrderController extends Controller
{
    public function index(Request $request): Response
    {
        $status = (string) $request->query('status', 'semua');
        $search = trim((string) $request->query('q', ''));

        $query = Order::query()
            ->with(['user', 'items.product.category', 'approver'])
            ->latest('created_at');

        if ($status !== '' && $status !== 'semua' && in_array($status, array_column(OrderStatus::cases(), 'value'), true)) {
            $query->where('order_status', $status);
        }

        if ($search !== '') {
            $like = '%'.str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $search).'%';
            $query->where(function ($q) use ($like): void {
                $q->where('order_code', 'like', $like)
                    ->orWhere('recipient_name', 'like', $like)
                    ->orWhere('recipient_whatsapp', 'like', $like);
            });
        }

        $orders = $query->get()->map(fn (Order $order): array => [
            ...$order->toArray(),
            'shipping_method_label' => $order->shipping_method->shortLabel(),
            'order_status_label' => $order->order_status->label(),
            'payment_status_label' => $order->payment_status->label(),
            'payment_proof_url' => $order->payment_proof !== null
                ? route('admin.orders.proof', ['order' => $order->id])
                : null,
        ]);

        $counts = [
            'semua' => Order::query()->count(),
            OrderStatus::MenungguPembayaran->value => Order::query()->where('order_status', OrderStatus::MenungguPembayaran->value)->count(),
            OrderStatus::SedangDikemas->value => Order::query()->where('order_status', OrderStatus::SedangDikemas->value)->count(),
            OrderStatus::DalamPengiriman->value => Order::query()->where('order_status', OrderStatus::DalamPengiriman->value)->count(),
            OrderStatus::Selesai->value => Order::query()->where('order_status', OrderStatus::Selesai->value)->count(),
            OrderStatus::Dibatalkan->value => Order::query()->where('order_status', OrderStatus::Dibatalkan->value)->count(),
        ];

        return Inertia::render('admin/orders/index', [
            'orders' => $orders,
            'counts' => $counts,
            'filters' => [
                'status' => $status,
                'q' => $search,
            ],
        ]);
    }

    public function show(Order $order): Response
    {
        $order->load(['user', 'items.product.category', 'approver']);

        return Inertia::render('admin/orders/show', [
            'order' => [
                ...$order->toArray(),
                'shipping_method_label' => $order->shipping_method->label(),
                'order_status_label' => $order->order_status->label(),
                'payment_status_label' => $order->payment_status->label(),
                'payment_proof_url' => $order->payment_proof !== null
                    ? route('admin.orders.proof', ['order' => $order->id])
                    : null,
            ],
        ]);
    }

    public function proof(Order $order): StreamedResponse
    {
        abort_if($order->payment_proof === null || ! Storage::disk('local')->exists($order->payment_proof), 404);

        return Storage::disk('local')->response($order->payment_proof);
    }

    public function approve(Order $order, OrderVerificationService $service): RedirectResponse
    {
        /** @var Admin|null $admin */
        $admin = Auth::guard('admin')->user();
        abort_if($admin === null, 403);

        $service->approvePayment($order, $admin);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Pembayaran {$order->order_code} disetujui. Status berubah ke Sedang Dikemas & stok produk kini Sold Out.",
        ]);

        return back();
    }

    public function reject(Order $order, OrderVerificationService $service): RedirectResponse
    {
        $service->rejectPayment($order);

        Inertia::flash('toast', [
            'type' => 'info',
            'message' => "Pesanan {$order->order_code} dibatalkan dan stok produk dikembalikan menjadi tersedia (1 pcs).",
        ]);

        return back();
    }

    public function ship(Request $request, Order $order, OrderVerificationService $service): RedirectResponse
    {
        $validated = $request->validate([
            'tracking_number' => ['nullable', 'string', 'max:100'],
        ]);

        $service->markAsShipped($order, $validated['tracking_number'] ?? null);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Pesanan {$order->order_code} diperbarui menjadi Dalam Pengiriman.",
        ]);

        return back();
    }

    public function complete(Order $order, OrderVerificationService $service): RedirectResponse
    {
        $service->markAsCompleted($order);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Pesanan {$order->order_code} telah ditandai Selesai.",
        ]);

        return back();
    }
}

<?php

namespace App\Http\Controllers\Admin;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class TransactionController extends Controller
{
    public function index(Request $request): Response
    {
        $dateFrom = trim((string) $request->query('date_from', ''));
        $dateTo = trim((string) $request->query('date_to', ''));
        $search = trim((string) $request->query('q', ''));
        $status = trim((string) $request->query('status', ''));

        $orders = $this->filteredQuery($dateFrom, $dateTo, $search, $status)->get();

        $totalRevenue = $orders->sum('total_amount');
        $totalOrders = $orders->count();
        $totalItemsSold = $orders->sum(fn (Order $order): int => $order->items->count());

        $mapped = $orders->map(fn (Order $order): array => [
            ...$order->toArray(),
            'shipping_method_label' => $order->shipping_method->shortLabel(),
            'order_status_label' => $order->order_status->label(),
        ]);

        return Inertia::render('admin/transactions/index', [
            'transactions' => $mapped,
            'summary' => [
                'totalRevenue' => $totalRevenue,
                'totalOrders' => $totalOrders,
                'totalItemsSold' => $totalItemsSold,
            ],
            'filters' => [
                'date_from' => $dateFrom,
                'date_to' => $dateTo,
                'q' => $search,
                'status' => $status,
            ],
        ]);
    }

    public function export(Request $request): StreamedResponse
    {
        $dateFrom = trim((string) $request->query('date_from', ''));
        $dateTo = trim((string) $request->query('date_to', ''));
        $search = trim((string) $request->query('q', ''));
        $status = trim((string) $request->query('status', ''));

        $orders = $this->filteredQuery($dateFrom, $dateTo, $search, $status)->get();
        $filename = 'laporan-transaksi-usda-manahan-'.now()->format('Ymd-His').'.csv';

        return response()->streamDownload(function () use ($orders): void {
            $handle = fopen('php://output', 'w');
            if ($handle === false) {
                return;
            }

            // UTF-8 BOM for Excel
            fwrite($handle, "\xEF\xBB\xBF");

            fputcsv($handle, [
                'No. Invoice',
                'Tanggal Disetujui',
                'Pembeli',
                'No. WhatsApp',
                'Item Terjual (SKU)',
                'Metode Pengiriman',
                'No. Resi',
                'Status Pesanan',
                'Subtotal (Rp)',
                'Ongkir (Rp)',
                'Total Pemasukan (Rp)',
            ]);

            foreach ($orders as $order) {
                $itemSummary = $order->items
                    ->map(function ($item): string {
                        $product = $item->product;

                        return ($product !== null ? $product->name : 'Produk').' ['.($product !== null ? $product->sku : '-').']';
                    })
                    ->implode(' | ');

                fputcsv($handle, [
                    $order->order_code,
                    ($order->approved_at ?? $order->created_at)?->format('Y-m-d H:i') ?? '-',
                    $order->recipient_name,
                    $order->recipient_whatsapp,
                    $itemSummary,
                    $order->shipping_method->shortLabel(),
                    $order->tracking_number ?? '-',
                    $order->order_status->label(),
                    $order->subtotal,
                    $order->shipping_cost,
                    $order->total_amount,
                ]);
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    /**
     * @return Builder<Order>
     */
    private function filteredQuery(string $dateFrom, string $dateTo, string $search, string $status): Builder
    {
        $query = Order::query()
            ->with(['user', 'items.product.category', 'approver'])
            ->where('payment_status', PaymentStatus::Approved->value)
            ->latest('approved_at')
            ->latest('created_at');

        if ($dateFrom !== '') {
            $query->whereDate('created_at', '>=', $dateFrom);
        }

        if ($dateTo !== '') {
            $query->whereDate('created_at', '<=', $dateTo);
        }

        if ($status !== '' && in_array($status, [
            OrderStatus::SedangDikemas->value,
            OrderStatus::DalamPengiriman->value,
            OrderStatus::Selesai->value,
        ], true)) {
            $query->where('order_status', $status);
        }

        if ($search !== '') {
            $like = '%'.str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $search).'%';
            $query->where(function ($q) use ($like): void {
                $q->where('order_code', 'like', $like)
                    ->orWhere('recipient_name', 'like', $like);
            });
        }

        return $query;
    }
}

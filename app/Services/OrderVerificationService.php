<?php

namespace App\Services;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Enums\ProductStatus;
use App\Enums\ShippingMethod;
use App\Models\Admin;
use App\Models\Cart;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class OrderVerificationService
{
    public function approvePayment(Order $order, Admin $admin): Order
    {
        return DB::transaction(function () use ($order, $admin): Order {
            $freshOrder = Order::query()->with('items')->findOrFail($order->id);

            if ($freshOrder->order_status !== OrderStatus::MenungguPembayaran || $freshOrder->payment_status !== PaymentStatus::Unpaid) {
                throw ValidationException::withMessages([
                    'order' => 'Hanya pesanan berstatus Menunggu Pembayaran yang dapat disetujui.',
                ]);
            }

            $freshOrder->update([
                'payment_status' => PaymentStatus::Approved,
                'order_status' => OrderStatus::SedangDikemas,
                'approved_by' => $admin->id,
                'approved_at' => now(),
            ]);

            $productIds = $freshOrder->items->pluck('product_id')->all();

            if ($productIds !== []) {
                Product::query()
                    ->whereIn('id', $productIds)
                    ->update([
                        'stock' => 0,
                        'status' => ProductStatus::Sold->value,
                    ]);

                Cart::query()->whereIn('product_id', $productIds)->delete();
            }

            return $freshOrder->fresh(['items.product', 'user', 'approver']) ?? $freshOrder;
        });
    }

    public function rejectPayment(Order $order): Order
    {
        return DB::transaction(function () use ($order): Order {
            $freshOrder = Order::query()->with('items')->findOrFail($order->id);

            if ($freshOrder->order_status !== OrderStatus::MenungguPembayaran) {
                throw ValidationException::withMessages([
                    'order' => 'Pesanan ini tidak lagi berada pada status Menunggu Pembayaran.',
                ]);
            }

            $freshOrder->update([
                'payment_status' => PaymentStatus::Rejected,
                'order_status' => OrderStatus::Dibatalkan,
            ]);

            foreach ($freshOrder->items as $item) {
                $soldElsewhere = OrderItem::query()
                    ->where('product_id', $item->product_id)
                    ->where('order_id', '!=', $freshOrder->id)
                    ->whereHas('order', fn ($query) => $query->whereIn('order_status', [
                        OrderStatus::MenungguPembayaran->value,
                        OrderStatus::SedangDikemas->value,
                        OrderStatus::DalamPengiriman->value,
                        OrderStatus::Selesai->value,
                    ]))
                    ->exists();

                if (! $soldElsewhere) {
                    Product::query()
                        ->where('id', $item->product_id)
                        ->update([
                            'stock' => 1,
                            'status' => ProductStatus::Available->value,
                        ]);
                }
            }

            return $freshOrder->fresh(['items.product', 'user']) ?? $freshOrder;
        });
    }

    public function markAsShipped(Order $order, ?string $trackingNumber): Order
    {
        if ($order->order_status !== OrderStatus::SedangDikemas) {
            throw ValidationException::withMessages([
                'order' => 'Pesanan harus berstatus Sedang Dikemas sebelum dikirim.',
            ]);
        }

        $resolvedTracking = trim((string) $trackingNumber);

        if ($resolvedTracking === '' && $order->shipping_method === ShippingMethod::Pickup) {
            $resolvedTracking = 'SELF-PICKUP-MANAHAN';
        }

        if ($resolvedTracking === '') {
            throw ValidationException::withMessages([
                'tracking_number' => 'Nomor resi pengiriman wajib diisi.',
            ]);
        }

        $order->update([
            'tracking_number' => $resolvedTracking,
            'order_status' => OrderStatus::DalamPengiriman,
        ]);

        return $order;
    }

    public function markAsCompleted(Order $order): Order
    {
        $allowed = [OrderStatus::DalamPengiriman];

        if ($order->shipping_method === ShippingMethod::Pickup) {
            $allowed[] = OrderStatus::SedangDikemas;
        }

        if (! in_array($order->order_status, $allowed, true)) {
            throw ValidationException::withMessages([
                'order' => 'Status pesanan tidak valid untuk diselesaikan.',
            ]);
        }

        $order->update([
            'order_status' => OrderStatus::Selesai,
        ]);

        return $order;
    }
}

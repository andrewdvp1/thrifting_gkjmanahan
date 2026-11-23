<?php

namespace App\Services;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Enums\ProductStatus;
use App\Enums\ShippingMethod;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use App\Support\PhoneHelper;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CheckoutService
{
    /**
     * @param  array{
     *     recipient_name: string,
     *     recipient_whatsapp: string,
     *     shipping_address: string,
     *     shipping_method: string,
     *     save_address?: bool
     * }  $data
     */
    public function createOrder(User $user, array $data): Order
    {
        return DB::transaction(function () use ($user, $data): Order {
            $cartItems = $user->carts()->with('product')->get();

            if ($cartItems->isEmpty()) {
                throw ValidationException::withMessages([
                    'cart' => 'Keranjang belanja Anda masih kosong.',
                ]);
            }

            $subtotal = 0;

            foreach ($cartItems as $cartItem) {
                $product = $cartItem->product;

                if ($product === null) {
                    throw ValidationException::withMessages([
                        'cart' => 'Salah satu produk di keranjang tidak ditemukan.',
                    ]);
                }

                // Atomic conditional update prevents race conditions across concurrent checkouts on SQLite.
                $reserved = Product::query()
                    ->where('id', $product->id)
                    ->where('status', ProductStatus::Available->value)
                    ->where('stock', 1)
                    ->update(['status' => ProductStatus::Reserved->value]);

                if ($reserved !== 1) {
                    throw ValidationException::withMessages([
                        'cart' => "Maaf, produk \"{$product->name}\" baru saja dipesan atau terjual oleh pembeli lain. Silakan hapus dari keranjang terlebih dahulu.",
                    ]);
                }

                $subtotal += $product->price;
            }

            $shippingMethod = ShippingMethod::from($data['shipping_method']);
            $shippingCost = $shippingMethod->cost();
            $totalAmount = $subtotal + $shippingCost;

            $normalizedWhatsapp = PhoneHelper::normalize($data['recipient_whatsapp']);

            $order = Order::query()->create([
                'order_code' => Order::generateOrderCode(),
                'user_id' => $user->id,
                'recipient_name' => trim($data['recipient_name']),
                'recipient_whatsapp' => $normalizedWhatsapp !== '' ? $normalizedWhatsapp : trim($data['recipient_whatsapp']),
                'shipping_address' => trim($data['shipping_address']),
                'shipping_method' => $shippingMethod,
                'shipping_cost' => $shippingCost,
                'subtotal' => $subtotal,
                'total_amount' => $totalAmount,
                'payment_method' => 'QRIS',
                'payment_status' => PaymentStatus::Unpaid,
                'order_status' => OrderStatus::MenungguPembayaran,
                'expires_at' => now()->addMinutes((int) config('store.payment_expiry_minutes', 30)),
            ]);

            foreach ($cartItems as $cartItem) {
                $product = $cartItem->product;

                if ($product !== null) {
                    OrderItem::query()->create([
                        'order_id' => $order->id,
                        'product_id' => $product->id,
                        'price_at_purchase' => $product->price,
                    ]);
                }
            }

            $user->carts()->delete();

            $shouldSaveAddress = (bool) ($data['save_address'] ?? false) || $user->address === null || $user->address === '';
            if ($shouldSaveAddress && $shippingMethod !== ShippingMethod::Pickup) {
                $user->address = trim($data['shipping_address']);
            }
            if (($user->whatsapp === null || $user->whatsapp === '') && $normalizedWhatsapp !== '') {
                $user->whatsapp = $normalizedWhatsapp;
            }
            if ($user->isDirty()) {
                $user->save();
            }

            return $order;
        });
    }
}

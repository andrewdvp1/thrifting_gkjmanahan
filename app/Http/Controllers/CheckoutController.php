<?php

namespace App\Http\Controllers;

use App\Enums\ShippingMethod;
use App\Http\Requests\StoreCheckoutRequest;
use App\Models\Product;
use App\Services\CartService;
use App\Services\CheckoutService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    public function __construct(private readonly CartService $cartService) {}

    public function index(Request $request): Response|RedirectResponse
    {
        $user = $request->user('web');
        $items = $this->cartService->getItems($user);

        if ($items->isEmpty()) {
            Inertia::flash('toast', [
                'type' => 'info',
                'message' => 'Keranjang belanja Anda masih kosong.',
            ]);

            return to_route('cart.index');
        }

        $unavailable = $items->first(fn (Product $product): bool => ! $product->isAvailableForPurchase());
        if ($unavailable !== null) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => "Produk \"{$unavailable->name}\" sudah tidak tersedia. Hapus dari keranjang terlebih dahulu.",
            ]);

            return to_route('cart.index');
        }

        $shippingOptions = array_map(fn (ShippingMethod $method): array => [
            'value' => $method->value,
            'label' => $method->label(),
            'short_label' => $method->shortLabel(),
            'cost' => $method->cost(),
        ], ShippingMethod::cases());

        return Inertia::render('checkout/index', [
            'items' => $items->values(),
            'subtotal' => $items->sum('price'),
            'shippingOptions' => $shippingOptions,
            'prefill' => [
                'recipient_name' => $user !== null ? $user->name : '',
                'recipient_whatsapp' => $user !== null ? ($user->whatsapp ?? '') : '',
                'shipping_address' => $user !== null ? ($user->address ?? '') : '',
            ],
        ]);
    }

    public function store(StoreCheckoutRequest $request, CheckoutService $checkoutService): RedirectResponse
    {
        $user = $request->user('web');
        abort_if($user === null, 403);

        $validated = $request->validated();

        $order = $checkoutService->createOrder($user, [
            'recipient_name' => (string) $validated['recipient_name'],
            'recipient_whatsapp' => (string) $validated['recipient_whatsapp'],
            'shipping_address' => (string) $validated['shipping_address'],
            'shipping_method' => (string) $validated['shipping_method'],
            'save_address' => (bool) ($validated['save_address'] ?? false),
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "Pesanan {$order->order_code} berhasil dibuat. Silakan selesaikan pembayaran QRIS.",
        ]);

        return to_route('orders.show', ['order' => $order->order_code]);
    }
}

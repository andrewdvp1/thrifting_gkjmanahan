<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Services\CartService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CartController extends Controller
{
    public function __construct(private readonly CartService $cartService) {}

    public function index(Request $request): Response
    {
        $items = $this->cartService->getItems($request->user('web'));

        $availableItems = $items->filter(fn (Product $product): bool => $product->isAvailableForPurchase())->values();
        $unavailableItems = $items->reject(fn (Product $product): bool => $product->isAvailableForPurchase())->values();

        return Inertia::render('cart/index', [
            'items' => $items->values(),
            'availableCount' => $availableItems->count(),
            'unavailableCount' => $unavailableItems->count(),
            'subtotal' => $availableItems->sum('price'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
        ]);

        $product = Product::query()->findOrFail((int) $validated['product_id']);
        $result = $this->cartService->addProduct($product, $request->user('web'));

        Inertia::flash('toast', [
            'type' => $result['type'],
            'message' => $result['message'],
        ]);

        return back();
    }

    public function destroy(Request $request, Product $product): RedirectResponse
    {
        $this->cartService->removeProduct($product->id, $request->user('web'));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Produk dihapus dari keranjang.',
        ]);

        return back();
    }
}

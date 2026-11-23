<?php

namespace App\Services;

use App\Enums\ProductStatus;
use App\Models\Cart;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Session;

class CartService
{
    public const SESSION_KEY = 'guest_cart';

    /**
     * @return list<int>
     */
    public function getProductIds(?User $user): array
    {
        if ($user !== null) {
            return array_values(Cart::query()
                ->where('user_id', $user->id)
                ->orderByDesc('created_at')
                ->pluck('product_id')
                ->map(fn (mixed $id): int => (int) $id)
                ->all());
        }

        /** @var array<int|string> $sessionIds */
        $sessionIds = Session::get(self::SESSION_KEY, []);

        return array_values(array_unique(array_map(fn (mixed $id): int => (int) $id, $sessionIds)));
    }

    /**
     * @return Collection<int, Product>
     */
    public function getItems(?User $user): Collection
    {
        $ids = $this->getProductIds($user);

        if ($ids === []) {
            return new Collection;
        }

        $products = Product::query()
            ->with('category')
            ->whereIn('id', $ids)
            ->get()
            ->keyBy('id');

        $ordered = new Collection;

        foreach ($ids as $id) {
            if ($products->has($id)) {
                $ordered->push($products->get($id));
            }
        }

        return $ordered;
    }

    public function count(?User $user): int
    {
        if ($user !== null) {
            return Cart::query()->where('user_id', $user->id)->count();
        }

        return count($this->getProductIds(null));
    }

    /**
     * @return array{type: 'success'|'info'|'error', message: string}
     */
    public function addProduct(Product $product, ?User $user): array
    {
        if (! $product->isAvailableForPurchase()) {
            return [
                'type' => 'error',
                'message' => $product->status === ProductStatus::Reserved
                    ? 'Produk ini sedang dalam proses transaksi oleh pembeli lain.'
                    : 'Maaf, produk ini sudah Sold Out.',
            ];
        }

        if ($user !== null) {
            $exists = Cart::query()
                ->where('user_id', $user->id)
                ->where('product_id', $product->id)
                ->exists();

            if ($exists) {
                return [
                    'type' => 'info',
                    'message' => 'Produk sudah ada di keranjang Anda (stok unik 1 pcs).',
                ];
            }

            Cart::query()->create([
                'user_id' => $user->id,
                'product_id' => $product->id,
                'created_at' => now(),
            ]);

            return [
                'type' => 'success',
                'message' => 'Produk berhasil ditambahkan ke keranjang.',
            ];
        }

        $ids = $this->getProductIds(null);

        if (in_array($product->id, $ids, true)) {
            return [
                'type' => 'info',
                'message' => 'Produk sudah ada di keranjang Anda (stok unik 1 pcs).',
            ];
        }

        array_unshift($ids, $product->id);
        Session::put(self::SESSION_KEY, $ids);

        return [
            'type' => 'success',
            'message' => 'Produk berhasil ditambahkan ke keranjang.',
        ];
    }

    public function removeProduct(int $productId, ?User $user): void
    {
        if ($user !== null) {
            Cart::query()
                ->where('user_id', $user->id)
                ->where('product_id', $productId)
                ->delete();

            return;
        }

        $ids = array_values(array_filter(
            $this->getProductIds(null),
            fn (int $id): bool => $id !== $productId,
        ));

        Session::put(self::SESSION_KEY, $ids);
    }

    public function mergeSessionCartToUser(User $user): void
    {
        $sessionIds = $this->getProductIds(null);

        if ($sessionIds === []) {
            return;
        }

        $availableIds = Product::query()
            ->available()
            ->whereIn('id', $sessionIds)
            ->pluck('id')
            ->map(fn (mixed $id): int => (int) $id)
            ->all();

        $existingIds = Cart::query()
            ->where('user_id', $user->id)
            ->whereIn('product_id', $availableIds)
            ->pluck('product_id')
            ->map(fn (mixed $id): int => (int) $id)
            ->all();

        foreach ($availableIds as $productId) {
            if (! in_array($productId, $existingIds, true)) {
                Cart::query()->create([
                    'user_id' => $user->id,
                    'product_id' => $productId,
                    'created_at' => now(),
                ]);
            }
        }

        Session::forget(self::SESSION_KEY);
    }
}

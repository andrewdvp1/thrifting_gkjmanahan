<?php

namespace App\Http\Controllers;

use App\Enums\ProductStatus;
use App\Models\Category;
use App\Models\Product;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(): Response
    {
        $newDrops = Product::query()
            ->with('category')
            ->latest('created_at')
            ->take(4)
            ->get();

        $categories = Category::query()
            ->withCount([
                'products as available_products_count' => fn ($query) => $query
                    ->where('status', ProductStatus::Available->value)
                    ->where('stock', '>', 0),
            ])
            ->orderBy('id')
            ->get();

        return Inertia::render('home', [
            'newDrops' => $newDrops,
            'categories' => $categories,
        ]);
    }
}

<?php

namespace App\Http\Controllers;

use App\Enums\ProductStatus;
use App\Models\Product;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function show(Product $product): Response
    {
        $product->load('category');

        $relatedProducts = Product::query()
            ->with('category')
            ->where('category_id', $product->category_id)
            ->where('id', '!=', $product->id)
            ->where('status', ProductStatus::Available->value)
            ->where('stock', '>', 0)
            ->latest('created_at')
            ->take(4)
            ->get();

        return Inertia::render('products/show', [
            'product' => [
                ...$product->toArray(),
                'condition_label' => $product->condition_grade->label(),
                'status_label' => $product->status->label(),
            ],
            'relatedProducts' => $relatedProducts,
        ]);
    }
}

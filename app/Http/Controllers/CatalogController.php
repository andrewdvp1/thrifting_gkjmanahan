<?php

namespace App\Http\Controllers;

use App\Enums\ConditionGrade;
use App\Enums\ProductStatus;
use App\Enums\SizeLabel;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CatalogController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $categorySlug = trim((string) $request->query('kategori', ''));
        $search = trim((string) $request->query('q', ''));
        $sizeInput = $request->query('ukuran', '');
        $conditionInput = $request->query('kondisi', '');
        $sort = (string) $request->query('urutkan', 'terbaru');
        $hideSold = filter_var($request->query('sembunyikan_terjual', false), FILTER_VALIDATE_BOOLEAN);

        $selectedSizes = $this->parseListParam($sizeInput);
        $selectedConditions = $this->parseListParam($conditionInput);

        $query = Product::query()->with('category');

        if ($categorySlug !== '' && $categorySlug !== 'semua') {
            $query->whereHas('category', fn ($q) => $q->where('slug', $categorySlug));
        }

        if ($search !== '') {
            $like = '%'.str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $search).'%';
            $query->where(function ($q) use ($like): void {
                $q->where('name', 'like', $like)
                    ->orWhere('brand', 'like', $like)
                    ->orWhere('sku', 'like', $like)
                    ->orWhere('size_label', 'like', $like)
                    ->orWhere('material', 'like', $like);
            });
        }

        if ($selectedSizes !== []) {
            $query->whereIn('size_label', $selectedSizes);
        }

        if ($selectedConditions !== []) {
            $query->whereIn('condition_grade', $selectedConditions);
        }

        if ($hideSold) {
            $query->where('status', ProductStatus::Available->value)->where('stock', '>', 0);
        }

        match ($sort) {
            'harga_terendah' => $query->orderBy('price')->orderByDesc('created_at'),
            'harga_tertinggi' => $query->orderByDesc('price')->orderByDesc('created_at'),
            default => $query->orderByDesc('created_at'),
        };

        $products = $query->get();

        $categories = Category::query()
            ->orderBy('id')
            ->get(['id', 'name', 'slug']);

        return Inertia::render('catalog/index', [
            'products' => $products,
            'categories' => $categories,
            'filters' => [
                'kategori' => $categorySlug,
                'q' => $search,
                'ukuran' => $selectedSizes,
                'kondisi' => $selectedConditions,
                'urutkan' => in_array($sort, ['terbaru', 'harga_terendah', 'harga_tertinggi'], true) ? $sort : 'terbaru',
                'sembunyikan_terjual' => $hideSold,
            ],
            'sizeOptions' => array_map(fn (SizeLabel $size): string => $size->value, SizeLabel::cases()),
            'conditionOptions' => array_map(fn (ConditionGrade $grade): array => [
                'value' => $grade->value,
                'label' => $grade->label(),
            ], ConditionGrade::cases()),
        ]);
    }

    /**
     * @return list<string>
     */
    private function parseListParam(mixed $input): array
    {
        if (is_array($input)) {
            return array_values(array_filter(array_map('strval', $input), fn (string $v): bool => trim($v) !== ''));
        }

        if (is_string($input) && trim($input) !== '') {
            return array_values(array_filter(array_map('trim', explode(',', $input)), fn (string $v): bool => $v !== ''));
        }

        return [];
    }
}

<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ConditionGrade;
use App\Enums\ProductStatus;
use App\Enums\SizeLabel;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreProductRequest;
use App\Http\Requests\Admin\UpdateProductRequest;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('q', ''));
        $categoryId = trim((string) $request->query('kategori', ''));
        $status = trim((string) $request->query('status', ''));

        $query = Product::query()->with('category')->latest('created_at');

        if ($search !== '') {
            $like = '%'.str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $search).'%';
            $query->where(function ($q) use ($like): void {
                $q->where('name', 'like', $like)
                    ->orWhere('brand', 'like', $like)
                    ->orWhere('sku', 'like', $like);
            });
        }

        if ($categoryId !== '') {
            $query->where('category_id', (int) $categoryId);
        }

        if ($status !== '' && in_array($status, array_column(ProductStatus::cases(), 'value'), true)) {
            $query->where('status', $status);
        }

        return Inertia::render('admin/products/index', [
            'products' => $query->get(),
            'categories' => Category::query()->orderBy('id')->get(['id', 'name', 'slug']),
            'filters' => [
                'q' => $search,
                'kategori' => $categoryId,
                'status' => $status,
            ],
        ]);
    }

    public function create(): Response
    {
        $nextNumber = Product::query()->count() + 1;

        return Inertia::render('admin/products/form', [
            'product' => null,
            'categories' => Category::query()->orderBy('id')->get(['id', 'name', 'slug']),
            'sizeOptions' => array_map(fn (SizeLabel $size): string => $size->value, SizeLabel::cases()),
            'conditionOptions' => array_map(fn (ConditionGrade $grade): array => [
                'value' => $grade->value,
                'label' => $grade->label(),
            ], ConditionGrade::cases()),
            'suggestedSku' => 'USDA-THR-'.str_pad((string) $nextNumber, 3, '0', STR_PAD_LEFT),
        ]);
    }

    public function store(StoreProductRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $stock = (int) $data['stock'];

        $imageFront = $this->storeImage($request->file('image_front'));
        $imageBack = $this->storeImage($request->file('image_back'));
        $imageTag = $this->storeImage($request->file('image_tag'));

        $baseSlug = Str::slug($data['name'].'-'.$data['sku']);
        $slug = $this->uniqueSlug($baseSlug);

        Product::query()->create([
            'category_id' => $data['category_id'],
            'sku' => $data['sku'],
            'brand' => $data['brand'],
            'name' => $data['name'],
            'slug' => $slug,
            'price' => $data['price'],
            'stock' => $stock,
            'size_label' => $data['size_label'],
            'length_cm' => $data['length_cm'],
            'width_cm' => $data['width_cm'],
            'condition_grade' => $data['condition_grade'],
            'material' => $data['material'],
            'thickness' => $data['thickness'],
            'actual_color' => $data['actual_color'],
            'sellers_note' => $data['sellers_note'],
            'image_front' => $imageFront,
            'image_back' => $imageBack,
            'image_tag' => $imageTag,
            'status' => $stock === 0 ? ProductStatus::Sold : ProductStatus::Available,
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Produk baru berhasil ditambahkan ke katalog.',
        ]);

        return to_route('admin.products.index');
    }

    public function edit(Product $product): Response
    {
        $product->load('category');

        return Inertia::render('admin/products/form', [
            'product' => $product,
            'categories' => Category::query()->orderBy('id')->get(['id', 'name', 'slug']),
            'sizeOptions' => array_map(fn (SizeLabel $size): string => $size->value, SizeLabel::cases()),
            'conditionOptions' => array_map(fn (ConditionGrade $grade): array => [
                'value' => $grade->value,
                'label' => $grade->label(),
            ], ConditionGrade::cases()),
            'suggestedSku' => $product->sku,
        ]);
    }

    public function update(UpdateProductRequest $request, Product $product): RedirectResponse
    {
        $data = $request->validated();
        $stock = (int) $data['stock'];

        $imageFront = $product->image_front;
        if ($request->hasFile('image_front')) {
            $this->deleteStoredImage($product->image_front);
            $imageFront = $this->storeImage($request->file('image_front')) ?? $product->image_front;
        }

        $imageBack = $product->image_back;
        if ($request->hasFile('image_back')) {
            $this->deleteStoredImage($product->image_back);
            $imageBack = $this->storeImage($request->file('image_back'));
        }

        $imageTag = $product->image_tag;
        if ($request->hasFile('image_tag')) {
            $this->deleteStoredImage($product->image_tag);
            $imageTag = $this->storeImage($request->file('image_tag'));
        }

        $status = match (true) {
            $stock === 0 => ProductStatus::Sold,
            $product->status === ProductStatus::Reserved => ProductStatus::Reserved,
            default => ProductStatus::Available,
        };

        $slug = $product->slug;
        if ($product->name !== $data['name'] || $product->sku !== $data['sku']) {
            $slug = $this->uniqueSlug(Str::slug($data['name'].'-'.$data['sku']), $product->id);
        }

        $product->update([
            'category_id' => $data['category_id'],
            'sku' => $data['sku'],
            'brand' => $data['brand'],
            'name' => $data['name'],
            'slug' => $slug,
            'price' => $data['price'],
            'stock' => $stock,
            'size_label' => $data['size_label'],
            'length_cm' => $data['length_cm'],
            'width_cm' => $data['width_cm'],
            'condition_grade' => $data['condition_grade'],
            'material' => $data['material'],
            'thickness' => $data['thickness'],
            'actual_color' => $data['actual_color'],
            'sellers_note' => $data['sellers_note'],
            'image_front' => $imageFront,
            'image_back' => $imageBack,
            'image_tag' => $imageTag,
            'status' => $status,
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Data produk berhasil diperbarui.',
        ]);

        return to_route('admin.products.index');
    }

    public function destroy(Product $product): RedirectResponse
    {
        if ($product->orderItems()->exists()) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => 'Produk tidak dapat dihapus karena sudah terhubung dengan riwayat pesanan.',
            ]);

            return back();
        }

        $this->deleteStoredImage($product->image_front);
        $this->deleteStoredImage($product->image_back);
        $this->deleteStoredImage($product->image_tag);

        $product->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Produk berhasil dihapus dari inventaris.',
        ]);

        return back();
    }

    private function storeImage(?UploadedFile $file): ?string
    {
        if ($file === null) {
            return null;
        }

        $stored = $file->store('products', 'public');

        return is_string($stored) ? $stored : null;
    }

    private function deleteStoredImage(?string $path): void
    {
        if ($path === null || $path === '' || str_starts_with($path, '/') || str_starts_with($path, 'http')) {
            return;
        }

        if (Storage::disk('public')->exists($path)) {
            Storage::disk('public')->delete($path);
        }
    }

    private function uniqueSlug(string $baseSlug, ?int $ignoreId = null): string
    {
        $slug = $baseSlug !== '' ? $baseSlug : 'produk-thrift';
        $counter = 1;

        while (Product::query()
            ->where('slug', $slug)
            ->when($ignoreId !== null, fn ($q) => $q->where('id', '!=', $ignoreId))
            ->exists()) {
            $slug = $baseSlug.'-'.$counter;
            $counter++;
        }

        return $slug;
    }
}

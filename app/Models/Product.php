<?php

namespace App\Models;

use App\Enums\ConditionGrade;
use App\Enums\ProductStatus;
use App\Enums\SizeLabel;
use Database\Factories\ProductFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;

/**
 * @property int $id
 * @property int $category_id
 * @property string $sku
 * @property string $brand
 * @property string $name
 * @property string $slug
 * @property int $price
 * @property int $stock
 * @property SizeLabel $size_label
 * @property int $length_cm
 * @property int $width_cm
 * @property ConditionGrade $condition_grade
 * @property string $material
 * @property string $thickness
 * @property string $actual_color
 * @property string $sellers_note
 * @property string $image_front
 * @property string|null $image_back
 * @property string|null $image_tag
 * @property ProductStatus $status
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read string $image_front_url
 * @property-read string|null $image_back_url
 * @property-read string|null $image_tag_url
 */
#[Fillable([
    'category_id',
    'sku',
    'brand',
    'name',
    'slug',
    'price',
    'stock',
    'size_label',
    'length_cm',
    'width_cm',
    'condition_grade',
    'material',
    'thickness',
    'actual_color',
    'sellers_note',
    'image_front',
    'image_back',
    'image_tag',
    'status',
])]
class Product extends Model
{
    /** @use HasFactory<ProductFactory> */
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $appends = [
        'image_front_url',
        'image_back_url',
        'image_tag_url',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'price' => 'integer',
            'stock' => 'integer',
            'length_cm' => 'integer',
            'width_cm' => 'integer',
            'size_label' => SizeLabel::class,
            'condition_grade' => ConditionGrade::class,
            'status' => ProductStatus::class,
        ];
    }

    /**
     * @return BelongsTo<Category, $this>
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /**
     * @return HasMany<Cart, $this>
     */
    public function carts(): HasMany
    {
        return $this->hasMany(Cart::class);
    }

    /**
     * @return HasMany<OrderItem, $this>
     */
    public function orderItems(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function isAvailableForPurchase(): bool
    {
        return $this->status === ProductStatus::Available && $this->stock > 0;
    }

    public function getImageFrontUrlAttribute(): string
    {
        return $this->resolveImageUrl($this->image_front) ?? '/images/products/placeholder.svg';
    }

    public function getImageBackUrlAttribute(): ?string
    {
        return $this->resolveImageUrl($this->image_back);
    }

    public function getImageTagUrlAttribute(): ?string
    {
        return $this->resolveImageUrl($this->image_tag);
    }

    private function resolveImageUrl(?string $path): ?string
    {
        if ($path === null || $path === '') {
            return null;
        }

        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://') || str_starts_with($path, '/')) {
            return $path;
        }

        return Storage::disk('public')->url($path);
    }

    /**
     * Scope to products currently available for checkout.
     *
     * @param  Builder<Product>  $query
     * @return Builder<Product>
     */
    #[Scope]
    protected function available(Builder $query): Builder
    {
        return $query->where('status', ProductStatus::Available->value)->where('stock', '>', 0);
    }
}

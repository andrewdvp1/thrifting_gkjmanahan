<?php

namespace Database\Factories;

use App\Enums\ConditionGrade;
use App\Enums\ProductStatus;
use App\Enums\SizeLabel;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = ucfirst(fake()->word()).' Vintage '.ucfirst(fake()->word());
        $sku = 'USDA-'.strtoupper(fake()->unique()->bothify('???-###'));

        return [
            'category_id' => Category::factory(),
            'sku' => $sku,
            'brand' => fake()->randomElement(['Carhartt', 'Champion', 'Ralph Lauren', 'Dickies', 'Levi\'s', 'Russell Athletic']),
            'name' => $name,
            'slug' => Str::slug($name.'-'.$sku),
            'price' => fake()->numberBetween(120, 450) * 1000,
            'stock' => 1,
            'size_label' => fake()->randomElement(SizeLabel::cases()),
            'length_cm' => fake()->numberBetween(64, 78),
            'width_cm' => fake()->numberBetween(50, 64),
            'condition_grade' => fake()->randomElement(ConditionGrade::cases()),
            'material' => '100% Cotton Vintage',
            'thickness' => fake()->randomElement(['Tebal / Heavyweight', 'Sedang / Midweight', 'Tipis / Lightweight']),
            'actual_color' => fake()->randomElement(['Washed Black', 'Olive Drab', 'Navy Fade', 'Heather Gray']),
            'sellers_note' => 'Sudah dicuci antibakteri & di-steam siap pakai. Kondisi sesuai deskripsi dan foto asli.',
            'image_front' => '/images/products/jacket-front.svg',
            'image_back' => '/images/products/jacket-back.svg',
            'image_tag' => '/images/products/jacket-tag.svg',
            'status' => ProductStatus::Available,
        ];
    }

    public function sold(): static
    {
        return $this->state(fn (array $attributes): array => [
            'stock' => 0,
            'status' => ProductStatus::Sold,
        ]);
    }

    public function reserved(): static
    {
        return $this->state(fn (array $attributes): array => [
            'stock' => 1,
            'status' => ProductStatus::Reserved,
        ]);
    }
}

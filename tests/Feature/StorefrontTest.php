<?php

use App\Enums\ConditionGrade;
use App\Enums\SizeLabel;
use App\Models\Category;
use App\Models\Product;
use Inertia\Testing\AssertableInertia as Assert;

test('landing page renders 4 newest drops and categories', function () {
    $category = Category::factory()->create(['name' => 'Jaket & Workwear', 'slug' => 'jaket-workwear']);
    Product::factory()->count(6)->create(['category_id' => $category->id]);

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('home')
            ->has('newDrops', 4)
            ->has('categories', 1)
        );
});

test('catalog filters by category, search, size, condition, sort, and hide sold out', function () {
    $jacketCategory = Category::factory()->create(['name' => 'Jaket & Workwear', 'slug' => 'jaket-workwear']);
    $teeCategory = Category::factory()->create(['name' => 'T-Shirt', 'slug' => 't-shirt']);

    $matching = Product::factory()->create([
        'category_id' => $jacketCategory->id,
        'brand' => 'Carhartt',
        'name' => 'Detroit Duck Jacket',
        'price' => 450000,
        'size_label' => SizeLabel::L,
        'condition_grade' => ConditionGrade::LikeNew,
    ]);

    Product::factory()->create([
        'category_id' => $teeCategory->id,
        'brand' => 'Nike',
        'name' => 'Vintage Tee',
        'price' => 150000,
        'size_label' => SizeLabel::M,
        'condition_grade' => ConditionGrade::VeryGood,
    ]);

    Product::factory()->sold()->create([
        'category_id' => $jacketCategory->id,
        'brand' => 'Dickies',
        'name' => 'Sold Work Coat',
        'price' => 300000,
        'size_label' => SizeLabel::L,
        'condition_grade' => ConditionGrade::LikeNew,
    ]);

    $this->get(route('catalog.index', [
        'kategori' => 'jaket-workwear',
        'q' => 'Carhartt',
        'ukuran' => ['L'],
        'kondisi' => ['9.5/10'],
        'sembunyikan_terjual' => '1',
        'urutkan' => 'harga_terendah',
    ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('catalog/index')
            ->has('products', 1)
            ->where('products.0.id', $matching->id)
        );

    // Without hide sold out, sold item in same category appears
    $this->get(route('catalog.index', ['kategori' => 'jaket-workwear']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('products', 2));
});

test('product detail page displays full specification and related products', function () {
    $category = Category::factory()->create();
    $product = Product::factory()->create([
        'category_id' => $category->id,
        'length_cm' => 72,
        'width_cm' => 61,
    ]);
    Product::factory()->count(2)->create(['category_id' => $category->id]);

    $this->get(route('products.show', $product->slug))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('products/show')
            ->where('product.sku', $product->sku)
            ->where('product.length_cm', 72)
            ->where('product.width_cm', 61)
            ->has('relatedProducts', 2)
        );
});

<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name' => 'Crewneck & Hoodie', 'slug' => 'crewneck-hoodie'],
            ['name' => 'T-Shirt / Kaos Vintage', 'slug' => 't-shirt-kaos-vintage'],
            ['name' => 'Jaket & Workwear', 'slug' => 'jaket-workwear'],
            ['name' => 'Kemeja & Flannel', 'slug' => 'kemeja-flannel'],
            ['name' => 'Celana / Denim', 'slug' => 'celana-denim'],
        ];

        foreach ($categories as $category) {
            Category::query()->updateOrCreate(
                ['slug' => $category['slug']],
                ['name' => $category['name']],
            );
        }
    }
}

<?php

namespace Database\Seeders;

use App\Models\Admin;
use Illuminate\Database\Seeder;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        Admin::query()->updateOrCreate(
            ['username' => 'admin'],
            [
                'name' => 'Admin USDA Manahan',
                'email' => 'admin@usdamanahan.id',
                'password' => 'admin12345',
            ],
        );
    }
}

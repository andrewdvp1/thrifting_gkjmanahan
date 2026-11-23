<?php

namespace Database\Seeders;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Enums\ShippingMethod;
use App\Models\Admin;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            AdminSeeder::class,
            CategorySeeder::class,
            ProductSeeder::class,
        ]);

        $customer = User::query()->updateOrCreate(
            ['email' => 'budi@usdamanahan.id'],
            [
                'name' => 'Budi Santoso',
                'whatsapp' => '081234567890',
                'address' => 'Jl. Menteri Supeno No. 18, Manahan, Banjarsari, Surakarta',
                'email_verified_at' => now(),
                'password' => 'password',
            ],
        );

        User::query()->updateOrCreate(
            ['email' => 'test@example.com'],
            [
                'name' => 'Test User',
                'whatsapp' => '089876543210',
                'address' => 'Jl. Slamet Riyadi No. 120, Surakarta',
                'email_verified_at' => now(),
                'password' => 'password',
            ],
        );

        $admin = Admin::query()->where('username', 'admin')->first();
        $soldProducts = Product::query()
            ->whereIn('sku', ['USDA-CRW-001', 'USDA-TEE-001'])
            ->get();

        if ($admin !== null && $soldProducts->count() === 2 && Order::query()->where('order_code', 'USDA-261120-01')->doesntExist()) {
            $subtotal = $soldProducts->sum('price');
            $shippingCost = ShippingMethod::Regular->cost();

            $order = Order::query()->create([
                'order_code' => 'USDA-261120-01',
                'user_id' => $customer->id,
                'recipient_name' => $customer->name,
                'recipient_whatsapp' => $customer->whatsapp ?? '081234567890',
                'shipping_address' => $customer->address ?? 'Manahan, Surakarta',
                'shipping_method' => ShippingMethod::Regular,
                'shipping_cost' => $shippingCost,
                'subtotal' => $subtotal,
                'total_amount' => $subtotal + $shippingCost,
                'payment_method' => 'QRIS',
                'payment_proof' => null,
                'payment_status' => PaymentStatus::Approved,
                'order_status' => OrderStatus::Selesai,
                'tracking_number' => 'JNE-SOC-994810221',
                'approved_by' => $admin->id,
                'approved_at' => now()->subDays(2),
                'expires_at' => now()->subDays(2),
            ]);

            foreach ($soldProducts as $product) {
                OrderItem::query()->create([
                    'order_id' => $order->id,
                    'product_id' => $product->id,
                    'price_at_purchase' => $product->price,
                ]);
            }
        }
    }
}

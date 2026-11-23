<?php

namespace Database\Factories;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Enums\ShippingMethod;
use App\Models\Order;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Order>
 */
class OrderFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $subtotal = 185000;
        $shippingMethod = ShippingMethod::Regular;
        $shippingCost = $shippingMethod->cost();

        return [
            'order_code' => 'USDA-'.now()->format('ymd').'-'.str_pad((string) fake()->unique()->numberBetween(1, 99), 2, '0', STR_PAD_LEFT),
            'user_id' => User::factory(),
            'recipient_name' => fake()->name(),
            'recipient_whatsapp' => '08'.fake()->numerify('##########'),
            'shipping_address' => fake()->address(),
            'shipping_method' => $shippingMethod,
            'shipping_cost' => $shippingCost,
            'subtotal' => $subtotal,
            'total_amount' => $subtotal + $shippingCost,
            'payment_method' => 'QRIS',
            'payment_proof' => null,
            'payment_status' => PaymentStatus::Unpaid,
            'order_status' => OrderStatus::MenungguPembayaran,
            'tracking_number' => null,
            'approved_by' => null,
            'approved_at' => null,
            'expires_at' => now()->addMinutes(30),
        ];
    }
}

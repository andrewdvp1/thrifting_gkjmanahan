<?php

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Enums\ProductStatus;
use App\Models\Cart;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

test('guests can add unique items to session cart without duplicates and cannot add sold out items', function () {
    $available = Product::factory()->create();
    $sold = Product::factory()->sold()->create();

    $this->post(route('cart.store'), ['product_id' => $available->id])->assertRedirect();
    $this->post(route('cart.store'), ['product_id' => $available->id])->assertRedirect();
    $this->post(route('cart.store'), ['product_id' => $sold->id])->assertRedirect();

    expect(session('guest_cart'))->toBe([$available->id]);

    $this->delete(route('cart.destroy', $available->id))->assertRedirect();
    expect(session('guest_cart'))->toBe([]);
});

test('guest attempting checkout is redirected to login and session cart carries over after login', function () {
    $product = Product::factory()->create();
    $user = User::factory()->create(['password' => 'password123']);

    $this->post(route('cart.store'), ['product_id' => $product->id]);

    $this->get(route('checkout.index'))
        ->assertRedirect(route('login'));

    $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'password123',
    ])->assertRedirect(route('checkout.index', absolute: false));

    expect(Cart::query()->where('user_id', $user->id)->where('product_id', $product->id)->exists())->toBeTrue();
});

test('checkout creates qris order, reserves single-stock product, and blocks concurrent buyer', function () {
    $product = Product::factory()->create(['price' => 250000]);

    $buyerA = User::factory()->create();
    $buyerB = User::factory()->create();

    Cart::query()->create(['user_id' => $buyerA->id, 'product_id' => $product->id]);
    Cart::query()->create(['user_id' => $buyerB->id, 'product_id' => $product->id]);

    // Buyer A checks out first
    $responseA = $this->actingAs($buyerA)->post(route('checkout.store'), [
        'recipient_name' => 'Buyer A',
        'recipient_whatsapp' => '081200000001',
        'shipping_method' => 'regular',
        'shipping_address' => 'Manahan, Surakarta',
    ]);

    $order = Order::query()->where('user_id', $buyerA->id)->first();
    expect($order)->not->toBeNull();
    $responseA->assertRedirect(route('orders.show', $order?->order_code));

    expect($order?->payment_method)->toBe('QRIS');
    expect($order?->payment_status)->toBe(PaymentStatus::Unpaid);
    expect($order?->order_status)->toBe(OrderStatus::MenungguPembayaran);
    expect($order?->subtotal)->toBe(250000);
    expect($order?->shipping_cost)->toBe(15000);
    expect($order?->total_amount)->toBe(265000);
    expect($product->refresh()->status)->toBe(ProductStatus::Reserved);
    expect(Cart::query()->where('user_id', $buyerA->id)->count())->toBe(0);

    // Buyer B attempts to checkout the same reserved product
    $this->actingAs($buyerB)
        ->from(route('checkout.index'))
        ->post(route('checkout.store'), [
            'recipient_name' => 'Buyer B',
            'recipient_whatsapp' => '081200000002',
            'shipping_method' => 'pickup',
            'shipping_address' => '',
        ])
        ->assertSessionHasErrors('cart');

    expect(Order::query()->where('user_id', $buyerB->id)->count())->toBe(0);
});

test('customer can upload payment proof privately and other customers cannot access it', function () {
    Storage::fake('local');

    $owner = User::factory()->create();
    $otherUser = User::factory()->create();
    $order = Order::factory()->create(['user_id' => $owner->id]);

    $proof = UploadedFile::fake()->image('qris-receipt.png', 600, 800);

    $this->actingAs($owner)
        ->post(route('orders.upload-proof', $order->order_code), [
            'payment_proof' => $proof,
        ])
        ->assertSessionHasNoErrors();

    $order->refresh();
    expect($order->payment_proof)->not->toBeNull();
    Storage::disk('local')->assertExists((string) $order->payment_proof);

    // Proof stays unapproved until admin explicitly approves
    expect($order->payment_status)->toBe(PaymentStatus::Unpaid);
    expect($order->order_status)->toBe(OrderStatus::MenungguPembayaran);

    $this->actingAs($owner)
        ->get(route('orders.proof', $order->order_code))
        ->assertOk();

    $this->actingAs($otherUser)
        ->get(route('orders.proof', $order->order_code))
        ->assertForbidden();
});

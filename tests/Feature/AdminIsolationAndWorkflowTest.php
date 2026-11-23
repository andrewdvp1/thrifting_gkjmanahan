<?php

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Enums\ProductStatus;
use App\Models\Admin;
use App\Models\Cart;
use App\Models\Category;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

test('admin login route is isolated and regular customers cannot access admin panel routes', function () {
    $customer = User::factory()->create();

    // Public pages do not expose /admin links
    $homeHtml = $this->get(route('home'))->assertOk()->getContent();
    expect($homeHtml)->not->toContain('/admin');

    // Unauthenticated guest visiting protected admin routes redirects to /admin
    $this->get(route('admin.dashboard'))->assertRedirect(route('admin.login'));
    $this->get(route('admin.products.index'))->assertRedirect(route('admin.login'));
    $this->get(route('admin.orders.index'))->assertRedirect(route('admin.login'));

    // Authenticated regular customer gets 403 Forbidden on admin routes
    $this->actingAs($customer, 'web')->get(route('admin.dashboard'))->assertForbidden();
    $this->actingAs($customer, 'web')->get(route('admin.products.index'))->assertForbidden();
    $this->actingAs($customer, 'web')->get(route('admin.orders.index'))->assertForbidden();
    $this->actingAs($customer, 'web')->get(route('admin.transactions.index'))->assertForbidden();
    $this->actingAs($customer, 'web')->get(route('admin.settings.edit'))->assertForbidden();
});

test('admin can log in via username or email, cannot use customer credentials, and can change password', function () {
    $admin = Admin::factory()->create([
        'username' => 'superadmin',
        'email' => 'admin@usdamanahan.id',
        'password' => 'adminsecret1',
    ]);
    $customer = User::factory()->create(['password' => 'customerpass']);

    // Customer credentials fail on admin login
    $this->post(route('admin.login.store'), [
        'login' => $customer->email,
        'password' => 'customerpass',
    ])->assertSessionHasErrors('login');

    // Admin login via username succeeds
    $this->post(route('admin.login.store'), [
        'login' => 'superadmin',
        'password' => 'adminsecret1',
    ])->assertRedirect(route('admin.dashboard'));

    $this->assertAuthenticatedAs($admin, 'admin');

    // Update admin password validating old password
    $this->actingAs($admin, 'admin')
        ->put(route('admin.settings.password.update'), [
            'current_password' => 'wrong',
            'password' => 'newadminsecret2',
            'password_confirmation' => 'newadminsecret2',
        ])
        ->assertSessionHasErrors('current_password');

    $this->actingAs($admin, 'admin')
        ->put(route('admin.settings.password.update'), [
            'current_password' => 'adminsecret1',
            'password' => 'newadminsecret2',
            'password_confirmation' => 'newadminsecret2',
        ])
        ->assertSessionHasNoErrors();

    expect(Hash::check('newadminsecret2', $admin->refresh()->password))->toBeTrue();
});

test('admin can create, update, and delete products with images while protecting ordered products', function () {
    Storage::fake('public');

    $admin = Admin::factory()->create();
    $category = Category::factory()->create();

    $response = $this->actingAs($admin, 'admin')->post(route('admin.products.store'), [
        'category_id' => $category->id,
        'sku' => 'USDA-JKT-999',
        'brand' => 'Carhartt',
        'name' => 'Carhartt Active Jacket Black',
        'price' => 450000,
        'stock' => 1,
        'size_label' => 'L',
        'length_cm' => 70,
        'width_cm' => 62,
        'condition_grade' => '9.5/10',
        'material' => '100% Cotton Duck',
        'thickness' => 'Tebal',
        'actual_color' => 'Washed Black',
        'sellers_note' => 'Kondisi sangat terawat dan sudah di-steam.',
        'image_front' => UploadedFile::fake()->image('front.jpg', 800, 1000),
        'image_back' => UploadedFile::fake()->image('back.jpg', 800, 1000),
    ]);

    $response->assertRedirect(route('admin.products.index'));

    $product = Product::query()->where('sku', 'USDA-JKT-999')->first();
    expect($product)->not->toBeNull();
    Storage::disk('public')->assertExists((string) $product?->image_front);

    // Update product
    $this->actingAs($admin, 'admin')->put(route('admin.products.update', $product?->id), [
        'category_id' => $category->id,
        'sku' => 'USDA-JKT-999',
        'brand' => 'Carhartt',
        'name' => 'Carhartt Active Jacket Faded',
        'price' => 475000,
        'stock' => 1,
        'size_label' => 'L',
        'length_cm' => 70,
        'width_cm' => 62,
        'condition_grade' => '9.5/10',
        'material' => '100% Cotton Duck',
        'thickness' => 'Tebal',
        'actual_color' => 'Washed Black',
        'sellers_note' => 'Updated note.',
    ])->assertRedirect(route('admin.products.index'));

    expect($product?->refresh()->price)->toBe(475000);

    // Delete unused product succeeds
    $this->actingAs($admin, 'admin')
        ->delete(route('admin.products.destroy', $product?->id))
        ->assertRedirect();

    expect(Product::query()->find($product?->id))->toBeNull();

    // Ordered product cannot be deleted
    $orderedProduct = Product::factory()->sold()->create(['category_id' => $category->id]);
    $order = Order::factory()->create();
    OrderItem::factory()->create([
        'order_id' => $order->id,
        'product_id' => $orderedProduct->id,
        'price_at_purchase' => $orderedProduct->price,
    ]);

    $this->actingAs($admin, 'admin')
        ->delete(route('admin.products.destroy', $orderedProduct->id))
        ->assertRedirect();

    expect(Product::query()->find($orderedProduct->id))->not->toBeNull();
});

test('admin approval marks products sold out, shipping updates tracking, and rejection restores stock', function () {
    $admin = Admin::factory()->create();
    $customer = User::factory()->create();
    $otherCustomer = User::factory()->create();

    $productToApprove = Product::factory()->reserved()->create(['price' => 200000]);
    Cart::query()->create(['user_id' => $otherCustomer->id, 'product_id' => $productToApprove->id]);

    $orderToApprove = Order::factory()->create([
        'user_id' => $customer->id,
        'order_code' => 'USDA-261123-01',
        'subtotal' => 200000,
        'shipping_cost' => 15000,
        'total_amount' => 215000,
    ]);
    OrderItem::factory()->create([
        'order_id' => $orderToApprove->id,
        'product_id' => $productToApprove->id,
        'price_at_purchase' => 200000,
    ]);

    // 1. Approve payment
    $this->actingAs($admin, 'admin')
        ->post(route('admin.orders.approve', $orderToApprove->id))
        ->assertRedirect();

    $orderToApprove->refresh();
    $productToApprove->refresh();

    expect($orderToApprove->payment_status)->toBe(PaymentStatus::Approved);
    expect($orderToApprove->order_status)->toBe(OrderStatus::SedangDikemas);
    expect($orderToApprove->approved_by)->toBe($admin->id);
    expect($productToApprove->stock)->toBe(0);
    expect($productToApprove->status)->toBe(ProductStatus::Sold);
    expect(Cart::query()->where('product_id', $productToApprove->id)->count())->toBe(0);

    // 2. Ship order with tracking number -> Complete order
    $this->actingAs($admin, 'admin')
        ->post(route('admin.orders.ship', $orderToApprove->id), ['tracking_number' => 'JNE-SOLO-778899'])
        ->assertRedirect();

    expect($orderToApprove->refresh()->order_status)->toBe(OrderStatus::DalamPengiriman);
    expect($orderToApprove->tracking_number)->toBe('JNE-SOLO-778899');

    $this->actingAs($admin, 'admin')
        ->post(route('admin.orders.complete', $orderToApprove->id))
        ->assertRedirect();

    expect($orderToApprove->refresh()->order_status)->toBe(OrderStatus::Selesai);

    // 3. Reject another pending order restores product stock back to 1 / available
    $productToReject = Product::factory()->reserved()->create();
    $orderToReject = Order::factory()->create([
        'user_id' => $customer->id,
        'order_code' => 'USDA-261123-02',
    ]);
    OrderItem::factory()->create([
        'order_id' => $orderToReject->id,
        'product_id' => $productToReject->id,
        'price_at_purchase' => $productToReject->price,
    ]);

    $this->actingAs($admin, 'admin')
        ->post(route('admin.orders.reject', $orderToReject->id))
        ->assertRedirect();

    expect($orderToReject->refresh()->payment_status)->toBe(PaymentStatus::Rejected);
    expect($orderToReject->order_status)->toBe(OrderStatus::Dibatalkan);
    expect($productToReject->refresh()->stock)->toBe(1);
    expect($productToReject->status)->toBe(ProductStatus::Available);

    // 4. Sold transactions report & CSV export contain only approved orders
    $csvResponse = $this->actingAs($admin, 'admin')
        ->get(route('admin.transactions.export'));

    $csvResponse->assertOk();
    $csvContent = $csvResponse->streamedContent();
    expect($csvContent)->toContain('USDA-261123-01');
    expect($csvContent)->not->toContain('USDA-261123-02');
});

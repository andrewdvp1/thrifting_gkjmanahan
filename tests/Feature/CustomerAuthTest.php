<?php

use App\Models\Cart;
use App\Models\Product;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;

test('customer can register with active whatsapp number and guest cart merges', function () {
    $product = Product::factory()->create();

    $this->withSession(['guest_cart' => [$product->id]]);

    $response = $this->post(route('register.store'), [
        'name' => 'Siti Rahma',
        'email' => 'Siti@Example.com',
        'whatsapp' => '+62 812-9988-7766',
        'password' => 'password123',
        'password_confirmation' => 'password123',
    ]);

    $response->assertRedirect(route('account.index', absolute: false));
    $this->assertAuthenticated();

    $user = User::query()->where('email', 'siti@example.com')->first();
    expect($user)->not->toBeNull();
    expect($user?->whatsapp)->toBe('081299887766');

    expect(Cart::query()->where('user_id', $user?->id)->where('product_id', $product->id)->exists())->toBeTrue();
    expect(session('guest_cart'))->toBeNull();
});

test('customer can log in with either email or whatsapp number', function () {
    $user = User::factory()->create([
        'email' => 'pelanggan@usdamanahan.id',
        'whatsapp' => '081234567899',
        'password' => 'secretpass',
    ]);

    $this->post(route('login.store'), [
        'email' => '+6281234567899',
        'password' => 'secretpass',
    ])->assertRedirect(route('account.index', absolute: false));

    $this->assertAuthenticatedAs($user);
});

test('google oauth falls back gracefully when credentials are not configured', function () {
    config([
        'services.google.client_id' => null,
        'services.google.client_secret' => null,
    ]);

    $this->get(route('auth.google'))
        ->assertRedirect(route('login'));
});

test('google oauth callback creates or logs in user and merges guest cart', function () {
    config([
        'services.google.client_id' => 'test-client-id',
        'services.google.client_secret' => 'test-client-secret',
    ]);

    $product = Product::factory()->create();

    Http::fake([
        'https://oauth2.googleapis.com/token' => Http::response([
            'access_token' => 'mock-access-token',
        ], 200),
        'https://openidconnect.googleapis.com/v1/userinfo' => Http::response([
            'sub' => 'google-sub-12345',
            'email' => 'googleuser@example.com',
            'name' => 'Google Customer',
        ], 200),
    ]);

    $response = $this->withSession([
        'google_oauth_state' => 'valid-state-token',
        'guest_cart' => [$product->id],
    ])->get(route('auth.google.callback', [
        'state' => 'valid-state-token',
        'code' => 'auth-code-123',
    ]));

    $response->assertRedirect(route('account.index'));
    $this->assertAuthenticated();

    $user = User::query()->where('google_id', 'google-sub-12345')->first();
    expect($user)->not->toBeNull();
    expect($user?->email)->toBe('googleuser@example.com');
    expect(Cart::query()->where('user_id', $user?->id)->where('product_id', $product->id)->exists())->toBeTrue();
});

test('customer can update profile address book and change password on account page', function () {
    $user = User::factory()->create([
        'password' => 'old-password-1',
    ]);

    $this->actingAs($user)
        ->patch(route('account.profile.update'), [
            'name' => 'Updated Customer',
            'email' => 'updated@example.com',
            'whatsapp' => '081311112222',
            'address' => 'Jl. Adisucipto No. 10, Manahan, Solo',
        ])
        ->assertSessionHasNoErrors();

    $user->refresh();
    expect($user->name)->toBe('Updated Customer');
    expect($user->whatsapp)->toBe('081311112222');
    expect($user->address)->toBe('Jl. Adisucipto No. 10, Manahan, Solo');

    $this->actingAs($user)
        ->put(route('account.password.update'), [
            'current_password' => 'wrong-password',
            'password' => 'new-password-2',
            'password_confirmation' => 'new-password-2',
        ])
        ->assertSessionHasErrors('current_password');

    $this->actingAs($user)
        ->put(route('account.password.update'), [
            'current_password' => 'old-password-1',
            'password' => 'new-password-2',
            'password_confirmation' => 'new-password-2',
        ])
        ->assertSessionHasNoErrors();

    expect(Hash::check('new-password-2', (string) $user->refresh()->password))->toBeTrue();
});

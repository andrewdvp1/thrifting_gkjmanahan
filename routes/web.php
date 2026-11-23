<?php

use App\Http\Controllers\AccountController;
use App\Http\Controllers\Auth\GoogleAuthController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\CatalogController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\CustomerOrderController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\ProductController;
use Illuminate\Support\Facades\Route;

Route::get('/', HomeController::class)->name('home');
Route::get('/katalog', CatalogController::class)->name('catalog.index');
Route::get('/produk/{product:slug}', [ProductController::class, 'show'])->name('products.show');

Route::get('/keranjang', [CartController::class, 'index'])->name('cart.index');
Route::post('/keranjang', [CartController::class, 'store'])->name('cart.store');
Route::delete('/keranjang/{product}', [CartController::class, 'destroy'])->name('cart.destroy');

Route::middleware(['guest:web'])->group(function (): void {
    Route::get('/auth/google', [GoogleAuthController::class, 'redirect'])->name('auth.google');
    Route::get('/auth/google/callback', [GoogleAuthController::class, 'callback'])->name('auth.google.callback');
});

Route::middleware(['auth:web'])->group(function (): void {
    Route::get('/checkout', [CheckoutController::class, 'index'])->name('checkout.index');
    Route::post('/checkout', [CheckoutController::class, 'store'])->name('checkout.store');

    Route::get('/pesanan/{order:order_code}', [CustomerOrderController::class, 'show'])->name('orders.show');
    Route::post('/pesanan/{order:order_code}/bukti-pembayaran', [CustomerOrderController::class, 'uploadProof'])->name('orders.upload-proof');
    Route::get('/pesanan/{order:order_code}/bukti-pembayaran', [CustomerOrderController::class, 'proof'])->name('orders.proof');

    Route::get('/akun', [AccountController::class, 'index'])->name('account.index');
    Route::patch('/akun/profil', [AccountController::class, 'updateProfile'])->name('account.profile.update');
    Route::put('/akun/password', [AccountController::class, 'updatePassword'])
        ->middleware('throttle:6,1')
        ->name('account.password.update');

    Route::redirect('/dashboard', '/akun')->name('dashboard');
});

require __DIR__.'/settings.php';
require __DIR__.'/admin.php';

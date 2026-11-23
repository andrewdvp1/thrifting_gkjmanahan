<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table): void {
            $table->id();
            $table->string('order_code')->unique();
            $table->foreignId('user_id')->constrained('users')->restrictOnDelete();
            $table->string('recipient_name');
            $table->string('recipient_whatsapp');
            $table->text('shipping_address');
            $table->string('shipping_method');
            $table->unsignedInteger('shipping_cost');
            $table->unsignedInteger('subtotal');
            $table->unsignedInteger('total_amount');
            $table->string('payment_method')->default('QRIS');
            $table->string('payment_proof')->nullable();
            $table->string('payment_status')->default('unpaid');
            $table->string('order_status')->default('menunggu_pembayaran');
            $table->string('tracking_number')->nullable();
            $table->foreignId('approved_by')->nullable()->constrained('admins')->nullOnDelete();
            $table->timestamp('approved_at')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->timestamps();

            $table->index(['order_status', 'created_at']);
            $table->index(['user_id', 'created_at']);
            $table->index('payment_status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};

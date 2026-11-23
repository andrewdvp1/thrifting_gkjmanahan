<?php

namespace App\Models;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Enums\ShippingMethod;
use Database\Factories\OrderFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $order_code
 * @property int $user_id
 * @property string $recipient_name
 * @property string $recipient_whatsapp
 * @property string $shipping_address
 * @property ShippingMethod $shipping_method
 * @property int $shipping_cost
 * @property int $subtotal
 * @property int $total_amount
 * @property string $payment_method
 * @property string|null $payment_proof
 * @property PaymentStatus $payment_status
 * @property OrderStatus $order_status
 * @property string|null $tracking_number
 * @property int|null $approved_by
 * @property Carbon|null $approved_at
 * @property Carbon|null $expires_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'order_code',
    'user_id',
    'recipient_name',
    'recipient_whatsapp',
    'shipping_address',
    'shipping_method',
    'shipping_cost',
    'subtotal',
    'total_amount',
    'payment_method',
    'payment_proof',
    'payment_status',
    'order_status',
    'tracking_number',
    'approved_by',
    'approved_at',
    'expires_at',
])]
class Order extends Model
{
    /** @use HasFactory<OrderFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'shipping_method' => ShippingMethod::class,
            'payment_status' => PaymentStatus::class,
            'order_status' => OrderStatus::class,
            'shipping_cost' => 'integer',
            'subtotal' => 'integer',
            'total_amount' => 'integer',
            'approved_at' => 'datetime',
            'expires_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return HasMany<OrderItem, $this>
     */
    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    /**
     * @return BelongsTo<Admin, $this>
     */
    public function approver(): BelongsTo
    {
        return $this->belongsTo(Admin::class, 'approved_by');
    }

    public static function generateOrderCode(): string
    {
        $prefix = 'USDA-'.now()->format('ymd').'-';

        $latestCode = self::query()
            ->where('order_code', 'like', $prefix.'%')
            ->orderByDesc('order_code')
            ->value('order_code');

        $nextNumber = 1;

        if (is_string($latestCode)) {
            $suffix = (int) substr($latestCode, strlen($prefix));
            $nextNumber = $suffix + 1;
        }

        return $prefix.str_pad((string) $nextNumber, 2, '0', STR_PAD_LEFT);
    }
}

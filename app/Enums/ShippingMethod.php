<?php

namespace App\Enums;

enum ShippingMethod: string
{
    case Regular = 'regular';
    case Instant = 'instant';
    case Pickup = 'pickup';

    public function label(): string
    {
        return match ($this) {
            self::Regular => 'Ekspedisi Reguler (JNE / J&T / SiCepat)',
            self::Instant => 'Instant / Gosend (Area Manahan & Sekitarnya)',
            self::Pickup => 'Ambil di Toko / Self-Pickup di USDA Manahan',
        };
    }

    public function shortLabel(): string
    {
        return match ($this) {
            self::Regular => 'Ekspedisi Reguler',
            self::Instant => 'Instant / Gosend',
            self::Pickup => 'Ambil di Toko (Self-Pickup)',
        };
    }

    public function cost(): int
    {
        return match ($this) {
            self::Regular => (int) config('store.shipping.regular_cost', 15000),
            self::Instant => (int) config('store.shipping.instant_cost', 12000),
            self::Pickup => 0,
        };
    }
}

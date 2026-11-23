<?php

namespace App\Enums;

enum ProductStatus: string
{
    case Available = 'available';
    case Reserved = 'reserved';
    case Sold = 'sold';

    public function label(): string
    {
        return match ($this) {
            self::Available => 'Tersedia',
            self::Reserved => 'Dalam Transaksi',
            self::Sold => 'Sold Out',
        };
    }
}

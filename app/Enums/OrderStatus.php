<?php

namespace App\Enums;

enum OrderStatus: string
{
    case MenungguPembayaran = 'menunggu_pembayaran';
    case SedangDikemas = 'sedang_dikemas';
    case DalamPengiriman = 'dalam_pengiriman';
    case Selesai = 'selesai';
    case Dibatalkan = 'dibatalkan';

    public function label(): string
    {
        return match ($this) {
            self::MenungguPembayaran => 'Menunggu Pembayaran',
            self::SedangDikemas => 'Sedang Dikemas',
            self::DalamPengiriman => 'Dalam Pengiriman',
            self::Selesai => 'Selesai',
            self::Dibatalkan => 'Dibatalkan',
        };
    }
}

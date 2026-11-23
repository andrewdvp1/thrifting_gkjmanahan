<?php

namespace App\Support;

class PhoneHelper
{
    /**
     * Normalize an Indonesian phone/WhatsApp number to local 08... digit format.
     */
    public static function normalize(string $phone): string
    {
        $digits = preg_replace('/\D+/', '', trim($phone)) ?? '';

        if ($digits === '') {
            return '';
        }

        if (str_starts_with($digits, '62')) {
            return '0'.substr($digits, 2);
        }

        if (str_starts_with($digits, '8')) {
            return '0'.$digits;
        }

        return $digits;
    }

    /**
     * Format a phone number into international 62... format for wa.me links.
     */
    public static function toWhatsappInternational(string $phone): string
    {
        $normalized = self::normalize($phone);

        if (str_starts_with($normalized, '0')) {
            return '62'.substr($normalized, 1);
        }

        return $normalized;
    }
}

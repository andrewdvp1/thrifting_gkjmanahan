<?php

return [
    'name' => 'USDA Manahan',
    'tagline' => 'Curated Thrift & Vintage Apparel',
    'location' => 'Jl. Adi Sucipto No. 45, Manahan, Kec. Banjarsari, Kota Surakarta (Solo), Jawa Tengah 57139',
    'short_location' => 'Manahan, Surakarta (Solo)',
    'hours' => 'Senin – Minggu, 10.00 – 21.00 WIB',
    'whatsapp' => env('USDA_WHATSAPP', '6281234567890'),
    'whatsapp_display' => '+62 812-3456-7890',
    'instagram' => '@usdamanahan',
    'email' => 'halo@usdamanahan.id',
    'qris_image' => '/images/qris-usda-manahan.png',
    'qris_merchant_name' => 'USDA MANAHAN SOLO',
    'qris_nmid' => 'ID1026000481920',
    'payment_expiry_minutes' => 30,
    'shipping' => [
        'regular_cost' => 15000,
        'instant_cost' => 12000,
        'pickup_cost' => 0,
    ],
];

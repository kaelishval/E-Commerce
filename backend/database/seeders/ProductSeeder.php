<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $products = [
            [
                'name' => 'Wireless Bluetooth Headphones',
                'description' => 'Premium over-ear headphones with active noise cancellation, 30-hour battery life, and crystal-clear audio quality.',
                'price' => 14999,
                'stock_qty' => 50,
                'image_url' => 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
            ],
            [
                'name' => 'Minimalist Leather Watch',
                'description' => 'Elegant timepiece featuring genuine Italian leather strap, sapphire crystal glass, and Japanese quartz movement.',
                'price' => 19999,
                'stock_qty' => 30,
                'image_url' => 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500',
            ],
            [
                'name' => 'Smart Fitness Tracker',
                'description' => 'Advanced health monitoring with heart rate, sleep tracking, SpO2 sensor, and 7-day battery life.',
                'price' => 7999,
                'stock_qty' => 100,
                'image_url' => 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=500',
            ],
            [
                'name' => 'Premium Backpack',
                'description' => 'Water-resistant laptop backpack with USB charging port, anti-theft design, and ergonomic straps.',
                'price' => 8999,
                'stock_qty' => 45,
                'image_url' => 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500',
            ],
            [
                'name' => 'Portable Bluetooth Speaker',
                'description' => '360-degree immersive sound, IPX7 waterproof rating, 24-hour playtime.',
                'price' => 5999,
                'stock_qty' => 75,
                'image_url' => 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500',
            ],
            [
                'name' => 'Mechanical Gaming Keyboard',
                'description' => 'RGB backlit mechanical keyboard with Cherry MX switches and aluminum frame.',
                'price' => 12999,
                'stock_qty' => 40,
                'image_url' => 'https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=500',
            ],
            [
                'name' => 'Wireless Charging Pad',
                'description' => 'Fast 15W Qi-certified wireless charger compatible with all modern smartphones.',
                'price' => 2999,
                'stock_qty' => 200,
                'image_url' => 'https://images.unsplash.com/photo-1591815302525-756a9bcc3425?w=500',
            ],
            [
                'name' => 'Noise-Canceling Earbuds',
                'description' => 'True wireless earbuds with hybrid ANC, transparency mode, and 8-hour battery life.',
                'price' => 17999,
                'stock_qty' => 60,
                'image_url' => 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500',
            ],
            [
                'name' => 'USB-C Hub Adapter',
                'description' => '7-in-1 USB-C hub with 4K HDMI, USB 3.0 ports, SD card reader, and 100W power delivery.',
                'price' => 4999,
                'stock_qty' => 120,
                'image_url' => 'https://images.unsplash.com/photo-1625723044792-44de16ccb4e9?w=500',
            ],
            [
                'name' => 'Ergonomic Mouse',
                'description' => 'Vertical ergonomic wireless mouse designed to reduce wrist strain.',
                'price' => 3999,
                'stock_qty' => 85,
                'image_url' => 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500',
            ],
            [
                'name' => 'LED Desk Lamp',
                'description' => 'LED desk lamp with adjustable brightness, color temperature, and USB charging port.',
                'price' => 4499,
                'stock_qty' => 55,
                'image_url' => 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500',
            ],
            [
                'name' => '4K Webcam',
                'description' => 'Professional 4K webcam with auto-focus, built-in ring light, and noise-reducing mic.',
                'price' => 9999,
                'stock_qty' => 35,
                'image_url' => 'https://images.unsplash.com/photo-1587826080692-f439cd0b70da?w=500',
            ],
        ];

        foreach ($products as $product) {
            Product::create(array_merge($product, ['is_active' => true, 'currency' => 'USD']));
        }
    }
}

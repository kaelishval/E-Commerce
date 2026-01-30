'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart, Eye } from 'lucide-react';
import { Product } from '@/lib/api';
import { useCartStore } from '@/lib/store';
import { useState } from 'react';

export default function ProductCard({ product }: { product: Product }) {
  const addItem = useCartStore((state) => state.addItem);
  const [isAdding, setIsAdding] = useState(false);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsAdding(true);
    addItem({ product_id: product.id, name: product.name, price: product.price, qty: 1, image_url: product.image_url });
    setTimeout(() => setIsAdding(false), 500);
  };

  return (
    <Link href={`/products/${product.id}`} className="group">
      <div className="card-hover">
        <div className="relative aspect-square bg-gray-100 overflow-hidden">
          {product.image_url ? (
            <Image src={product.image_url} alt={product.name} fill className="object-cover group-hover:scale-105 transition-transform duration-300" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-gray-400"><ShoppingCart className="w-12 h-12" /></div>
          )}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
            <div className="flex space-x-2">
              <button onClick={handleAddToCart} disabled={!product.in_stock || isAdding} className="p-3 bg-white rounded-full shadow-lg hover:bg-primary-600 hover:text-white transition-colors disabled:opacity-50"><ShoppingCart className="w-5 h-5" /></button>
              <div className="p-3 bg-white rounded-full shadow-lg hover:bg-primary-600 hover:text-white transition-colors"><Eye className="w-5 h-5" /></div>
            </div>
          </div>
          {!product.in_stock && <div className="absolute top-3 left-3 px-2 py-1 bg-red-500 text-white text-xs font-medium rounded">Out of Stock</div>}
        </div>
        <div className="p-4">
          <h3 className="font-medium text-gray-900 group-hover:text-primary-600 transition-colors line-clamp-2">{product.name}</h3>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-lg font-bold text-gray-900">{product.price_formatted}</span>
            {product.in_stock && <span className="text-xs text-gray-500">{product.stock_qty} in stock</span>}
          </div>
        </div>
      </div>
    </Link>
  );
}

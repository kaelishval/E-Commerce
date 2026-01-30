'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart, ArrowLeft, Minus, Plus, Check, Package } from 'lucide-react';
import { productsApi, Product } from '@/lib/api';
import { useCartStore } from '@/lib/store';
import { PageLoader } from '@/components/LoadingSpinner';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);
  const addItem = useCartStore((state) => state.addItem);

  useEffect(() => {
    productsApi.get(Number(params.id)).then(res => setProduct(res.data)).catch(() => router.push('/products')).finally(() => setIsLoading(false));
  }, [params.id, router]);

  const handleAddToCart = () => {
    if (!product) return;
    addItem({ product_id: product.id, name: product.name, price: product.price, qty: quantity, image_url: product.image_url });
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  if (isLoading) return <PageLoader />;
  if (!product) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link href="/products" className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-8"><ArrowLeft className="w-4 h-4 mr-1" /> Back to Products</Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="relative aspect-square bg-gray-100 rounded-2xl overflow-hidden">
          {product.image_url ? <Image src={product.image_url} alt={product.name} fill className="object-cover" priority /> : <div className="absolute inset-0 flex items-center justify-center text-gray-400"><Package className="w-24 h-24" /></div>}
        </div>

        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{product.name}</h1>
          <div className="flex items-center space-x-4 mb-6">
            <span className="text-3xl font-bold text-gray-900">{product.price_formatted}</span>
            <span className={`px-3 py-1 text-sm font-medium rounded-full ${product.in_stock ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{product.in_stock ? `In Stock (${product.stock_qty})` : 'Out of Stock'}</span>
          </div>
          {product.description && <p className="text-gray-600 mb-8">{product.description}</p>}

          {product.in_stock && (
            <div className="mb-8">
              <label className="block text-sm font-medium text-gray-700 mb-2">Quantity</label>
              <div className="flex items-center border border-gray-300 rounded-lg w-fit">
                <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="p-3 hover:bg-gray-100"><Minus className="w-4 h-4" /></button>
                <span className="w-12 text-center font-medium">{quantity}</span>
                <button onClick={() => setQuantity(q => Math.min(product.stock_qty, q + 1))} className="p-3 hover:bg-gray-100"><Plus className="w-4 h-4" /></button>
              </div>
            </div>
          )}

          <button onClick={handleAddToCart} disabled={!product.in_stock} className={`w-full sm:w-auto px-8 py-4 rounded-xl font-semibold flex items-center justify-center space-x-2 ${addedToCart ? 'bg-green-600 text-white' : product.in_stock ? 'bg-primary-600 text-white hover:bg-primary-700' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}>
            {addedToCart ? <><Check className="w-5 h-5" /><span>Added to Cart</span></> : <><ShoppingCart className="w-5 h-5" /><span>{product.in_stock ? 'Add to Cart' : 'Out of Stock'}</span></>}
          </button>
        </div>
      </div>
    </div>
  );
}

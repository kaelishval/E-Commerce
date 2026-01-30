'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight, Package, AlertCircle } from 'lucide-react';
import { useCartStore, useAuthStore } from '@/lib/store';
import { checkoutApi } from '@/lib/api';
import { redirectToCheckout } from '@/lib/stripe';
import { ButtonLoader } from '@/components/LoadingSpinner';

export default function CartPage() {
  const router = useRouter();
  const { items, removeItem, updateQuantity, clearCart, getTotal } = useCartStore();
  const { user, isInitialized } = useAuthStore();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [error, setError] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const handleCheckout = async () => {
    if (!user) { router.push('/login'); return; }
    setIsCheckingOut(true);
    setError('');
    try {
      const validation = await checkoutApi.validateCart(items.map(i => ({ product_id: i.product_id, qty: i.qty })));
      if (!validation.valid && validation.errors) { setError(validation.errors.map(e => e.error).join('. ')); setIsCheckingOut(false); return; }
      const session = await checkoutApi.createSession(items.map(i => ({ product_id: i.product_id, qty: i.qty })));
      clearCart();
      await redirectToCheckout(session.session_id);
    } catch (err: any) { setError(err.message || 'Checkout failed'); setIsCheckingOut(false); }
  };

  if (!mounted) return null;

  const total = getTotal();

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <ShoppingBag className="w-20 h-20 text-gray-400 mx-auto mb-6" />
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h1>
        <p className="text-gray-500 mb-8">Start shopping to see your items here.</p>
        <Link href="/products" className="btn-primary">Start Shopping</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Shopping Cart</h1>

      {error && <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-3"><AlertCircle className="w-5 h-5 text-red-500" /><p className="text-sm text-red-700">{error}</p></div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="card divide-y divide-gray-100">
            {items.map((item) => (
              <div key={item.product_id} className="p-6 flex space-x-4">
                <div className="relative w-24 h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                  {item.image_url ? <Image src={item.image_url} alt={item.name} fill className="object-cover" /> : <div className="absolute inset-0 flex items-center justify-center text-gray-400"><Package className="w-8 h-8" /></div>}
                </div>
                <div className="flex-1 min-w-0">
                  <Link href={`/products/${item.product_id}`} className="font-medium text-gray-900 hover:text-primary-600">{item.name}</Link>
                  <p className="mt-1 text-lg font-bold text-gray-900">${(item.price / 100).toFixed(2)}</p>
                  <div className="mt-3 flex items-center space-x-4">
                    <div className="flex items-center border border-gray-300 rounded-lg">
                      <button onClick={() => updateQuantity(item.product_id, item.qty - 1)} disabled={item.qty <= 1} className="p-2 hover:bg-gray-100 disabled:opacity-50"><Minus className="w-4 h-4" /></button>
                      <span className="w-10 text-center text-sm font-medium">{item.qty}</span>
                      <button onClick={() => updateQuantity(item.product_id, item.qty + 1)} className="p-2 hover:bg-gray-100"><Plus className="w-4 h-4" /></button>
                    </div>
                    <button onClick={() => removeItem(item.product_id)} className="p-2 text-gray-400 hover:text-red-500"><Trash2 className="w-5 h-5" /></button>
                  </div>
                </div>
                <div className="text-right"><p className="text-lg font-bold text-gray-900">${((item.price * item.qty) / 100).toFixed(2)}</p></div>
              </div>
            ))}
          </div>
          <button onClick={clearCart} className="mt-4 text-sm text-gray-500 hover:text-red-500">Clear Cart</button>
        </div>

        <div>
          <div className="card p-6 sticky top-24">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h2>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm"><span className="text-gray-500">Subtotal</span><span className="text-gray-900">${(total / 100).toFixed(2)}</span></div>
              <div className="flex justify-between text-sm"><span className="text-gray-500">Shipping</span><span className="text-gray-900">Calculated at checkout</span></div>
            </div>
            <div className="border-t pt-4 mb-6 flex justify-between"><span className="text-lg font-semibold">Total</span><span className="text-lg font-bold">${(total / 100).toFixed(2)}</span></div>
            {isInitialized && !user && <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg"><p className="text-sm text-amber-700">Please <Link href="/login" className="font-medium underline">sign in</Link> to checkout</p></div>}
            <button onClick={handleCheckout} disabled={isCheckingOut} className="w-full btn-primary py-3 flex items-center justify-center space-x-2">{isCheckingOut ? <ButtonLoader /> : <><span>Proceed to Checkout</span><ArrowRight className="w-4 h-4" /></>}</button>
            <p className="mt-4 text-xs text-gray-500 text-center">Secure checkout powered by Stripe</p>
          </div>
        </div>
      </div>
    </div>
  );
}

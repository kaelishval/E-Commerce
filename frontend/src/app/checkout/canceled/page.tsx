'use client';

import Link from 'next/link';
import { XCircle, ShoppingCart, ArrowRight } from 'lucide-react';

export default function CheckoutCanceledPage() {
  return (
    <div className="max-w-lg mx-auto px-4 py-16 text-center">
      <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6"><XCircle className="w-10 h-10 text-gray-400" /></div>
      <h1 className="text-3xl font-bold text-gray-900 mb-4">Checkout Canceled</h1>
      <p className="text-gray-600 mb-8">Your checkout was canceled. No charges have been made.</p>
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link href="/cart" className="btn-primary"><ShoppingCart className="w-4 h-4 mr-2" /> Return to Cart</Link>
        <Link href="/products" className="btn-outline">Continue Shopping <ArrowRight className="w-4 h-4 ml-2" /></Link>
      </div>
    </div>
  );
}

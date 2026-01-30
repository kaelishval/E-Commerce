'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle, Package, ArrowRight } from 'lucide-react';
import { checkoutApi } from '@/lib/api';
import { PageLoader } from '@/components/LoadingSpinner';

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const [orderInfo, setOrderInfo] = useState<{ order_id: number; status: string; total_formatted: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!sessionId) { setIsLoading(false); return; }
    checkoutApi.getSessionStatus(sessionId).then(setOrderInfo).finally(() => setIsLoading(false));
  }, [sessionId]);

  if (isLoading) return <PageLoader />;

  return (
    <div className="max-w-lg mx-auto px-4 py-16 text-center">
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6"><CheckCircle className="w-10 h-10 text-green-600" /></div>
      <h1 className="text-3xl font-bold text-gray-900 mb-4">Thank you for your order!</h1>
      <p className="text-gray-600 mb-8">Your order has been placed successfully.</p>
      {orderInfo && (
        <div className="card p-6 mb-8 text-left">
          <div className="flex justify-between mb-3"><span className="text-gray-500">Order #</span><span className="font-mono">{orderInfo.order_id.toString().padStart(6, '0')}</span></div>
          <div className="flex justify-between mb-3"><span className="text-gray-500">Status</span><span className={`px-2 py-1 text-xs font-medium rounded-full ${orderInfo.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{orderInfo.status === 'paid' ? 'Paid' : 'Processing'}</span></div>
          <div className="flex justify-between"><span className="text-gray-500">Total</span><span className="font-bold">{orderInfo.total_formatted}</span></div>
        </div>
      )}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link href="/orders" className="btn-primary"><Package className="w-4 h-4 mr-2" /> View Orders</Link>
        <Link href="/products" className="btn-outline">Continue Shopping <ArrowRight className="w-4 h-4 ml-2" /></Link>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return <Suspense fallback={<PageLoader />}><SuccessContent /></Suspense>;
}

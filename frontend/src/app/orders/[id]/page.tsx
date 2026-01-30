'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Package } from 'lucide-react';
import { ordersApi, Order } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { PageLoader } from '@/components/LoadingSpinner';

const statusColors: Record<string, string> = { pending: 'bg-yellow-100 text-yellow-700', paid: 'bg-green-100 text-green-700', canceled: 'bg-gray-100 text-gray-700', failed: 'bg-red-100 text-red-700' };

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, isInitialized } = useAuthStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => { if (isInitialized && !user) router.push('/login'); }, [isInitialized, user, router]);

  useEffect(() => {
    if (!user) return;
    ordersApi.get(Number(params.id)).then(res => setOrder(res.data)).catch(() => router.push('/orders')).finally(() => setIsLoading(false));
  }, [user, params.id, router]);

  if (!isInitialized || !user || isLoading) return <PageLoader />;
  if (!order) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link href="/orders" className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-8"><ArrowLeft className="w-4 h-4 mr-1" /> Back to Orders</Link>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Order #{order.id.toString().padStart(6, '0')}</h1>
          <p className="text-gray-500 mt-1">{new Date(order.created_at).toLocaleString()}</p>
        </div>
        <span className={`mt-4 sm:mt-0 inline-block px-3 py-1 text-sm font-medium rounded-full ${statusColors[order.status]}`}>{order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span>
      </div>

      <div className="card mb-8">
        <div className="p-6 border-b border-gray-100"><h2 className="text-lg font-semibold">Order Items</h2></div>
        <div className="divide-y divide-gray-100">
          {order.items?.map((item) => (
            <div key={item.id} className="p-6 flex items-center space-x-4">
              <div className="relative w-16 h-16 bg-gray-100 rounded-lg overflow-hidden">
                {item.product?.image_url ? <Image src={item.product.image_url} alt={item.product.name} fill className="object-cover" /> : <div className="absolute inset-0 flex items-center justify-center text-gray-400"><Package className="w-6 h-6" /></div>}
              </div>
              <div className="flex-1"><p className="font-medium">{item.product?.name}</p><p className="text-sm text-gray-500">Qty: {item.qty} x {item.unit_price_formatted}</p></div>
              <p className="font-bold">{item.line_total_formatted}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-6">
        <h2 className="text-lg font-semibold mb-4">Order Summary</h2>
        <div className="space-y-3">
          <div className="flex justify-between text-sm"><span className="text-gray-500">Subtotal</span><span>{order.total_formatted}</span></div>
          <div className="flex justify-between text-sm"><span className="text-gray-500">Shipping</span><span>Free</span></div>
          <div className="border-t pt-3 flex justify-between"><span className="text-lg font-semibold">Total</span><span className="text-lg font-bold">{order.total_formatted}</span></div>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Package, ChevronRight, ShoppingBag } from 'lucide-react';
import { ordersApi, Order } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { PageLoader } from '@/components/LoadingSpinner';

const statusColors: Record<string, string> = { pending: 'bg-yellow-100 text-yellow-700', paid: 'bg-green-100 text-green-700', canceled: 'bg-gray-100 text-gray-700', failed: 'bg-red-100 text-red-700' };

export default function OrdersPage() {
  const router = useRouter();
  const { user, isInitialized } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  useEffect(() => { if (isInitialized && !user) router.push('/login'); }, [isInitialized, user, router]);

  useEffect(() => {
    if (!user) return;
    setIsLoading(true);
    ordersApi.list({ page: currentPage }).then(res => { setOrders(res.data); setLastPage(res.meta.last_page); }).finally(() => setIsLoading(false));
  }, [user, currentPage]);

  if (!isInitialized || !user || isLoading) return <PageLoader />;

  if (orders.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <ShoppingBag className="w-20 h-20 text-gray-400 mx-auto mb-6" />
        <h1 className="text-2xl font-bold text-gray-900 mb-2">No orders yet</h1>
        <p className="text-gray-500 mb-8">Start shopping to see your orders here.</p>
        <Link href="/products" className="btn-primary">Start Shopping</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Your Orders</h1>
      <div className="space-y-4">
        {orders.map((order) => (
          <Link key={order.id} href={`/orders/${order.id}`} className="card p-6 flex items-center justify-between hover:shadow-md transition-shadow">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center"><Package className="w-6 h-6 text-primary-600" /></div>
              <div>
                <p className="font-medium text-gray-900">Order #{order.id.toString().padStart(6, '0')}</p>
                <p className="text-sm text-gray-500">{new Date(order.created_at).toLocaleDateString()}</p>
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <div className="text-right">
                <p className="font-bold text-gray-900">{order.total_formatted}</p>
                <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full ${statusColors[order.status]}`}>{order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </div>
          </Link>
        ))}
      </div>
      {lastPage > 1 && (
        <div className="mt-8 flex items-center justify-center space-x-2">
          <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="btn-outline disabled:opacity-50">Previous</button>
          <span className="px-4 py-2 text-sm text-gray-700">Page {currentPage} of {lastPage}</span>
          <button onClick={() => setCurrentPage(p => Math.min(lastPage, p + 1))} disabled={currentPage === lastPage} className="btn-outline disabled:opacity-50">Next</button>
        </div>
      )}
    </div>
  );
}

'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Package, ChevronRight, Filter } from 'lucide-react';
import { adminOrdersApi, Order } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { PageLoader } from '@/components/LoadingSpinner';

const statusColors: Record<string, string> = { pending: 'bg-yellow-100 text-yellow-700', paid: 'bg-green-100 text-green-700', canceled: 'bg-gray-100 text-gray-700', failed: 'bg-red-100 text-red-700' };

export default function AdminOrdersPage() {
  const router = useRouter();
  const { user, isInitialized } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => { if (isInitialized && (!user || user.role !== 'admin')) router.push('/login'); }, [isInitialized, user, router]);

  const loadOrders = useCallback(async () => {
    if (!user || user.role !== 'admin') return;
    setIsLoading(true);
    try {
      const res = await adminOrdersApi.list({ page: currentPage, status: statusFilter || undefined });
      setOrders(res.data); setLastPage(res.meta.last_page); setTotal(res.meta.total);
    } finally { setIsLoading(false); }
  }, [user, currentPage, statusFilter]);

  useEffect(() => { loadOrders(); }, [loadOrders]);

  if (!isInitialized || !user || user.role !== 'admin') return <PageLoader />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8"><h1 className="text-3xl font-bold text-gray-900">Orders</h1><p className="mt-1 text-gray-500">{total} orders total</p></div>

      <div className="mb-6 flex items-center space-x-4">
        <Filter className="w-5 h-5 text-gray-400" />
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }} className="input py-2 pr-8 w-auto">
          <option value="">All Orders</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="canceled">Canceled</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      {isLoading ? <PageLoader /> : orders.length === 0 ? (
        <div className="text-center py-16"><Package className="w-12 h-12 text-gray-400 mx-auto mb-4" /><h3 className="text-lg font-medium">No orders found</h3></div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium">#{order.id.toString().padStart(6, '0')}</td>
                    <td className="px-6 py-4">{order.user ? <div><p className="font-medium">{order.user.name}</p><p className="text-sm text-gray-500">{order.user.email}</p></div> : <span className="text-gray-400">-</span>}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{new Date(order.created_at).toLocaleDateString()}</td>
                    <td className="px-6 py-4 font-medium">{order.total_formatted}</td>
                    <td className="px-6 py-4"><span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${statusColors[order.status]}`}>{order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span></td>
                    <td className="px-6 py-4 text-right"><Link href={`/admin/orders/${order.id}`} className="inline-flex items-center text-sm text-primary-600 hover:text-primary-700">View <ChevronRight className="w-4 h-4 ml-1" /></Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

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

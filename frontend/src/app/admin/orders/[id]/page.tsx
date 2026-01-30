'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Package, AlertCircle } from 'lucide-react';
import { adminOrdersApi, Order } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { PageLoader, ButtonLoader } from '@/components/LoadingSpinner';

const statusColors: Record<string, string> = { pending: 'bg-yellow-100 text-yellow-700 border-yellow-200', paid: 'bg-green-100 text-green-700 border-green-200', canceled: 'bg-gray-100 text-gray-700 border-gray-200', failed: 'bg-red-100 text-red-700 border-red-200' };

export default function AdminOrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, isInitialized } = useAuthStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { if (isInitialized && (!user || user.role !== 'admin')) router.push('/login'); }, [isInitialized, user, router]);

  useEffect(() => {
    if (!user || user.role !== 'admin') return;
    adminOrdersApi.get(Number(params.id)).then(res => setOrder(res.data)).catch(() => router.push('/admin/orders')).finally(() => setIsLoading(false));
  }, [user, params.id, router]);

  const handleStatusChange = async (newStatus: string) => {
    if (!order) return;
    setIsUpdating(true); setError('');
    try {
      const res = await adminOrdersApi.updateStatus(order.id, newStatus);
      setOrder(res.order.data);
    } catch (err: any) { setError(err.message); } finally { setIsUpdating(false); }
  };

  if (!isInitialized || !user || user.role !== 'admin' || isLoading) return <PageLoader />;
  if (!order) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link href="/admin/orders" className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-8"><ArrowLeft className="w-4 h-4 mr-1" /> Back to Orders</Link>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div><h1 className="text-2xl font-bold text-gray-900">Order #{order.id.toString().padStart(6, '0')}</h1><p className="text-gray-500 mt-1">{new Date(order.created_at).toLocaleString()}</p></div>
      </div>

      {error && <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-3"><AlertCircle className="w-5 h-5 text-red-500" /><p className="text-sm text-red-700">{error}</p></div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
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

        <div className="space-y-6">
          {order.user && (
            <div className="card p-6">
              <h3 className="text-sm font-medium mb-3">Customer</h3>
              <p className="font-medium">{order.user.name}</p>
              <p className="text-sm text-gray-500">{order.user.email}</p>
            </div>
          )}

          <div className="card p-6">
            <h3 className="text-sm font-medium mb-3">Order Status</h3>
            <div className={`inline-flex px-3 py-1 text-sm font-medium rounded-full border mb-4 ${statusColors[order.status]}`}>{order.status.charAt(0).toUpperCase() + order.status.slice(1)}</div>
            <div className="space-y-2">
              <label className="block text-sm text-gray-600">Update Status</label>
              <div className="flex items-center space-x-2">
                <select value={order.status} onChange={(e) => handleStatusChange(e.target.value)} disabled={isUpdating} className="input py-2 flex-1">
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                  <option value="canceled">Canceled</option>
                  <option value="failed">Failed</option>
                </select>
                {isUpdating && <ButtonLoader />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

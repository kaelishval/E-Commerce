'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Plus, Search, Edit, Trash2, ToggleLeft, ToggleRight, Package, AlertCircle } from 'lucide-react';
import { adminProductsApi, Product } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { PageLoader, ButtonLoader } from '@/components/LoadingSpinner';

export default function AdminProductsPage() {
  const router = useRouter();
  const { user, isInitialized } = useAuthStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [error, setError] = useState('');

  useEffect(() => { if (isInitialized && (!user || user.role !== 'admin')) router.push('/login'); }, [isInitialized, user, router]);

  const loadProducts = useCallback(async () => {
    if (!user || user.role !== 'admin') return;
    setIsLoading(true);
    try {
      const res = await adminProductsApi.list({ page: currentPage, per_page: 15, search: search || undefined });
      setProducts(res.data); setLastPage(res.meta.last_page); setTotal(res.meta.total);
    } finally { setIsLoading(false); }
  }, [user, currentPage, search]);

  useEffect(() => { loadProducts(); }, [loadProducts]);

  const handleToggleActive = async (id: number) => {
    setActionLoading(id); setError('');
    try { await adminProductsApi.toggleActive(id); await loadProducts(); } catch (err: any) { setError(err.message); } finally { setActionLoading(null); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this product?')) return;
    setActionLoading(id); setError('');
    try { await adminProductsApi.delete(id); await loadProducts(); } catch (err: any) { setError(err.message); } finally { setActionLoading(null); }
  };

  if (!isInitialized || !user || user.role !== 'admin') return <PageLoader />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div><h1 className="text-3xl font-bold text-gray-900">Products</h1><p className="mt-1 text-gray-500">{total} products total</p></div>
        <Link href="/admin/products/new" className="mt-4 sm:mt-0 btn-primary"><Plus className="w-4 h-4 mr-2" /> Add Product</Link>
      </div>

      {error && <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-3"><AlertCircle className="w-5 h-5 text-red-500" /><p className="text-sm text-red-700">{error}</p></div>}

      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }} placeholder="Search products..." className="input pl-10" />
        </div>
      </div>

      {isLoading ? <PageLoader /> : products.length === 0 ? (
        <div className="text-center py-16"><Package className="w-12 h-12 text-gray-400 mx-auto mb-4" /><h3 className="text-lg font-medium">No products found</h3></div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="relative w-10 h-10 bg-gray-100 rounded-lg overflow-hidden">
                          {product.image_url ? <Image src={product.image_url} alt={product.name} fill className="object-cover" /> : <div className="absolute inset-0 flex items-center justify-center text-gray-400"><Package className="w-5 h-5" /></div>}
                        </div>
                        <div><p className="font-medium text-gray-900 line-clamp-1">{product.name}</p><p className="text-xs text-gray-500">ID: {product.id}</p></div>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium">{product.price_formatted}</td>
                    <td className="px-6 py-4"><span className={product.stock_qty > 0 ? 'text-green-600' : 'text-red-600'}>{product.stock_qty} units</span></td>
                    <td className="px-6 py-4"><span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${product.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{product.is_active ? 'Active' : 'Inactive'}</span></td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end space-x-2">
                        <button onClick={() => handleToggleActive(product.id)} disabled={actionLoading === product.id} className="p-2 text-gray-500 hover:text-primary-600">{actionLoading === product.id ? <ButtonLoader /> : product.is_active ? <ToggleRight className="w-5 h-5 text-green-600" /> : <ToggleLeft className="w-5 h-5" />}</button>
                        <Link href={`/admin/products/${product.id}/edit`} className="p-2 text-gray-500 hover:text-primary-600"><Edit className="w-5 h-5" /></Link>
                        <button onClick={() => handleDelete(product.id)} disabled={actionLoading === product.id} className="p-2 text-gray-500 hover:text-red-600"><Trash2 className="w-5 h-5" /></button>
                      </div>
                    </td>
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

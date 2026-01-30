'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { adminProductsApi, Product } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { PageLoader, ButtonLoader } from '@/components/LoadingSpinner';

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const { user, isInitialized } = useAuthStore();
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({ name: '', description: '', price: '', stock_qty: '', image_url: '', is_active: true });

  useEffect(() => { if (isInitialized && (!user || user.role !== 'admin')) router.push('/login'); }, [isInitialized, user, router]);

  useEffect(() => {
    if (!user || user.role !== 'admin') return;
    adminProductsApi.get(Number(params.id)).then(res => {
      const p = res.data;
      setProduct(p);
      setFormData({ name: p.name, description: p.description || '', price: (p.price / 100).toFixed(2), stock_qty: p.stock_qty.toString(), image_url: p.image_url || '', is_active: p.is_active });
    }).catch(() => router.push('/admin/products')).finally(() => setIsLoading(false));
  }, [user, params.id, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setIsSaving(true);
    try {
      await adminProductsApi.update(Number(params.id), { name: formData.name, description: formData.description || null, price: Math.round(parseFloat(formData.price) * 100), stock_qty: parseInt(formData.stock_qty), image_url: formData.image_url || null, is_active: formData.is_active });
      router.push('/admin/products');
    } catch (err: any) { setError(err.message); } finally { setIsSaving(false); }
  };

  if (!isInitialized || !user || user.role !== 'admin' || isLoading) return <PageLoader />;
  if (!product) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link href="/admin/products" className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-8"><ArrowLeft className="w-4 h-4 mr-1" /> Back to Products</Link>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Edit Product</h1>

      <div className="card p-6">
        {error && <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-3"><AlertCircle className="w-5 h-5 text-red-500" /><p className="text-sm text-red-700">{error}</p></div>}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Product Name *</label>
            <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="input" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
            <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="input min-h-[100px]" rows={4} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Price ($) *</label>
              <input type="number" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} className="input" step="0.01" min="0.01" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Stock Quantity *</label>
              <input type="number" value={formData.stock_qty} onChange={(e) => setFormData({ ...formData, stock_qty: e.target.value })} className="input" min="0" required />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Image URL</label>
            <input type="url" value={formData.image_url} onChange={(e) => setFormData({ ...formData, image_url: e.target.value })} className="input" placeholder="https://..." />
          </div>
          <div className="flex items-center space-x-3">
            <input type="checkbox" id="is_active" checked={formData.is_active} onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })} className="w-4 h-4 rounded border-gray-300 text-primary-600" />
            <label htmlFor="is_active" className="text-sm text-gray-700">Product is active</label>
          </div>
          <div className="flex items-center space-x-4 pt-4">
            <button type="submit" disabled={isSaving} className="btn-primary py-2.5">{isSaving ? <ButtonLoader /> : 'Save Changes'}</button>
            <Link href="/admin/products" className="btn-outline py-2.5">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}

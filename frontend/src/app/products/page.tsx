'use client';

import { useEffect, useState, useCallback } from 'react';
import { Search, X } from 'lucide-react';
import { productsApi, Product } from '@/lib/api';
import ProductCard from '@/components/ProductCard';
import { PageLoader } from '@/components/LoadingSpinner';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await productsApi.list({ page: currentPage, per_page: 12, search: search || undefined, in_stock: inStockOnly || undefined });
      setProducts(res.data);
      setLastPage(res.meta.last_page);
      setTotal(res.meta.total);
    } finally { setIsLoading(false); }
  }, [currentPage, search, inStockOnly]);

  useEffect(() => { loadProducts(); }, [loadProducts]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Products</h1>
        <p className="mt-2 text-gray-600">Browse our collection of premium products</p>
      </div>

      <div className="mb-8 flex flex-col sm:flex-row gap-4">
        <form onSubmit={(e) => { e.preventDefault(); setCurrentPage(1); loadProducts(); }} className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..." className="input pl-10 pr-10" />
            {search && <button type="button" onClick={() => { setSearch(''); setCurrentPage(1); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"><X className="w-5 h-5" /></button>}
          </div>
        </form>
        <label className="flex items-center space-x-2 cursor-pointer">
          <input type="checkbox" checked={inStockOnly} onChange={(e) => { setInStockOnly(e.target.checked); setCurrentPage(1); }} className="w-4 h-4 rounded border-gray-300 text-primary-600" />
          <span className="text-sm text-gray-700">In stock only</span>
        </label>
      </div>

      {!isLoading && <p className="mb-4 text-sm text-gray-500">Showing {products.length} of {total} products</p>}

      {isLoading ? <PageLoader /> : products.length === 0 ? (
        <div className="text-center py-16">
          <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No products found</h3>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
          {lastPage > 1 && (
            <div className="mt-8 flex items-center justify-center space-x-2">
              <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="btn-outline disabled:opacity-50">Previous</button>
              <span className="px-4 py-2 text-sm text-gray-700">Page {currentPage} of {lastPage}</span>
              <button onClick={() => setCurrentPage(p => Math.min(lastPage, p + 1))} disabled={currentPage === lastPage} className="btn-outline disabled:opacity-50">Next</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

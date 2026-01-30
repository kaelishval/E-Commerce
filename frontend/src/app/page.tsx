'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Truck, Shield, Clock, Star } from 'lucide-react';
import { productsApi, Product } from '@/lib/api';
import ProductCard from '@/components/ProductCard';
import { PageLoader } from '@/components/LoadingSpinner';

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    productsApi.list({ per_page: 4 }).then(res => setProducts(res.data)).finally(() => setIsLoading(false));
  }, []);

  return (
    <div>
      <section className="relative bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
          <div className="max-w-2xl">
            <span className="inline-block px-4 py-1.5 bg-white/10 backdrop-blur rounded-full text-sm font-medium mb-6">New arrivals are here</span>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">Discover Premium Products for Your Lifestyle</h1>
            <p className="text-lg md:text-xl text-primary-100 mb-8">Shop the latest tech, accessories, and gadgets with fast shipping and secure payments.</p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/products" className="inline-flex items-center justify-center px-8 py-4 bg-white text-primary-700 font-semibold rounded-xl hover:bg-gray-100 transition-colors">Shop Now <ArrowRight className="ml-2 w-5 h-5" /></Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[{ icon: Truck, title: 'Free Shipping', desc: 'On orders over $50' }, { icon: Shield, title: 'Secure Payment', desc: '100% secure checkout' }, { icon: Clock, title: 'Fast Delivery', desc: '2-3 business days' }, { icon: Star, title: 'Top Quality', desc: 'Premium products only' }].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center"><Icon className="w-6 h-6 text-primary-600" /></div>
                <div><h3 className="font-semibold text-gray-900">{title}</h3><p className="text-sm text-gray-500">{desc}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div><h2 className="text-3xl font-bold text-gray-900">Featured Products</h2><p className="mt-2 text-gray-600">Discover our most popular items</p></div>
            <Link href="/products" className="hidden sm:inline-flex items-center text-primary-600 font-medium hover:text-primary-700">View All <ArrowRight className="ml-1 w-4 h-4" /></Link>
          </div>
          {isLoading ? <PageLoader /> : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

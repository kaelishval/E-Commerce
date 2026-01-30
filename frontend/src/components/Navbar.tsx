'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingCart, User, LogOut } from 'lucide-react';
import { useAuthStore, useCartStore } from '@/lib/store';
import { useState, useEffect } from 'react';

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout, checkAuth, isInitialized } = useAuthStore();
  const itemCount = useCartStore((state) => state.getItemCount());
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); checkAuth(); }, [checkAuth]);

  const isAdmin = user?.role === 'admin';

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">S</span>
            </div>
            <span className="font-bold text-xl text-gray-900">ShopHub</span>
          </Link>

          <div className="hidden md:flex items-center space-x-8">
            <Link href="/products" className={`text-sm font-medium transition-colors ${pathname === '/products' ? 'text-primary-600' : 'text-gray-600 hover:text-gray-900'}`}>Products</Link>
            {user && !isAdmin && <Link href="/orders" className={`text-sm font-medium transition-colors ${pathname === '/orders' ? 'text-primary-600' : 'text-gray-600 hover:text-gray-900'}`}>Orders</Link>}
            {isAdmin && (
              <>
                <Link href="/admin/products" className={`text-sm font-medium transition-colors ${pathname.startsWith('/admin/products') ? 'text-primary-600' : 'text-gray-600 hover:text-gray-900'}`}>Manage Products</Link>
                <Link href="/admin/orders" className={`text-sm font-medium transition-colors ${pathname.startsWith('/admin/orders') ? 'text-primary-600' : 'text-gray-600 hover:text-gray-900'}`}>Manage Orders</Link>
              </>
            )}
          </div>

          <div className="flex items-center space-x-4">
            {!isAdmin && (
              <Link href="/cart" className="relative p-2 text-gray-600 hover:text-gray-900 transition-colors">
                <ShoppingCart className="w-5 h-5" />
                {mounted && itemCount > 0 && <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary-600 text-white text-xs font-medium rounded-full flex items-center justify-center">{itemCount > 99 ? '99+' : itemCount}</span>}
              </Link>
            )}
            {isInitialized && (
              user ? (
                <div className="flex items-center space-x-3">
                  <div className="hidden sm:flex items-center space-x-2 px-3 py-1.5 bg-gray-100 rounded-full">
                    <User className="w-4 h-4 text-primary-600" />
                    <span className="text-sm font-medium text-gray-700">{user.name}</span>
                    {isAdmin && <span className="px-1.5 py-0.5 bg-primary-100 text-primary-700 text-xs font-medium rounded">Admin</span>}
                  </div>
                  <button onClick={logout} className="p-2 text-gray-600 hover:text-gray-900 transition-colors"><LogOut className="w-5 h-5" /></button>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Link href="/login" className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900">Login</Link>
                  <Link href="/register" className="btn-primary">Sign Up</Link>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

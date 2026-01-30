import { Loader2 } from 'lucide-react';
import { clsx } from 'clsx';

export default function LoadingSpinner({ size = 'md', className }: { size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-8 h-8' };
  return <Loader2 className={clsx('animate-spin text-primary-600', sizes[size], className)} />;
}

export function PageLoader() {
  return <div className="min-h-[400px] flex items-center justify-center"><LoadingSpinner size="lg" /></div>;
}

export function ButtonLoader() {
  return <LoadingSpinner size="sm" className="text-white" />;
}

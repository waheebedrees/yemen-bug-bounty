// components/ProtectedRoute.tsx
'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  redirectTo?: string;
}

export default function ProtectedRoute({
  children,
  requireAuth = true,
  redirectTo = '/auth/login',
}: ProtectedRouteProps) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading) {
      if (requireAuth && !isAuthenticated) {
        if (typeof window !== 'undefined') {
          const target = `${redirectTo}?redirect=${encodeURIComponent(pathname)}`;
          const alreadyOnAuth = window.location.pathname.startsWith('/auth/');
          const alreadyRedirecting = (() => {
            try {
              return sessionStorage.getItem('auth:redirecting') === '1';
            } catch (e) {
              return false;
            }
          })();
          if (!alreadyOnAuth && !alreadyRedirecting && window.location.pathname + window.location.search !== target) {
            try { sessionStorage.setItem('auth:redirecting', '1'); } catch (e) {}
            router.push(target);
          }
        } else {
          router.push(`${redirectTo}?redirect=${encodeURIComponent(pathname)}`);
        }
      }

      if (!requireAuth && isAuthenticated) {
        if (typeof window !== 'undefined') {
          const alreadyRedirecting = (() => {
            try { return sessionStorage.getItem('auth:redirecting') === '1'; } catch (e) { return false; }
          })();
          if (!alreadyRedirecting && window.location.pathname !== '/dashboard') {
            try { sessionStorage.setItem('auth:redirecting', '1'); } catch (e) {}
            router.push('/dashboard');
          }
        } else {
          router.push('/dashboard');
        }
      }
    }
  }, [isAuthenticated, isLoading, requireAuth, router, pathname, redirectTo]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
      </div>
    );
  }

  if (requireAuth && !isAuthenticated) {
    return null; // Will redirect in useEffect
  }

  if (!requireAuth && isAuthenticated) {
    return null; // Will redirect in useEffect
  }

  return <>{children}</>;
}
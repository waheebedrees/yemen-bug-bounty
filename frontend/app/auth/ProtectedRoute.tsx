'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  redirectTo?: string;
}

export default function ProtectedRoute({
  children,
  requireAuth = true,
  redirectTo = '/',
}: ProtectedRouteProps) {
  const router = useRouter();
  const pathname = usePathname();

  const {
    isAuthenticated,
    isLoading,
    isInitialized,
    rehydrated,
    initialize,
  } = useAuthStore();

  // Initialize auth on the client if not already done
  useEffect(() => {
    if (!isInitialized && rehydrated) {
      initialize();
    }
  }, [isInitialized, rehydrated, initialize]);

useEffect(() => {
  if (isInitialized && !isLoading) {
    if (requireAuth && !isAuthenticated) {
      // Avoid redirecting if already on the login page
      if (pathname === redirectTo) return;
      const redirectUrl = `${redirectTo}?redirect=${encodeURIComponent(pathname)}`;
      router.push(redirectUrl);
    } else if (!requireAuth && isAuthenticated) {
      if (pathname === '/dashboard') return;
      router.push('/dashboard');
    }
  }
}, [isInitialized, isLoading, isAuthenticated, requireAuth, router, pathname, redirectTo]);
  // Show a loading indicator while auth state is being determined
  if (isLoading || !isInitialized || !rehydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-black">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-red-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-red-400 font-mono">Initializing security...</p>
        </div>
      </div>
    );
  }

  // Prevent rendering children when a redirect is about to happen
  if (requireAuth && !isAuthenticated) {
    return null; // Will redirect in the useEffect above
  }
  if (!requireAuth && isAuthenticated) {
    return null; // Will redirect in the useEffect above
  }

  return <>{children}</>;
}
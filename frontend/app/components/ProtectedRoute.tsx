'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { UserRole } from '@/types';
import { getDashboardRouteForRole } from '@/lib/roleUtils';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  redirectTo?: string;
  allowedRoles?: UserRole[];
}

export default function ProtectedRoute({
  children,
  requireAuth = true,
  redirectTo = '/auth/login',
  allowedRoles,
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
  if (isLoading || !isInitialized || !rehydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-primary font-mono">Initializing security...</p>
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

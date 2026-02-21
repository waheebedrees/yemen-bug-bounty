'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { UserRole } from '@/types';
import { getDashboardRouteForRole } from '@/lib/roleUtils';

interface RoleGuardProps {
    children: React.ReactNode;
    allowedRoles: UserRole[];
    redirectTo?: string;
}

export default function RoleGuard({
    children,
    allowedRoles,
    redirectTo,
}: RoleGuardProps) {
    const router = useRouter();
    const { user, isAuthenticated, isLoading, isInitialized } = useAuthStore();

    useEffect(() => {
        if (!isLoading && isInitialized) {
            if (!isAuthenticated || !user) {
                // Not authenticated, redirect to login
                router.push('/auth/login');
                return;
            }

            // Check if user's role is allowed
            if (!allowedRoles.includes(user.role)) {
                // Redirect to user's appropriate dashboard or specified route
                const destination = redirectTo || getDashboardRouteForRole(user.role);
                router.push(destination);
            }
        }
    }, [isLoading, isInitialized, isAuthenticated, user, allowedRoles, redirectTo, router]);

    // Show loading state while checking
    if (isLoading || !isInitialized) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-black">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-red-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-red-400 font-mono">Verifying access...</p>
                </div>
            </div>
        );
    }

    // Don't render if not authenticated or wrong role
    if (!isAuthenticated || !user ||  !allowedRoles.includes(user.role)) {
        return null;
    }

    return <>{children}</>;
}

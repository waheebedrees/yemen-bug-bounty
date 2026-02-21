import { UserRole } from '@/types';

/**
 * Get the dashboard route for a specific user role
 */
export function getDashboardRouteForRole(role: UserRole): string {
    const roleRoutes: Record<UserRole, string> = {
        hacker: '/dashboard/hacker',
        institution_admin: '/dashboard/institution',
        platform_admin: '/dashboard/admin',
        moderator: '/dashboard/moderator',
        government_official: '/dashboard/government',
    };

    return roleRoutes[role] || '/dashboard';
}

/**
 * Check if a user role can access a specific route
 */
export function canAccessRoute(userRole: UserRole, route: string): boolean {
    // Public routes accessible to all authenticated users
    const publicRoutes = [
        '/',
        '/dashboard',
        '/auth/profile',
        '/features',
        '/programs',
        '/reports/new',
    ];

    // Check if it's a public route
    if (publicRoutes.some(publicRoute => route === publicRoute || route.startsWith(publicRoute + '/'))) {
        return true;
    }

    // Role-specific route patterns
    const roleRoutePatterns: Record<UserRole, string[]> = {
        hacker: ['/dashboard/hacker'],
        institution_admin: ['/dashboard/institution'],
        platform_admin: ['/dashboard/admin'],
        moderator: ['/dashboard/moderator'],
        government_official: ['/dashboard/government'],
    };

    const allowedPatterns = roleRoutePatterns[userRole] || [];

    return allowedPatterns.some(pattern => route.startsWith(pattern));
}

/**
 * Get role display name in Arabic
 */
export function getRoleDisplayName(role: UserRole): string {
    const roleNames: Record<UserRole, string> = {
        hacker: 'الباحث الأمني',
        institution_admin: 'مدير المؤسسة',
        platform_admin: 'المشرف العام',
        moderator: 'المراجع',
        government_official: 'المسؤول الحكومي',
    };

    return roleNames[role] || role;
}

/**
 * Check if a role has admin privileges
 */
export function isAdminRole(role: UserRole): boolean {
    return role === 'platform_admin';
}

/**
 * Check if a role can moderate content
 */
export function canModerate(role: UserRole): boolean {
    return role === 'moderator' || role === 'platform_admin';
}

/**
 * Get all allowed roles for a route
 */
export function getAllowedRolesForRoute(route: string): UserRole[] | null {
    // null means all authenticated users can access
    if (route.startsWith('/dashboard/hacker')) return ['hacker'];
    if (route.startsWith('/dashboard/institution')) return ['institution_admin'];
    if (route.startsWith('/dashboard/admin')) return ['platform_admin'];
    if (route.startsWith('/dashboard/moderator')) return ['moderator'];
    if (route.startsWith('/dashboard/government')) return ['government_official'];

    // Public authenticated routes
    return null;
}

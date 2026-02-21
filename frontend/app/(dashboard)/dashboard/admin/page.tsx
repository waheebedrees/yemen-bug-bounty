'use client';

import { useAuth } from '@/hooks/useAuth';
import RoleGuard from '@/components/RoleGuard';

import {
    Users, Building, FileText, Shield, Settings,
    TrendingUp, Activity, AlertCircle, CheckCircle, ArrowRight
} from 'lucide-react';
import Link from 'next/link';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function AdminDashboardPage() {
    const { user, isLoading: authLoading } = useAuth();

    if (authLoading) {
        return <LoadingSpinner message="Loading dashboard..." />;
    }

    if (!user) {
        return null;
    }

    // Mock stats - replace with actual API call
    const stats = {
        totalUsers: 0,
        activeInstitutions: 0,
        pendingApprovals: 0,
        totalReports: 0,
        platformHealth: 100,
    };

    return (
        <RoleGuard allowedRoles={['platform_admin']}>
            <>
                <section className="min-h-screen py-8 px-4">
                    {/* Welcome Header */}
                    <div className="mb-8">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                            <div>
                                <h1 className="text-3xl font-bold text-red-500 font-mono tracking-wider mb-2">
                                    PLATFORM ADMIN DASHBOARD
                                </h1>
                                <p className="text-red-300/80 font-mono text-sm">
                                    Welcome back, <span className="text-red-400 font-bold">{user.fullName}</span>
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <div className="bg-black/40 backdrop-blur-md border border-red-900/40 rounded-xl p-6 hover:border-red-500/50 transition-all duration-300 group">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-3 bg-blue-900/20 rounded-lg group-hover:scale-110 transition-transform">
                                    <Users className="w-6 h-6 text-blue-500" />
                                </div>
                                <span className="text-3xl font-bold text-blue-500 font-mono">{stats.totalUsers}</span>
                            </div>
                            <h3 className="text-red-300 font-mono text-sm mb-1">Total Users</h3>
                            <p className="text-red-300/60 font-mono text-xs">
                                Registered users
                            </p>
                        </div>

                        <div className="bg-black/40 backdrop-blur-md border border-red-900/40 rounded-xl p-6 hover:border-red-500/50 transition-all duration-300 group">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-3 bg-green-900/20 rounded-lg group-hover:scale-110 transition-transform">
                                    <Building className="w-6 h-6 text-green-500" />
                                </div>
                                <span className="text-3xl font-bold text-green-500 font-mono">{stats.activeInstitutions}</span>
                            </div>
                            <h3 className="text-red-300 font-mono text-sm mb-1">Institutions</h3>
                            <p className="text-red-300/60 font-mono text-xs">
                                Active organizations
                            </p>
                        </div>

                        <div className="bg-black/40 backdrop-blur-md border border-red-900/40 rounded-xl p-6 hover:border-red-500/50 transition-all duration-300 group">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-3 bg-yellow-900/20 rounded-lg group-hover:scale-110 transition-transform">
                                    <AlertCircle className="w-6 h-6 text-yellow-500" />
                                </div>
                                <span className="text-3xl font-bold text-yellow-500 font-mono">{stats.pendingApprovals}</span>
                            </div>
                            <h3 className="text-red-300 font-mono text-sm mb-1">Pending Approvals</h3>
                            <p className="text-red-300/60 font-mono text-xs">
                                Awaiting review
                            </p>
                        </div>

                        <div className="bg-black/40 backdrop-blur-md border border-red-900/40 rounded-xl p-6 hover:border-red-500/50 transition-all duration-300 group">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-3 bg-purple-900/20 rounded-lg group-hover:scale-110 transition-transform">
                                    <FileText className="w-6 h-6 text-purple-500" />
                                </div>
                                <span className="text-3xl font-bold text-purple-500 font-mono">{stats.totalReports}</span>
                            </div>
                            <h3 className="text-red-300 font-mono text-sm mb-1">Total Reports</h3>
                            <p className="text-red-300/60 font-mono text-xs">
                                Platform-wide
                            </p>
                        </div>
                    </div>

                    {/* System Health */}
                    <div className="mb-8">
                        <div className="bg-black/40 backdrop-blur-md border border-red-900/40 rounded-xl p-6">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-green-900/20 rounded-lg">
                                        <CheckCircle className="w-5 h-5 text-green-500" />
                                    </div>
                                    <h3 className="text-red-400 font-mono text-sm font-bold">SYSTEM HEALTH</h3>
                                </div>
                                <span className="text-2xl font-bold text-green-500 font-mono">{stats.platformHealth}%</span>
                            </div>
                            <div className="h-2 bg-red-900/20 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-green-500 transition-all duration-500"
                                    style={{ width: `${stats.platformHealth}%` }}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="mb-8">
                        <h2 className="text-xl font-bold text-red-400 mb-6 font-mono tracking-wider">QUICK ACTIONS</h2>
                        <div className="grid md:grid-cols-3 gap-6">
                            <Link
                                href="/dashboard/admin/users"
                                className="bg-gradient-to-br from-red-950/50 to-black border border-red-900/40 p-6 rounded-xl hover:border-red-500/50 transition-all duration-300 group"
                            >
                                <div className="p-3 bg-blue-900/20 rounded-lg w-fit mb-4 group-hover:scale-110 transition-transform">
                                    <Users className="w-8 h-8 text-blue-400" />
                                </div>
                                <h3 className="text-red-300 font-bold mb-2 font-mono">Manage Users</h3>
                                <p className="text-red-300/60 text-sm font-mono mb-4">
                                    View and manage platform users
                                </p>
                                <div className="flex items-center text-red-400 font-mono text-sm group-hover:translate-x-2 transition-transform">
                                    Manage <ArrowRight className="w-4 h-4 ml-2" />
                                </div>
                            </Link>

                            <Link
                                href="/dashboard/admin/institutions"
                                className="bg-gradient-to-br from-red-950/50 to-black border border-red-900/40 p-6 rounded-xl hover:border-red-500/50 transition-all duration-300 group"
                            >
                                <div className="p-3 bg-green-900/20 rounded-lg w-fit mb-4 group-hover:scale-110 transition-transform">
                                    <Building className="w-8 h-8 text-green-400" />
                                </div>
                                <h3 className="text-red-300 font-bold mb-2 font-mono">Institutions</h3>
                                <p className="text-red-300/60 text-sm font-mono mb-4">
                                    Approve and manage institutions
                                </p>
                                <div className="flex items-center text-red-400 font-mono text-sm group-hover:translate-x-2 transition-transform">
                                    View <ArrowRight className="w-4 h-4 ml-2" />
                                </div>
                            </Link>

                            <Link
                                href="/dashboard/admin/settings"
                                className="bg-gradient-to-br from-red-950/50 to-black border border-red-900/40 p-6 rounded-xl hover:border-red-500/50 transition-all duration-300 group"
                            >
                                <div className="p-3 bg-purple-900/20 rounded-lg w-fit mb-4 group-hover:scale-110 transition-transform">
                                    <Settings className="w-8 h-8 text-purple-400" />
                                </div>
                                <h3 className="text-red-300 font-bold mb-2 font-mono">Platform Settings</h3>
                                <p className="text-red-300/60 text-sm font-mono mb-4">
                                    Configure platform settings
                                </p>
                                <div className="flex items-center text-red-400 font-mono text-sm group-hover:translate-x-2 transition-transform">
                                    Configure <ArrowRight className="w-4 h-4 ml-2" />
                                </div>
                            </Link>
                        </div>
                    </div>

                    {/* Recent Activity */}
                    <div className="bg-black/40 backdrop-blur-md border border-red-900/40 rounded-xl p-6">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <Activity className="w-5 h-5 text-red-400" />
                                <h2 className="text-xl font-bold text-red-400 font-mono tracking-wider">RECENT ACTIVITY</h2>
                            </div>
                        </div>

                        <div className="text-center py-12">
                            <div className="w-16 h-16 bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Activity className="w-8 h-8 text-red-400" />
                            </div>
                            <h3 className="text-red-400 font-mono font-bold mb-2">No Recent Activity</h3>
                            <p className="text-red-300/60 font-mono text-sm">
                                Platform activity will appear here
                            </p>
                        </div>
                    </div>
                </section>
            </>
        </RoleGuard>
    );
}

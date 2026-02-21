'use client';

import { useAuth } from '@/hooks/useAuth';
import RoleGuard from '@/components/RoleGuard';

import {
    FileText, Building, DollarSign, Users, BarChart,
    TrendingUp, Shield, AlertTriangle, Clock, ArrowRight,
    Plus, Settings, Activity
} from 'lucide-react';
import Link from 'next/link';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function InstitutionDashboardPage() {
    const { user, isLoading: authLoading } = useAuth();

    if (authLoading) {
        return <LoadingSpinner message="Loading dashboard..." />;
    }

    if (!user || user.role) {
        return null;
    }

    // Mock stats - replace with actual API call
    const stats = {
        totalReports: 0,
        pendingReports: 0,
        resolvedReports: 0,
        activePrograms: 0,
        totalBountiesPaid: 0,
        teamMembers: 0,
    };

    return (
        <RoleGuard allowedRoles={['institution_admin']}>
            <>
                <section className="container mx-auto max-w-6xl">
                    {/* Welcome Header */}
                    <div className="mb-8">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                            <div>
                                <h1 className="text-3xl font-bold text-red-500 font-mono tracking-wider mb-2">
                                    INSTITUTION DASHBOARD
                                </h1>
                                <p className="text-red-300/80 font-mono text-sm">
                                    Welcome back, <span className="text-red-400 font-bold">{user.fullName}</span>
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                <Link
                                    href="/dashboard/institution/programs/new"
                                    className="px-4 py-2.5 bg-gradient-to-r from-red-700 to-red-900 hover:from-red-600 hover:to-red-800 text-white font-mono text-sm rounded-lg transition-all duration-300 flex items-center gap-2 shadow-lg shadow-red-900/20"
                                >
                                    <Plus className="w-4 h-4" />
                                    CREATE PROGRAM
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                        <div className="bg-black/40 backdrop-blur-md border border-red-900/40 rounded-xl p-6 hover:border-red-500/50 transition-all duration-300 group">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-3 bg-blue-900/20 rounded-lg group-hover:scale-110 transition-transform">
                                    <FileText className="w-6 h-6 text-blue-500" />
                                </div>
                                <span className="text-3xl font-bold text-blue-500 font-mono">{stats.totalReports}</span>
                            </div>
                            <h3 className="text-red-300 font-mono text-sm mb-1">Total Reports</h3>
                            <p className="text-red-300/60 font-mono text-xs">
                                {stats.pendingReports} pending review
                            </p>
                        </div>

                        <div className="bg-black/40 backdrop-blur-md border border-red-900/40 rounded-xl p-6 hover:border-red-500/50 transition-all duration-300 group">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-3 bg-green-900/20 rounded-lg group-hover:scale-110 transition-transform">
                                    <Shield className="w-6 h-6 text-green-500" />
                                </div>
                                <span className="text-3xl font-bold text-green-500 font-mono">{stats.activePrograms}</span>
                            </div>
                            <h3 className="text-red-300 font-mono text-sm mb-1">Active Programs</h3>
                            <p className="text-red-300/60 font-mono text-xs">
                                Bug bounty programs
                            </p>
                        </div>

                        <div className="bg-black/40 backdrop-blur-md border border-red-900/40 rounded-xl p-6 hover:border-red-500/50 transition-all duration-300 group">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-3 bg-yellow-900/20 rounded-lg group-hover:scale-110 transition-transform">
                                    <DollarSign className="w-6 h-6 text-yellow-500" />
                                </div>
                                <span className="text-3xl font-bold text-yellow-500 font-mono">
                                    ${stats.totalBountiesPaid.toLocaleString()}
                                </span>
                            </div>
                            <h3 className="text-red-300 font-mono text-sm mb-1">Bounties Paid</h3>
                            <p className="text-red-300/60 font-mono text-xs">
                                Total rewards distributed
                            </p>
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="mb-8">
                        <h2 className="text-xl font-bold text-red-400 mb-6 font-mono tracking-wider">QUICK ACTIONS</h2>
                        <div className="grid md:grid-cols-3 gap-6">
                            <Link
                                href="/dashboard/institution/reports"
                                className="bg-gradient-to-br from-red-950/50 to-black border border-red-900/40 p-6 rounded-xl hover:border-red-500/50 transition-all duration-300 group"
                            >
                                <div className="p-3 bg-blue-900/20 rounded-lg w-fit mb-4 group-hover:scale-110 transition-transform">
                                    <FileText className="w-8 h-8 text-blue-400" />
                                </div>
                                <h3 className="text-red-300 font-bold mb-2 font-mono">Review Reports</h3>
                                <p className="text-red-300/60 text-sm font-mono mb-4">
                                    Manage incoming vulnerability reports
                                </p>
                                <div className="flex items-center text-red-400 font-mono text-sm group-hover:translate-x-2 transition-transform">
                                    View Reports <ArrowRight className="w-4 h-4 ml-2" />
                                </div>
                            </Link>

                            <Link
                                href="/dashboard/institution/programs"
                                className="bg-gradient-to-br from-red-950/50 to-black border border-red-900/40 p-6 rounded-xl hover:border-red-500/50 transition-all duration-300 group"
                            >
                                <div className="p-3 bg-green-900/20 rounded-lg w-fit mb-4 group-hover:scale-110 transition-transform">
                                    <Shield className="w-8 h-8 text-green-400" />
                                </div>
                                <h3 className="text-red-300 font-bold mb-2 font-mono">Manage Programs</h3>
                                <p className="text-red-300/60 text-sm font-mono mb-4">
                                    Configure your bug bounty programs
                                </p>
                                <div className="flex items-center text-red-400 font-mono text-sm group-hover:translate-x-2 transition-transform">
                                    Manage <ArrowRight className="w-4 h-4 ml-2" />
                                </div>
                            </Link>

                            <Link
                                href="/dashboard/institution/analytics"
                                className="bg-gradient-to-br from-red-950/50 to-black border border-red-900/40 p-6 rounded-xl hover:border-red-500/50 transition-all duration-300 group"
                            >
                                <div className="p-3 bg-purple-900/20 rounded-lg w-fit mb-4 group-hover:scale-110 transition-transform">
                                    <BarChart className="w-8 h-8 text-purple-400" />
                                </div>
                                <h3 className="text-red-300 font-bold mb-2 font-mono">View Analytics</h3>
                                <p className="text-red-300/60 text-sm font-mono mb-4">
                                    Track program performance metrics
                                </p>
                                <div className="flex items-center text-red-400 font-mono text-sm group-hover:translate-x-2 transition-transform">
                                    View Stats <ArrowRight className="w-4 h-4 ml-2" />
                                </div>
                            </Link>
                        </div>
                    </div>

                    {/* Recent Activity */}
                    <div className="bg-black/40 backdrop-blur-md border border-red-900/40 rounded-xl p-6">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <Activity className="w-5 h-5 text-red-400" />
                                <h2 className="text-xl font-bold text-red-400 font-mono tracking-wider">RECENT REPORTS</h2>
                            </div>
                            <Link
                                href="/dashboard/institution/reports"
                                className="text-red-400 hover:text-red-300 font-mono text-sm transition-colors flex items-center gap-2"
                            >
                                VIEW ALL <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>

                        <div className="text-center py-12">
                            <div className="w-16 h-16 bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                                <FileText className="w-8 h-8 text-red-400" />
                            </div>
                            <h3 className="text-red-400 font-mono font-bold mb-2">No Recent Reports</h3>
                            <p className="text-red-300/60 font-mono text-sm">
                                Recent vulnerability reports will appear here
                            </p>
                        </div>
                    </div>
                </section>
            </>
        </RoleGuard>
    );
}

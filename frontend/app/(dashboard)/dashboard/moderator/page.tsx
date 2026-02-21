'use client';

import { useAuth } from '@/hooks/useAuth';
import RoleGuard from '@/components/RoleGuard';

import {
    FileText, AlertTriangle, Flag, CheckCircle,
    Clock, Activity, ArrowRight, Shield
} from 'lucide-react';
import Link from 'next/link';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function ModeratorDashboardPage() {
    const { user, isLoading: authLoading } = useAuth();

    if (authLoading) {
        return <LoadingSpinner message="Loading dashboard..." />;
    }

    if (!user) {
        return null;
    }

    // Mock stats - replace with actual API call
    const stats = {
        pendingReviews: 0,
        activeDisputes: 0,
        flaggedContent: 0,
        reviewedToday: 0,
    };

    return (
        <RoleGuard allowedRoles={['moderator']}>
            <>
                <section className="min-h-screen py-8 px-4">
                    {/* Welcome Header */}
                    <div className="mb-8">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                            <div>
                                <h1 className="text-3xl font-bold text-red-500 font-mono tracking-wider mb-2">
                                    MODERATOR DASHBOARD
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
                                <div className="p-3 bg-yellow-900/20 rounded-lg group-hover:scale-110 transition-transform">
                                    <Clock className="w-6 h-6 text-yellow-500" />
                                </div>
                                <span className="text-3xl font-bold text-yellow-500 font-mono">{stats.pendingReviews}</span>
                            </div>
                            <h3 className="text-red-300 font-mono text-sm mb-1">Pending Reviews</h3>
                            <p className="text-red-300/60 font-mono text-xs">
                                Awaiting moderation
                            </p>
                        </div>

                        <div className="bg-black/40 backdrop-blur-md border border-red-900/40 rounded-xl p-6 hover:border-red-500/50 transition-all duration-300 group">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-3 bg-red-900/20 rounded-lg group-hover:scale-110 transition-transform">
                                    <AlertTriangle className="w-6 h-6 text-red-500" />
                                </div>
                                <span className="text-3xl font-bold text-red-500 font-mono">{stats.activeDisputes}</span>
                            </div>
                            <h3 className="text-red-300 font-mono text-sm mb-1">Active Disputes</h3>
                            <p className="text-red-300/60 font-mono text-xs">
                                Require resolution
                            </p>
                        </div>

                        <div className="bg-black/40 backdrop-blur-md border border-red-900/40 rounded-xl p-6 hover:border-red-500/50 transition-all duration-300 group">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-3 bg-orange-900/20 rounded-lg group-hover:scale-110 transition-transform">
                                    <Flag className="w-6 h-6 text-orange-500" />
                                </div>
                                <span className="text-3xl font-bold text-orange-500 font-mono">{stats.flaggedContent}</span>
                            </div>
                            <h3 className="text-red-300 font-mono text-sm mb-1">Flagged Content</h3>
                            <p className="text-red-300/60 font-mono text-xs">
                                Needs attention
                            </p>
                        </div>

                        <div className="bg-black/40 backdrop-blur-md border border-red-900/40 rounded-xl p-6 hover:border-red-500/50 transition-all duration-300 group">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-3 bg-green-900/20 rounded-lg group-hover:scale-110 transition-transform">
                                    <CheckCircle className="w-6 h-6 text-green-500" />
                                </div>
                                <span className="text-3xl font-bold text-green-500 font-mono">{stats.reviewedToday}</span>
                            </div>
                            <h3 className="text-red-300 font-mono text-sm mb-1">Reviewed Today</h3>
                            <p className="text-red-300/60 font-mono text-xs">
                                Completed reviews
                            </p>
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="mb-8">
                        <h2 className="text-xl font-bold text-red-400 mb-6 font-mono tracking-wider">QUICK ACTIONS</h2>
                        <div className="grid md:grid-cols-3 gap-6">
                            <Link
                                href="/dashboard/moderator/reports"
                                className="bg-gradient-to-br from-red-950/50 to-black border border-red-900/40 p-6 rounded-xl hover:border-red-500/50 transition-all duration-300 group"
                            >
                                <div className="p-3 bg-blue-900/20 rounded-lg w-fit mb-4 group-hover:scale-110 transition-transform">
                                    <FileText className="w-8 h-8 text-blue-400" />
                                </div>
                                <h3 className="text-red-300 font-bold mb-2 font-mono">Review Reports</h3>
                                <p className="text-red-300/60 text-sm font-mono mb-4">
                                    Moderate pending vulnerability reports
                                </p>
                                <div className="flex items-center text-red-400 font-mono text-sm group-hover:translate-x-2 transition-transform">
                                    Review <ArrowRight className="w-4 h-4 ml-2" />
                                </div>
                            </Link>

                            <Link
                                href="/dashboard/moderator/disputes"
                                className="bg-gradient-to-br from-red-950/50 to-black border border-red-900/40 p-6 rounded-xl hover:border-red-500/50 transition-all duration-300 group"
                            >
                                <div className="p-3 bg-red-900/20 rounded-lg w-fit mb-4 group-hover:scale-110 transition-transform">
                                    <AlertTriangle className="w-8 h-8 text-red-400" />
                                </div>
                                <h3 className="text-red-300 font-bold mb-2 font-mono">Resolve Disputes</h3>
                                <p className="text-red-300/60 text-sm font-mono mb-4">
                                    Handle conflicts and disagreements
                                </p>
                                <div className="flex items-center text-red-400 font-mono text-sm group-hover:translate-x-2 transition-transform">
                                    Resolve <ArrowRight className="w-4 h-4 ml-2" />
                                </div>
                            </Link>

                            <Link
                                href="/dashboard/moderator/sensitive"
                                className="bg-gradient-to-br from-red-950/50 to-black border border-red-900/40 p-6 rounded-xl hover:border-red-500/50 transition-all duration-300 group"
                            >
                                <div className="p-3 bg-orange-900/20 rounded-lg w-fit mb-4 group-hover:scale-110 transition-transform">
                                    <Flag className="w-8 h-8 text-orange-400" />
                                </div>
                                <h3 className="text-red-300 font-bold mb-2 font-mono">Flagged Content</h3>
                                <p className="text-red-300/60 text-sm font-mono mb-4">
                                    Review sensitive or flagged content
                                </p>
                                <div className="flex items-center text-red-400 font-mono text-sm group-hover:translate-x-2 transition-transform">
                                    Review <ArrowRight className="w-4 h-4 ml-2" />
                                </div>
                            </Link>
                        </div>
                    </div>

                    {/* Recent Activity */}
                    <div className="bg-black/40 backdrop-blur-md border border-red-900/40 rounded-xl p-6">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <Activity className="w-5 h-5 text-red-400" />
                                <h2 className="text-xl font-bold text-red-400 font-mono tracking-wider">RECENT MODERATION</h2>
                            </div>
                        </div>

                        <div className="text-center py-12">
                            <div className="w-16 h-16 bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Shield className="w-8 h-8 text-red-400" />
                            </div>
                            <h3 className="text-red-400 font-mono font-bold mb-2">No Recent Activity</h3>
                            <p className="text-red-300/60 font-mono text-sm">
                                Your moderation activity will appear here
                            </p>
                        </div>
                    </div>
                </section>
            </>
        </RoleGuard>
    );
}

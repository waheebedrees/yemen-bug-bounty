'use client';

import { useAuth } from '@/hooks/useAuth';
import RoleGuard from '@/components/RoleGuard';

import {
    Shield, AlertTriangle, FileText, Building,
    TrendingUp, Activity, ArrowRight, Flag
} from 'lucide-react';
import Link from 'next/link';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function GovernmentDashboardPage() {
    const { user, isLoading: authLoading } = useAuth();

    if (authLoading) {
        return <LoadingSpinner message="Loading dashboard..." />;
    }

    if (!user) {
        return null;
    }

    // Mock stats - replace with actual API call
    const stats = {
        criticalInfrastructure: 0,
        nationalSecurity: 0,
        complianceScore: 100,
        governmentInstitutions: 0,
    };

    return (
        <RoleGuard allowedRoles={['government_official']}>
            <>
                <section className="min-h-screen py-8 px-4">
                    {/* Welcome Header */}
                    <div className="mb-8">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                            <div>
                                <h1 className="text-3xl font-bold text-red-500 font-mono tracking-wider mb-2">
                                    GOVERNMENT DASHBOARD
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
                                <div className="p-3 bg-red-900/20 rounded-lg group-hover:scale-110 transition-transform">
                                    <AlertTriangle className="w-6 h-6 text-red-500" />
                                </div>
                                <span className="text-3xl font-bold text-red-500 font-mono">{stats.criticalInfrastructure}</span>
                            </div>
                            <h3 className="text-red-300 font-mono text-sm mb-1">Critical Infrastructure</h3>
                            <p className="text-red-300/60 font-mono text-xs">
                                High priority reports
                            </p>
                        </div>

                        <div className="bg-black/40 backdrop-blur-md border border-red-900/40 rounded-xl p-6 hover:border-red-500/50 transition-all duration-300 group">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-3 bg-orange-900/20 rounded-lg group-hover:scale-110 transition-transform">
                                    <Flag className="w-6 h-6 text-orange-500" />
                                </div>
                                <span className="text-3xl font-bold text-orange-500 font-mono">{stats.nationalSecurity}</span>
                            </div>
                            <h3 className="text-red-300 font-mono text-sm mb-1">National Security</h3>
                            <p className="text-red-300/60 font-mono text-xs">
                                Security alerts
                            </p>
                        </div>

                        <div className="bg-black/40 backdrop-blur-md border border-red-900/40 rounded-xl p-6 hover:border-red-500/50 transition-all duration-300 group">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-3 bg-green-900/20 rounded-lg group-hover:scale-110 transition-transform">
                                    <TrendingUp className="w-6 h-6 text-green-500" />
                                </div>
                                <span className="text-3xl font-bold text-green-500 font-mono">{stats.complianceScore}%</span>
                            </div>
                            <h3 className="text-red-300 font-mono text-sm mb-1">Compliance Score</h3>
                            <p className="text-red-300/60 font-mono text-xs">
                                Overall compliance
                            </p>
                        </div>

                        <div className="bg-black/40 backdrop-blur-md border border-red-900/40 rounded-xl p-6 hover:border-red-500/50 transition-all duration-300 group">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-3 bg-blue-900/20 rounded-lg group-hover:scale-110 transition-transform">
                                    <Building className="w-6 h-6 text-blue-500" />
                                </div>
                                <span className="text-3xl font-bold text-blue-500 font-mono">{stats.governmentInstitutions}</span>
                            </div>
                            <h3 className="text-red-300 font-mono text-sm mb-1">Gov Institutions</h3>
                            <p className="text-red-300/60 font-mono text-xs">
                                Under oversight
                            </p>
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="mb-8">
                        <h2 className="text-xl font-bold text-red-400 mb-6 font-mono tracking-wider">QUICK ACTIONS</h2>
                        <div className="grid md:grid-cols-3 gap-6">
                            <Link
                                href="/dashboard/government/critical"
                                className="bg-gradient-to-br from-red-950/50 to-black border border-red-900/40 p-6 rounded-xl hover:border-red-500/50 transition-all duration-300 group"
                            >
                                <div className="p-3 bg-red-900/20 rounded-lg w-fit mb-4 group-hover:scale-110 transition-transform">
                                    <AlertTriangle className="w-8 h-8 text-red-400" />
                                </div>
                                <h3 className="text-red-300 font-bold mb-2 font-mono">Critical Reports</h3>
                                <p className="text-red-300/60 text-sm font-mono mb-4">
                                    Review critical infrastructure reports
                                </p>
                                <div className="flex items-center text-red-400 font-mono text-sm group-hover:translate-x-2 transition-transform">
                                    Review <ArrowRight className="w-4 h-4 ml-2" />
                                </div>
                            </Link>

                            <Link
                                href="/dashboard/government/compliance"
                                className="bg-gradient-to-br from-red-950/50 to-black border border-red-900/40 p-6 rounded-xl hover:border-red-500/50 transition-all duration-300 group"
                            >
                                <div className="p-3 bg-green-900/20 rounded-lg w-fit mb-4 group-hover:scale-110 transition-transform">
                                    <Shield className="w-8 h-8 text-green-400" />
                                </div>
                                <h3 className="text-red-300 font-bold mb-2 font-mono">Compliance Overview</h3>
                                <p className="text-red-300/60 text-sm font-mono mb-4">
                                    Monitor regulatory compliance
                                </p>
                                <div className="flex items-center text-red-400 font-mono text-sm group-hover:translate-x-2 transition-transform">
                                    View <ArrowRight className="w-4 h-4 ml-2" />
                                </div>
                            </Link>

                            <Link
                                href="/dashboard/government/institutions"
                                className="bg-gradient-to-br from-red-950/50 to-black border border-red-900/40 p-6 rounded-xl hover:border-red-500/50 transition-all duration-300 group"
                            >
                                <div className="p-3 bg-blue-900/20 rounded-lg w-fit mb-4 group-hover:scale-110 transition-transform">
                                    <Building className="w-8 h-8 text-blue-400" />
                                </div>
                                <h3 className="text-red-300 font-bold mb-2 font-mono">Institutions</h3>
                                <p className="text-red-300/60 text-sm font-mono mb-4">
                                    Manage government institutions
                                </p>
                                <div className="flex items-center text-red-400 font-mono text-sm group-hover:translate-x-2 transition-transform">
                                    Manage <ArrowRight className="w-4 h-4 ml-2" />
                                </div>
                            </Link>
                        </div>
                    </div>

                    {/* Recent Activity */}
                    <div className="bg-black/40 backdrop-blur-md border border-red-900/40 rounded-xl p-6">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <Activity className="w-5 h-5 text-red-400" />
                                <h2 className="text-xl font-bold text-red-400 font-mono tracking-wider">RECENT ALERTS</h2>
                            </div>
                        </div>

                        <div className="text-center py-12">
                            <div className="w-16 h-16 bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Shield className="w-8 h-8 text-red-400" />
                            </div>
                            <h3 className="text-red-400 font-mono font-bold mb-2">No Recent Alerts</h3>
                            <p className="text-red-300/60 font-mono text-sm">
                                Security alerts and notifications will appear here
                            </p>
                        </div>
                    </div>
                </section>
            </>
        </RoleGuard>
    );
}

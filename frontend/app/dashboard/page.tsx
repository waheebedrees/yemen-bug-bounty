'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useUserProfile } from '@/hooks/useUserProfile';
import Layout from '../components/Layout';
import {
    BarChart3, FileText, AlertTriangle, CheckCircle, Clock,
    TrendingUp, DollarSign, Award, Shield, Target, ArrowRight,
    Plus, Bell, Activity
} from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
    const router = useRouter();
    const { user, isAuthenticated, isLoading: authLoading } = useAuth();
    const { userStats, isLoading: statsLoading, refreshStats } = useUserProfile();

    useEffect(() => {
        if (!authLoading && !isAuthenticated) {
            router.push('/auth/login');
        }
    }, [isAuthenticated, authLoading, router]);


    if (authLoading || !user) {
        return (
            <Layout showFooter={false} showNav={false}>
                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center">
                        <div className="w-12 h-12 border-4 border-red-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-red-400 font-mono">...</p>
                    </div>
                </div>
            </Layout>
        );
    }

    const stats = userStats || {
        totalReports: 0,
        acceptedReports: 0,
        pendingReports: 0,
        rejectedReports: 0,
        totalEarnings: 0,
        totalBounties: 0,
        successRate: 0,
        rank: null
    };

    return (
        <Layout showNav maxWidth="container">
            <section className="min-h-screen py-8 px-4">
                {/* Welcome Header */}
                <div className="mb-8">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold text-red-500 font-mono tracking-wider mb-2">
                                RESEARCHER DASHBOARD
                            </h1>
                            <p className="text-red-300/80 font-mono text-sm">
                                Welcome back, <span className="text-red-400 font-bold">{user.firstName} {user.lastName}</span>
                            </p>
                        </div>
                        <div className="flex items-center gap-3">
                            <Link
                                href="/reports/new"
                                className="px-4 py-2.5 bg-gradient-to-r from-red-700 to-red-900 hover:from-red-600 hover:to-red-800 text-white font-mono text-sm rounded-lg transition-all duration-300 flex items-center gap-2 shadow-lg shadow-red-900/20"
                            >
                                <Plus className="w-4 h-4" />
                                SUBMIT REPORT
                            </Link>
                            <button className="p-2.5 hover:bg-red-900/30 rounded-lg transition-colors relative">
                                <Bell className="w-5 h-5 text-red-400" />
                                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {/* Total Reports */}
                    <div className="bg-black/40 backdrop-blur-md border border-red-900/40 rounded-xl p-6 hover:border-red-500/50 transition-all duration-300 group">
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-3 bg-blue-900/20 rounded-lg group-hover:scale-110 transition-transform">
                                <FileText className="w-6 h-6 text-blue-500" />
                            </div>
                            <span className="text-3xl font-bold text-blue-500 font-mono">{stats.totalReports}</span>
                        </div>
                        <h3 className="text-red-300 font-mono text-sm mb-1">Total Reports</h3>
                        <p className="text-red-300/60 font-mono text-xs">
                            {stats.acceptedReports} accepted
                        </p>
                    </div>

                    {/* Success Rate */}
                    <div className="bg-black/40 backdrop-blur-md border border-red-900/40 rounded-xl p-6 hover:border-red-500/50 transition-all duration-300 group">
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-3 bg-green-900/20 rounded-lg group-hover:scale-110 transition-transform">
                                <TrendingUp className="w-6 h-6 text-green-500" />
                            </div>
                            <span className="text-3xl font-bold text-green-500 font-mono">
                                {stats.successRate}%
                            </span>
                        </div>
                        <h3 className="text-red-300 font-mono text-sm mb-1">Success Rate</h3>
                        <p className="text-red-300/60 font-mono text-xs">
                            Acceptance rate
                        </p>
                    </div>

                    {/* Total Earnings */}
                    <div className="bg-black/40 backdrop-blur-md border border-red-900/40 rounded-xl p-6 hover:border-red-500/50 transition-all duration-300 group">
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-3 bg-yellow-900/20 rounded-lg group-hover:scale-110 transition-transform">
                                <DollarSign className="w-6 h-6 text-yellow-500" />
                            </div>
                            <span className="text-3xl font-bold text-yellow-500 font-mono">
                                  ${stats?.totalEarnings?.toLocaleString() ?? '0'}

                            </span>
                        </div>
                        <h3 className="text-red-300 font-mono text-sm mb-1">Total Earnings</h3>
                        <p className="text-red-300/60 font-mono text-xs">
                            {stats.totalBounties} bounties
                        </p>
                    </div>

                    {/* Global Rank */}
                    <div className="bg-black/40 backdrop-blur-md border border-red-900/40 rounded-xl p-6 hover:border-red-500/50 transition-all duration-300 group">
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-3 bg-purple-900/20 rounded-lg group-hover:scale-110 transition-transform">
                                <Award className="w-6 h-6 text-purple-500" />
                            </div>
                            <span className="text-3xl font-bold text-purple-500 font-mono">
                                {stats.rank ? `#${stats.rank}` : 'N/A'}
                            </span>
                        </div>
                        <h3 className="text-red-300 font-mono text-sm mb-1">Global Rank</h3>
                        <p className="text-red-300/60 font-mono text-xs">
                            Leaderboard position
                        </p>
                    </div>
                </div>

                {/* Report Status Breakdown */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-black/40 backdrop-blur-md border border-red-900/40 rounded-xl p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-green-900/20 rounded-lg">
                                <CheckCircle className="w-5 h-5 text-green-500" />
                            </div>
                            <h3 className="text-red-400 font-mono text-sm font-bold">ACCEPTED</h3>
                        </div>
                        <div className="text-4xl font-bold text-green-500 font-mono mb-3">
                            {stats.acceptedReports}
                        </div>
                        <div className="h-2 bg-red-900/20 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-green-500 transition-all duration-500"
                                style={{ width: `${stats.totalReports ? (stats.acceptedReports / stats.totalReports) * 100 : 0}%` }}
                            />
                        </div>
                    </div>

                    <div className="bg-black/40 backdrop-blur-md border border-red-900/40 rounded-xl p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-yellow-900/20 rounded-lg">
                                <Clock className="w-5 h-5 text-yellow-500" />
                            </div>
                            <h3 className="text-red-400 font-mono text-sm font-bold">PENDING</h3>
                        </div>
                        <div className="text-4xl font-bold text-yellow-500 font-mono mb-3">
                            {stats.pendingReports}
                        </div>
                        <div className="h-2 bg-red-900/20 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-yellow-500 transition-all duration-500"
                                style={{ width: `${stats.totalReports ? (stats.pendingReports / stats.totalReports) * 100 : 0}%` }}
                            />
                        </div>
                    </div>

                    <div className="bg-black/40 backdrop-blur-md border border-red-900/40 rounded-xl p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-red-900/20 rounded-lg">
                                <AlertTriangle className="w-5 h-5 text-red-500" />
                            </div>
                            <h3 className="text-red-400 font-mono text-sm font-bold">REJECTED</h3>
                        </div>
                        <div className="text-4xl font-bold text-red-500 font-mono mb-3">
                            {stats.rejectedReports}
                        </div>
                        <div className="h-2 bg-red-900/20 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-red-500 transition-all duration-500"
                                style={{ width: `${stats.totalReports ? (stats.rejectedReports / stats.totalReports) * 100 : 0}%` }}
                            />
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="mb-8">
                    <h2 className="text-xl font-bold text-red-400 mb-6 font-mono tracking-wider">QUICK ACTIONS</h2>
                    <div className="grid md:grid-cols-3 gap-6">
                        <Link
                            href="/reports/new"
                            className="bg-gradient-to-br from-red-950/50 to-black border border-red-900/40 p-6 rounded-xl hover:border-red-500/50 transition-all duration-300 group"
                        >
                            <div className="p-3 bg-red-900/20 rounded-lg w-fit mb-4 group-hover:scale-110 transition-transform">
                                <FileText className="w-8 h-8 text-red-400" />
                            </div>
                            <h3 className="text-red-300 font-bold mb-2 font-mono">Submit New Report</h3>
                            <p className="text-red-300/60 text-sm font-mono mb-4">
                                Report a new vulnerability finding
                            </p>
                            <div className="flex items-center text-red-400 font-mono text-sm group-hover:translate-x-2 transition-transform">
                                Get Started <ArrowRight className="w-4 h-4 ml-2" />
                            </div>
                        </Link>

                        <Link
                            href="/programs"
                            className="bg-gradient-to-br from-red-950/50 to-black border border-red-900/40 p-6 rounded-xl hover:border-red-500/50 transition-all duration-300 group"
                        >
                            <div className="p-3 bg-blue-900/20 rounded-lg w-fit mb-4 group-hover:scale-110 transition-transform">
                                <Target className="w-8 h-8 text-blue-400" />
                            </div>
                            <h3 className="text-red-300 font-bold mb-2 font-mono">Browse Programs</h3>
                            <p className="text-red-300/60 text-sm font-mono mb-4">
                                Explore available bug bounty programs
                            </p>
                            <div className="flex items-center text-red-400 font-mono text-sm group-hover:translate-x-2 transition-transform">
                                View Programs <ArrowRight className="w-4 h-4 ml-2" />
                            </div>
                        </Link>

                        <Link
                            href="/auth/profile"
                            className="bg-gradient-to-br from-red-950/50 to-black border border-red-900/40 p-6 rounded-xl hover:border-red-500/50 transition-all duration-300 group"
                        >
                            <div className="p-3 bg-purple-900/20 rounded-lg w-fit mb-4 group-hover:scale-110 transition-transform">
                                <Shield className="w-8 h-8 text-purple-400" />
                            </div>
                            <h3 className="text-red-300 font-bold mb-2 font-mono">Update Profile</h3>
                            <p className="text-red-300/60 text-sm font-mono mb-4">
                                Manage your account and security
                            </p>
                            <div className="flex items-center text-red-400 font-mono text-sm group-hover:translate-x-2 transition-transform">
                                Go to Profile <ArrowRight className="w-4 h-4 ml-2" />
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
                        <Link
                            href="/reports"
                            className="text-red-400 hover:text-red-300 font-mono text-sm transition-colors flex items-center gap-2"
                        >
                            VIEW ALL <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>

                    {stats.totalReports === 0 ? (
                        <div className="text-center py-12">
                            <div className="w-16 h-16 bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                                <FileText className="w-8 h-8 text-red-400" />
                            </div>
                            <h3 className="text-red-400 font-mono font-bold mb-2">No Reports Yet</h3>
                            <p className="text-red-300/60 font-mono text-sm mb-6">
                                Start by submitting your first vulnerability report
                            </p>
                            <Link
                                href="/reports/new"
                                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-red-700 to-red-900 hover:from-red-600 hover:to-red-800 text-white font-mono text-sm rounded-lg transition-all duration-300"
                            >
                                <Plus className="w-4 h-4" />
                                SUBMIT FIRST REPORT
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            <p className="text-red-300/60 font-mono text-sm text-center py-8">
                                Recent activity will appear here
                            </p>
                        </div>
                    )}
                </div>
            </section>
        </Layout>
    );
}
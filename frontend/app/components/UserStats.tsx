'use client';

import { useUserProfile } from '@/hooks/useUserProfile';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, FileText, DollarSign, Target, Award, BarChart3 } from 'lucide-react';

export default function UserStats() {
    const { userStats, isLoading } = useUserProfile();

    if (isLoading || !userStats) {
        return (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {[...Array(4)].map((_, i) => (
                    <Card key={i} className="bg-black/40 border-red-900/50 animate-pulse">
                        <CardHeader className="pb-2">
                            <div className="h-4 bg-red-900/20 rounded w-20"></div>
                        </CardHeader>
                        <CardContent>
                            <div className="h-8 bg-red-900/20 rounded w-16 mb-2"></div>
                            <div className="h-3 bg-red-900/20 rounded w-24"></div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        );
    }

    const stats = [
        {
            title: 'Total Reports',
            value: userStats.totalReports,
            description: `${userStats.acceptedReports} accepted`,
            icon: FileText,
            color: 'text-blue-500',
            bgColor: 'bg-blue-900/20',
        },
        {
            title: 'Success Rate',
            value: `${userStats.successRate.toFixed(1)}%`,
            description: 'Acceptance rate',
            icon: TrendingUp,
            color: 'text-green-500',
            bgColor: 'bg-green-900/20',
        },
        {
            title: 'Total Earnings',
            value: `$${userStats.totalEarnings.toLocaleString()}`,
            description: `${userStats.totalBounties} bounties`,
            icon: DollarSign,
            color: 'text-yellow-500',
            bgColor: 'bg-yellow-900/20',
        },
        {
            title: 'Rank',
            value: userStats.rank ? `#${userStats.rank}` : 'N/A',
            description: 'Global ranking',
            icon: Award,
            color: 'text-purple-500',
            bgColor: 'bg-purple-900/20',
        },
    ];

    return (
        <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {stats.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <Card key={index} className="bg-black/40 border-red-900/50 hover:border-red-500/50 transition-colors">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-mono text-red-400">
                                    {stat.title}
                                </CardTitle>
                                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                                    <Icon className={`h-4 w-4 ${stat.color}`} />
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-red-200 font-mono">
                                    {stat.value}
                                </div>
                                <p className="text-xs text-red-300/60 font-mono mt-1">
                                    {stat.description}
                                </p>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card className="bg-black/40 border-red-900/50">
                    <CardHeader className="pb-2">
                        <div className="flex items-center gap-2">
                            <Target className="w-4 h-4 text-green-500" />
                            <CardTitle className="text-sm font-mono text-red-400">Accepted</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-green-500 font-mono">
                            {userStats.acceptedReports}
                        </div>
                        <div className="mt-2 h-2 bg-red-900/20 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-green-500 transition-all"
                                style={{
                                    width: `${(userStats.acceptedReports / userStats.totalReports) * 100}%`,
                                }}
                            />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-black/40 border-red-900/50">
                    <CardHeader className="pb-2">
                        <div className="flex items-center gap-2">
                            <BarChart3 className="w-4 h-4 text-yellow-500" />
                            <CardTitle className="text-sm font-mono text-red-400">Pending</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-yellow-500 font-mono">
                            {userStats.pendingReports}
                        </div>
                        <div className="mt-2 h-2 bg-red-900/20 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-yellow-500 transition-all"
                                style={{
                                    width: `${(userStats.pendingReports / userStats.totalReports) * 100}%`,
                                }}
                            />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-black/40 border-red-900/50">
                    <CardHeader className="pb-2">
                        <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-red-500" />
                            <CardTitle className="text-sm font-mono text-red-400">Rejected</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-red-500 font-mono">
                            {userStats.rejectedReports}
                        </div>
                        <div className="mt-2 h-2 bg-red-900/20 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-red-500 transition-all"
                                style={{
                                    width: `${(userStats.rejectedReports / userStats.totalReports) * 100}%`,
                                }}
                            />
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

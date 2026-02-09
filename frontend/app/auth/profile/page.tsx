'use client';

import { useState } from 'react';
import { useUserProfile } from '@/hooks/useUserProfile';
import Layout from '@/components/Layout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { User, Settings, Shield, MapPin, BarChart3, CheckCircle, AlertCircle } from 'lucide-react';
import MfaSetup from '@/components/MfaSetup';
import YemenVerification from '@/components/YemenVerification';
import UserStats from '@/components/UserStats';

export default function ProfilePage() {
    const { user, updateProfile, isLoading, error, clearError } = useUserProfile();

    const [profileData, setProfileData] = useState({
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
        phoneNumber: user?.phoneNumber || '',
    });

    const [localError, setLocalError] = useState('');
    const [localSuccess, setLocalSuccess] = useState('');

    const handleProfileUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        clearError();
        setLocalError('');
        setLocalSuccess('');

        const result = await updateProfile(profileData);
        if (result.success) {
            setLocalSuccess('Profile updated successfully!');
            setTimeout(() => setLocalSuccess(''), 3000);
        } else {
            setLocalError(result.error || 'Failed to update profile');
        }
    };

    if (!user) {
        return (
            <Layout>
                <div className="flex items-center justify-center min-h-[60vh]">
                    <div className="text-center">
                        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                        <h2 className="text-xl font-bold text-red-400 font-mono">Not Authenticated</h2>
                        <p className="text-red-300/60 font-mono text-sm mt-2">Please log in to view your profile</p>
                    </div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="container mx-auto px-4 py-8 max-w-6xl">
                {/* Profile Header */}
                <div className="mb-8">
                    <div className="bg-black/80 backdrop-blur-md border border-red-900/40 rounded-xl p-6 shadow-[0_0_50px_rgba(220,38,38,0.05)]">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 bg-gradient-to-br from-red-700 to-red-900 rounded-full flex items-center justify-center">
                                <User className="w-8 h-8 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-red-500 font-mono tracking-wider">
                                    {user.firstName} {user.lastName}
                                </h1>
                                <p className="text-red-300/60 font-mono text-sm">{user.email}</p>
                                <div className="flex items-center gap-4 mt-2">
                                    {user.emailVerified && (
                                        <div className="flex items-center gap-1 text-green-500 text-xs font-mono">
                                            <CheckCircle className="w-3 h-3" />
                                            Email Verified
                                        </div>
                                    )}
                                    {user.mfaEnabled && (
                                        <div className="flex items-center gap-1 text-blue-500 text-xs font-mono">
                                            <Shield className="w-3 h-3" />
                                            MFA Enabled
                                        </div>
                                    )}
                                    {user.yemenVerified && (
                                        <div className="flex items-center gap-1 text-purple-500 text-xs font-mono">
                                            <MapPin className="w-3 h-3" />
                                            Yemen Verified
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <Tabs defaultValue="profile" className="space-y-6">
                    <TabsList className="grid w-full grid-cols-4 bg-black/40 border border-red-900/50 p-1">
                        <TabsTrigger
                            value="profile"
                            className="data-[state=active]:bg-red-900/40 data-[state=active]:text-red-400 font-mono text-xs"
                        >
                            <User className="w-4 h-4 mr-2" />
                            Profile
                        </TabsTrigger>
                        <TabsTrigger
                            value="stats"
                            className="data-[state=active]:bg-red-900/40 data-[state=active]:text-red-400 font-mono text-xs"
                        >
                            <BarChart3 className="w-4 h-4 mr-2" />
                            Statistics
                        </TabsTrigger>
                        <TabsTrigger
                            value="security"
                            className="data-[state=active]:bg-red-900/40 data-[state=active]:text-red-400 font-mono text-xs"
                        >
                            <Shield className="w-4 h-4 mr-2" />
                            Security
                        </TabsTrigger>
                        <TabsTrigger
                            value="yemen"
                            className="data-[state=active]:bg-red-900/40 data-[state=active]:text-red-400 font-mono text-xs"
                        >
                            <MapPin className="w-4 h-4 mr-2" />
                            Yemen
                        </TabsTrigger>
                    </TabsList>

                    {/* Profile Tab */}
                    <TabsContent value="profile" className="space-y-4">
                        <Card className="bg-black/40 border-red-900/50">
                            <CardHeader>
                                <CardTitle className="text-red-400 font-mono">Personal Information</CardTitle>
                                <CardDescription className="text-red-300/60 font-mono text-xs">
                                    Update your profile information
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleProfileUpdate} className="space-y-4">
                                    {(error || localError) && (
                                        <Alert className="bg-red-900/20 border-red-500/50">
                                            <AlertCircle className="h-4 w-4 text-red-500" />
                                            <AlertDescription className="text-red-200 text-xs font-mono">
                                                {error || localError}
                                            </AlertDescription>
                                        </Alert>
                                    )}

                                    {localSuccess && (
                                        <Alert className="bg-green-900/20 border-green-500/50">
                                            <CheckCircle className="h-4 w-4 text-green-500" />
                                            <AlertDescription className="text-green-200 text-xs font-mono">
                                                {localSuccess}
                                            </AlertDescription>
                                        </Alert>
                                    )}

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="firstName" className="text-red-400 font-mono text-xs">
                                                First Name
                                            </Label>
                                            <Input
                                                id="firstName"
                                                value={profileData.firstName}
                                                onChange={(e) => setProfileData({ ...profileData, firstName: e.target.value })}
                                                className="bg-black/40 border-red-900/50 text-red-200 font-mono"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="lastName" className="text-red-400 font-mono text-xs">
                                                Last Name
                                            </Label>
                                            <Input
                                                id="lastName"
                                                value={profileData.lastName}
                                                onChange={(e) => setProfileData({ ...profileData, lastName: e.target.value })}
                                                className="bg-black/40 border-red-900/50 text-red-200 font-mono"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="email" className="text-red-400 font-mono text-xs">
                                            Email Address
                                        </Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            value={user.email}
                                            disabled
                                            className="bg-black/40 border-red-900/50 text-red-200/50 font-mono cursor-not-allowed"
                                        />
                                        <p className="text-red-300/60 text-xs font-mono">
                                            Email cannot be changed
                                        </p>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="phoneNumber" className="text-red-400 font-mono text-xs">
                                            Phone Number
                                        </Label>
                                        <Input
                                            id="phoneNumber"
                                            type="tel"
                                            value={profileData.phoneNumber}
                                            onChange={(e) => setProfileData({ ...profileData, phoneNumber: e.target.value })}
                                            placeholder="+967XXXXXXXXX"
                                            className="bg-black/40 border-red-900/50 text-red-200 font-mono"
                                        />
                                    </div>

                                    <Button
                                        type="submit"
                                        disabled={isLoading}
                                        className="w-full bg-gradient-to-r from-red-700 to-red-900 hover:from-red-600 hover:to-red-800 font-mono"
                                    >
                                        {isLoading ? 'Updating...' : 'Update Profile'}
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Statistics Tab */}
                    <TabsContent value="stats" className="space-y-4">
                        <UserStats />
                    </TabsContent>

                    {/* Security Tab */}
                    <TabsContent value="security" className="space-y-4">
                        <MfaSetup />

                        <Card className="bg-black/40 border-red-900/50">
                            <CardHeader>
                                <CardTitle className="text-red-400 font-mono">Password</CardTitle>
                                <CardDescription className="text-red-300/60 font-mono text-xs">
                                    Change your account password
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Button
                                    variant="outline"
                                    className="w-full border-red-900/50 text-red-400 hover:bg-red-900/20 font-mono"
                                    onClick={() => window.location.href = '/forgot-password'}
                                >
                                    Change Password
                                </Button>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Yemen Verification Tab */}
                    <TabsContent value="yemen" className="space-y-4">
                        <YemenVerification />
                    </TabsContent>
                </Tabs>
            </div>
        </Layout>
    );
}

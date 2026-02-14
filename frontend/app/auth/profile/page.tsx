'use client';

import {  useEffect } from 'react';
import { useUserProfile } from '@/hooks/useUserProfile';
import DashboardLayout from '@/dashboard-layout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { User, Shield, MapPin, BarChart3, CheckCircle } from 'lucide-react';
import MfaSetup from '@/components/MfaSetup';
import YemenVerification from '@/auth/profile/YemenVerification';
import UserStats from '@/components/UserStats';
import { ProfileForm } from './ProfileForm';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function ProfilePage() {
  const { user, updateProfile, isLoading, error, clearError } = useUserProfile();
  useEffect(() => {
    console.log("user from userPage", user);
  }, [user]);

  if (!user) {
    return (
      <LoadingSpinner />
    );
  }
  const formKey = `${user.id}-${user.updatedAt}`;

  return (
    <DashboardLayout>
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
            {/* ProfileForm with key to force remount when user changes */}
            <ProfileForm
              key={formKey}
              user={user}
              updateProfile={updateProfile}
              isLoading={isLoading}
              error={error}
              clearError={clearError}
            />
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
    </DashboardLayout>
  );
}
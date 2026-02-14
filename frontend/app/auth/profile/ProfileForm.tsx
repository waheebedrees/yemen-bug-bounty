'use client';

import { useState } from 'react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, AlertCircle } from 'lucide-react';
import { UpdateProfileData, User } from '@/lib/types';

interface ProfileFormProps {
  user: User;
  updateProfile: (data: UpdateProfileData) => Promise<{ success: boolean; error?: string }>;
  isLoading: boolean;
  error: string | null;
  clearError: () => void;
}

export function ProfileForm
({ 
  user, 
  updateProfile, 
  isLoading, 
  error, 
  clearError 
}: ProfileFormProps)
{
  const [profileData, setProfileData] = useState({
    firstName: user.firstName || '',
    lastName: user.lastName || '',
    phoneNumber: user.phoneNumber || '',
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

  return (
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
  );
}

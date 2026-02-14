/* eslint-disable @typescript-eslint/no-explicit-any */
// hooks/useUserProfile.ts
import { useEffect, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import { UpdateProfileData } from '@/lib/types';

export const useUserProfile = () => {
    const {
        user,
        userStats,
        isLoading,
        error,
        updateProfile,
        fetchUserStats,
        clearError,
    } = useAuthStore();

    // Only fetch stats when we have a user and stats are missing
    useEffect(() => {
        if (user && !userStats && !isLoading) {
            fetchUserStats();
        }
    }, [user, userStats, fetchUserStats, isLoading]);


    useEffect(()=>{
        console.log("user from userprofile hooks", user)
    } , [user])
    const handleUpdateProfile = useCallback(async (data: UpdateProfileData) => {
        try {
            await updateProfile(data);
            return { success: true };
        } catch (error: any) {
            return { success: false, error: error.message };
        }
    }, [updateProfile]);

    const refreshStats = useCallback(async () => {
        try {
            await fetchUserStats();
        } catch (error) {
            console.error('Failed to refresh stats:', error);
        }
    }, [fetchUserStats]);

    return {
        user,
        userStats,
        isLoading,
        error,
        updateProfile: handleUpdateProfile,
        refreshStats,
        clearError,
    };
};
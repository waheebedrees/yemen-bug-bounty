// hooks/useAuth.ts
import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';

export const useAuth = () => {
  const {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    logout,
    register,
    fetchProfile,
    clearError,
  } = useAuthStore();





  // Initialize auth on mount
  // useEffect(() => {
  //   const initializeAuth = async () => {
  //     if (!user && !isLoading) {
  //       try {
  //         await fetchProfile();
  //       } catch (error) {
  //         console.log('Not authenticated');
  //       }
  //     }
  //   };
  //   // initializeAuth();
  // }, []);

  

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    logout,
    register,
    clearError,
  };
};
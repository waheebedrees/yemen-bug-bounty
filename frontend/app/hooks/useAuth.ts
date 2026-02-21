
import { useAuthStore } from '@/store/authStore';
export const useAuth = () => {
  const {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    register,
    logout,
    fetchProfile,
    clearError,
    clear,
  } = useAuthStore();
  


  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    register,
    logout,
    fetchProfile,
    clearError,
    clear,
  };
};
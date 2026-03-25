/* eslint-disable @typescript-eslint/no-explicit-any */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  User,
  UserStats,
  VerificationStatusResponse,
  MfaEnableResponse,
  UpdateProfileData,
  RegisterCredentials,
} from '@/types';
import { api } from '@/lib/api';
import { useNotificationStore } from '@/store/notificationStore';

interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitializing: boolean;        // true while checking session on app start
  error: string | null;
  isInitialized: boolean;
  rehydrated: boolean;

  // MFA state
  mfaEnabled: boolean;
  mfaRequired: boolean;
  mfaToken: string | null;        // short‑lived token for MFA step
  mfaSetupData: MfaEnableResponse | null;

  // Yemen verification state
  yemenVerificationStatus: VerificationStatusResponse | null;

  // User stats
  userStats: UserStats | null;

  initialize: () => Promise<void>;

  // Auth actions
  login: (identifier: string, password: string, rememberMe: boolean) => Promise<{ success: boolean; requiresMfa?: boolean }>;
  verifyMfaLogin: (code: string) => Promise<boolean>;
  register: (data: RegisterCredentials) => Promise<void>;
  logout: (user: User) => Promise<void>;
  fetchProfile: () => Promise<void>;      // kept for compatibility, but initialize covers it
  clearError: () => void;
  setUser: (user: User | null) => void;

  // Password reset
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (token: string, newPassword: string) => Promise<void>;
  verifyEmail: (token: string) => Promise<void>;

  // MFA actions
  enableMfa: () => Promise<MfaEnableResponse>;
  disableMfa: (code: string) => Promise<void>;
  verifyMfa: (code: string) => Promise<void>;

  // Yemen verification
  verifyYemenId: (data: any) => Promise<void>;
  verifyYemenPhone: (phoneNumber: string, code?: string) => Promise<void>;
  fetchYemenVerificationStatus: () => Promise<void>;

  // User profile
  updateProfile: (data: UpdateProfileData) => Promise<void>;
  fetchUserStats: () => Promise<void>;
  clear: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      isInitializing: true,
      error: null,
      mfaEnabled: false,
      mfaRequired: false,
      mfaToken: null,
      mfaSetupData: null,
      yemenVerificationStatus: null,
      userStats: null,
      isInitialized: false,
      rehydrated: false,

      initialize: async () => {
        if (get().isInitialized) return;

        set({ isInitializing: true, isLoading: true });

        // Short delay to ensure cookies are attached (optional)
        await new Promise(resolve => setTimeout(resolve, 100));

        try {
          const user = await api.getCurrentUser();
          set({
            user,
            isAuthenticated: true,
            isInitialized: true,
            isInitializing: false,
            isLoading: false,
            error: null,
            mfaEnabled: user.mfaEnabled || false,
          });
        } catch (error) {
          set({
            user: null,
            isAuthenticated: false,
            isInitialized: true,
            isInitializing: false,
            isLoading: false,
            error: null,
          });
        }
      },

      login: async (userEmail: string, password: string, rememberMe: boolean) => {
        set({ isLoading: true, error: null });
        try {
          const response = await api.login({ identifier:userEmail, password, rememberMe });

          if (response.requiresMfa) {
            set({
              mfaRequired: true,
              mfaToken: response.mfaToken || null,
              isLoading: false,
            });
            return { success: false, requiresMfa: true };
          }

          set({
            user: response.user,
            isAuthenticated: true,
            isLoading: false,
            isInitialized: true,
            mfaEnabled: response.user.mfaEnabled || false,
            mfaRequired: false,
            mfaToken: null,
          });
          return { success: true };
        } catch (error: any) {
          const raw = error?.response?.data?.message ?? 'Login failed';
          const message = typeof raw === 'string'
            ? raw
            : Array.isArray(raw)
              ? raw.join(', ')
              : raw?.message ?? JSON.stringify(raw);

          useNotificationStore.getState().push({
            type: error.response?.status === 401 ? 'error' : 'warning',
            title: 'Login failed',
            description: message,
            duration: 5000,
          });

          set({
            error: message,
            isLoading: false,
          });
          return { success: false };
        }
      },

      verifyMfaLogin: async (code: string) => {
        const { mfaToken } = get();
        if (!mfaToken) {
          set({ error: 'No MFA token available', isLoading: false });
          return false;
        }

        set({ isLoading: true, error: null });
        try {
          const response = await api.verifyMfaLogin(mfaToken, code);
          set({
            user: response.user,
            isAuthenticated: true,
            isLoading: false,
            mfaRequired: false,
            mfaToken: null,
            mfaEnabled: response.user.mfaEnabled || false,
            isInitialized: true,
          });
          return true;
        } catch (error: any) {
          const raw = error?.response?.data?.message ?? 'MFA verification failed';
          const message = typeof raw === 'string' ? raw : JSON.stringify(raw);
          useNotificationStore.getState().push({
            type: 'error',
            title: 'MFA Failed',
            description: message,
            duration: 5000,
          });
          set({
            error: message,
            isLoading: false,
          });
          return false;
        }
      },

      register: async (data:RegisterCredentials) => {
        set({ isLoading: true, error: null });
        try {
          const response = await api.register(data);
          set({
            user: response.user,
            isAuthenticated: true,
            isLoading: false,
            mfaEnabled: response.user.mfaEnabled || false,
          });
        } catch (error: any) {
          set({
            error: error.response?.data?.message || 'Registration failed',
            isLoading: false,
          });
          throw error;
        }
      },

      logout: async (user: User) => {
        set({ isLoading: true });

        try {
          await api.logout(user);
        } catch (error) {
          console.error('Logout API call failed:', error);
        } finally {
          // Clear persisted storage
          useAuthStore.persist.clearStorage();
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            mfaEnabled: false,
            mfaRequired: false,
            mfaToken: null,
            mfaSetupData: null,
            yemenVerificationStatus: null,
            userStats: null,
            isInitialized: true,
          });

          if (typeof window !== 'undefined') {
            document.cookie = 'session_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
            document.cookie = 'csrf_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
          }
        }
      },

      fetchProfile: async () => {
        // This is essentially the same as initialize, kept for compatibility
        set({ isLoading: true });
        try {
          const user = await api.getCurrentUser();
          set({
            user,
            isAuthenticated: true,
            isLoading: false,
            mfaEnabled: user.mfaEnabled || false,
          });
        } catch (error) {
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
          });
        }
      },

      forgotPassword: async (email: string) => {
        set({ isLoading: true, error: null });
        try {
          await api.forgotPassword(email);
          set({ isLoading: false });
        } catch (error: any) {
          set({
            error: error.response?.data?.message || 'Failed to send reset email',
            isLoading: false,
          });
          throw error;
        }
      },

      resetPassword: async (token: string, newPassword: string) => {
        set({ isLoading: true, error: null });
        try {
          await api.resetPassword(token, newPassword);
          set({ isLoading: false });
        } catch (error: any) {
          set({
            error: error.response?.data?.message || 'Failed to reset password',
            isLoading: false,
          });
          throw error;
        }
      },

      verifyEmail: async (token: string) => {
        set({ isLoading: true, error: null });
        try {
          await api.verifyEmail(token);
          set({ isLoading: false });
        } catch (error: any) {
          set({
            error: error.response?.data?.message || 'Email verification failed',
            isLoading: false,
          });
          throw error;
        }
      },

      enableMfa: async () => {
        set({ isLoading: true, error: null });
        try {
          const mfaData = await api.enableMfa();
          set({
            mfaSetupData: mfaData,
            isLoading: false,
          });
          return mfaData;
        } catch (error: any) {
          set({
            error: error.response?.data?.message || 'Failed to enable MFA',
            isLoading: false,
          });
          throw error;
        }
      },

      disableMfa: async (code: string) => {
        set({ isLoading: true, error: null });
        try {
          await api.disableMfa(code);
          set({
            mfaEnabled: false,
            mfaSetupData: null,
            isLoading: false,
            user: get().user ? { ...get().user!, mfaEnabled: false } : null,
          });
        } catch (error: any) {
          set({
            error: error.response?.data?.message || 'Failed to disable MFA',
            isLoading: false,
          });
          throw error;
        }
      },

      verifyMfa: async (code: string) => {
        set({ isLoading: true, error: null });
        try {
          await api.verifyMfa(code);
          set({
            mfaEnabled: true,
            mfaSetupData: null,
            isLoading: false,
            user: get().user ? { ...get().user!, mfaEnabled: true } : null,
          });
        } catch (error: any) {
          set({
            error: error.response?.data?.message || 'MFA verification failed',
            isLoading: false,
          });
          throw error;
        }
      },

      verifyYemenId: async (data: any) => {
        set({ isLoading: true, error: null });
        try {
          await api.verifyYemenId(data);
          set({ isLoading: false });
          await get().fetchYemenVerificationStatus();
        } catch (error: any) {
          set({
            error: error.response?.data?.message || 'Yemen ID verification failed',
            isLoading: false,
          });
          throw error;
        }
      },

      verifyYemenPhone: async (phoneNumber: string, code?: string) => {
        set({ isLoading: true, error: null });
        try {
          await api.verifyYemenPhone(phoneNumber, code);
          set({ isLoading: false });
          await get().fetchYemenVerificationStatus();
        } catch (error: any) {
          set({
            error: error.response?.data?.message || 'Yemen phone verification failed',
            isLoading: false,
          });
          throw error;
        }
      },

      fetchYemenVerificationStatus: async () => {
        set({ isLoading: true });
        try {
          const status = await api.getYemenVerificationStatus();
          set({
            yemenVerificationStatus: status,
            isLoading: false,
          });
        } catch (error) {
          set({ isLoading: false });
        }
      },

      updateProfile: async (data: UpdateProfileData) => {
        set({ isLoading: true, error: null });
        try {
          const updatedUser = await api.updateProfile(data);
          set({
            user: updatedUser,
            isLoading: false,
          });
        } catch (error: any) {
          set({
            error: error.response?.data?.message || 'Failed to update profile',
            isLoading: false,
          });
          throw error;
        }
      },

      fetchUserStats: async () => {
        set({ isLoading: true });
        try {
          const stats = await api.getUserStats();
          set({
            userStats: stats,
            isLoading: false,
          });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      clear: async () => {
        useAuthStore.persist.clearStorage();
        set({
          user: null,
          isAuthenticated: false,
          isLoading: false,
          mfaEnabled: false,
          mfaRequired: false,
          mfaToken: null,
          mfaSetupData: null,
          yemenVerificationStatus: null,
          userStats: null,
          isInitialized: true,
        });
      },

      clearError: () => set({ error: null }),
      setUser: (user) => set({ user, isAuthenticated: !!user }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        mfaEnabled: state.mfaEnabled,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.rehydrated = true;
          state.isAuthenticated = !!state.user;
        }
      },
    }
  )
);
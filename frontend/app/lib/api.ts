/* eslint-disable @typescript-eslint/no-explicit-any */
import axios, { AxiosInstance, AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios';
import {
  LoginCredentials,
  User,
  RegisterCredentials,
  AuthResponse,
  VerifyEmailResponse,
  ForgotPasswordResponse,
  ResetPasswordResponse,
  MfaEnableResponse,
  MfaVerifyResponse,
  IdVerification,
  VerificationStatusResponse,
  UpdateProfileData,
  UserStats,
  UserReport,
  UserBounty,
  PaginationParams,
  PaginatedResponse,
  MfaLoginVerifyRequest,
  MfaLoginVerifyResponse,
} from '@/types';

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(';').shift() || null;
  return null;
}

function clearCookiesOnFrontend(): void {
  if (typeof window === 'undefined') return;
  document.cookie = 'session_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT;';
  document.cookie = 'csrf_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT;';
  localStorage.removeItem('auth-storage');
  sessionStorage.removeItem('csrf_token');
  sessionStorage.removeItem('session_token');
  sessionStorage.clear();
}

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000',
      withCredentials: true,
      headers: { 'Content-Type': 'application/json' },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor: add CSRF token to non‑safe, non‑auth requests
    this.client.interceptors.request.use(
      async (config: InternalAxiosRequestConfig) => {
        const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
        const authEndpoints = ['/auth/login', '/auth/register'];
        if (
          !safeMethods.includes(config.method?.toUpperCase() || '') &&
          !authEndpoints.some(endpoint => config.url?.includes(endpoint))
        ) {
          try {
            const csrfToken = getCookie('csrf_token');
            if (csrfToken && config.headers) {
              config.headers['x-csrf-token'] = csrfToken;
            }
          } catch (error) {
            console.warn('CSRF token not available', error);
          }
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor: handle 401 by emitting an event
    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('unauthorized'));
          }
          clearCookiesOnFrontend();
        }
        return Promise.reject(error);
      }
    );
  }

  // ----- Auth Endpoints -----
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await this.client.post<AuthResponse>('/api/auth/login', credentials);
    return response.data;
  }

  async verifyMfaLogin(mfaToken: string, code: string): Promise<MfaLoginVerifyResponse> {
    const response = await this.client.post<MfaLoginVerifyResponse>('/api/auth/mfa/verify-login', {
      mfaToken,
      code,
    });
    return response.data;
  }

  async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    const response = await this.client.post<AuthResponse>('/api/auth/register', credentials);
    return response.data;
  }

  async logout(user: User): Promise<void> {
    try {
      await this.client.post('/api/auth/logout', { user });
    } finally {
      clearCookiesOnFrontend();
    }
  }

  async logoutAllDevices(): Promise<void> {
    try {
      await this.client.post('/api/auth/logout/all');
    } finally {
      clearCookiesOnFrontend();
    }
  }

  async getCurrentUser(): Promise<User> {
    const response = await this.client.get<{ user: User }>('/api/users/me');
    return response.data.user;
  }

  // ----- Email Verification -----
  async verifyEmail(token: string): Promise<VerifyEmailResponse> {
    const response = await this.client.post<VerifyEmailResponse>('/api/auth/verify-email', { token });
    return response.data;
  }

  // ----- Password Reset -----
  async forgotPassword(email: string): Promise<ForgotPasswordResponse> {
    const response = await this.client.post<ForgotPasswordResponse>('/api/auth/forgot-password', { email });
    return response.data;
  }

  async resetPassword(token: string, newPassword: string): Promise<ResetPasswordResponse> {
    const response = await this.client.post<ResetPasswordResponse>('/api/auth/reset-password', {
      token,
      newPassword,
    });
    return response.data;
  }

  // ----- MFA -----
  async enableMfa(): Promise<MfaEnableResponse> {
    const response = await this.client.post<MfaEnableResponse>('/api/auth/mfa/enable');
    return response.data;
  }

  async disableMfa(code: string): Promise<MfaVerifyResponse> {
    const response = await this.client.post<MfaVerifyResponse>('/api/auth/mfa/disable', { code });
    return response.data;
  }

  async verifyMfa(code: string): Promise<MfaVerifyResponse> {
    const response = await this.client.post<MfaVerifyResponse>('/api/auth/mfa/verify', { code });
    return response.data;
  }

  // ----- Yemen Verification -----
  async verifyYemenId(data: IdVerification): Promise<{ success: boolean; message: string }> {
    const response = await this.client.post('/api/auth/yemen/verify-id', data);
    return response.data;
  }

  async verifyYemenPhone(phoneNumber: string, verificationCode?: string): Promise<{ success: boolean; message: string }> {
    const response = await this.client.post('/api/auth/yemen/verify-phone', {
      phoneNumber,
      verificationCode,
    });
    return response.data;
  }

  async getYemenVerificationStatus(): Promise<VerificationStatusResponse> {
    const response = await this.client.get<VerificationStatusResponse>('/api/auth/yemen/status');
    return response.data;
  }

  // ----- User Profile -----
  async updateProfile(data: UpdateProfileData): Promise<User> {
    const response = await this.client.put<User>('/api/auth/me', data);
    return response.data;
  }

  async getUserStats(): Promise<UserStats> {
    const response = await this.client.get<UserStats>('/api/auth/me/stats');
    return response.data;
  }

  async getUserReports(params?: PaginationParams): Promise<PaginatedResponse<UserReport>> {
    const response = await this.client.get<PaginatedResponse<UserReport>>('/api/auth/me/reports', { params });
    return response.data;
  }

  async getUserBounties(params?: PaginationParams): Promise<PaginatedResponse<UserBounty>> {
    const response = await this.client.get<PaginatedResponse<UserBounty>>('/api/auth/me/bounties', { params });
    return response.data;
  }

  // ----- Generic Methods -----
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.get<T>(url, config);
    return response.data;
  }

  async post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.post<T>(url, data, config);
    return response.data;
  }

  async put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.put<T>(url, data, config);
    return response.data;
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.delete<T>(url, config);
    return response.data;
  }
}

export const api = new ApiClient();
/* eslint-disable @typescript-eslint/no-explicit-any */
// lib/api.ts
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import {
  LoginCredentials,
  User,
  RegisterCredentials,
  AuthResponse,
  VerifyEmailRequest,
  VerifyEmailResponse,
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  ResetPasswordRequest,
  ResetPasswordResponse,
  RefreshTokenResponse,
  MfaEnableResponse,
  MfaVerifyRequest,
  MfaVerifyResponse,
  MfaDisableRequest,
  YemenIdVerification,
  YemenPhoneVerification,
  YemenVerificationStatusResponse,
  UpdateProfileData,
  UserStats,
  UserReport,
  UserBounty,
  PaginationParams,
  PaginatedResponse,
} from './types';

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string[]>;
  meta?: {
    pagination?: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
    [key: string]: any;
  };
}
class ApiClient {
  private client: AxiosInstance;
  private csrfToken: string | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: "http://localhost:5000",
      withCredentials: true,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor to add CSRF token
    this.client.interceptors.request.use(
      (config) => {
        // Only add CSRF token for non-GET requests
        if (config.method && !['get', 'GET', 'head', 'HEAD', 'options', 'OPTIONS'].includes(config.method)) {
          const csrfToken = this.getCsrfToken();
          if (csrfToken && config.headers) {
            config.headers['x-csrf-token'] = csrfToken;
          }
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response: AxiosResponse) => {
        // After successful response, extract CSRF token from cookies if present
        if (response.headers['set-cookie']) {
          this.extractCsrfTokenFromSetCookie(response.headers['set-cookie']);

        }
        return response;
      },
      async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401) {
          // Don't redirect for login/logout requests
          if (originalRequest.url !== '/api/auth/login' && originalRequest.url !== '/api/auth/logout') {
            // Clear auth state
            this.clearCsrfToken();

            // If we're on a public marketing page, do not force redirect to login
            if (typeof window !== 'undefined') {
              const publicPaths = ['/', '/about', '/faq', '/features', '/services', '/teams'];
              const pathname = window.location.pathname || '/';
              const isPublic = publicPaths.some(p => pathname === p || pathname.startsWith(p + '/'));
              if (isPublic) {
                // don't navigate away from public content; let the UI show logged-out state
                return Promise.reject(error);
              }

              // Redirect to login page
              window.location.href = '/login?session=expired';
            }
          }
        }

        if (error.response?.status === 403 && error.config?.url !== '/api/auth/login') {
          // CSRF token issues (but not for login attempts)
          // console.error('CSRF token validation failed');
          // Try to get a new CSRF token
          await this.refreshCsrfToken();
        }
        return Promise.reject(error);

      }
    );
  }

  private extractCsrfTokenFromSetCookie(setCookieHeaders: string[] | string): void {
    if (!setCookieHeaders) return;

    const headers = Array.isArray(setCookieHeaders) ? setCookieHeaders : [setCookieHeaders];
    console.log("headers", headers)
    for (const header of headers) {
      const cookieMatch = header.match(/csrf_token=([^;]+)/);
      if (cookieMatch) {
        this.csrfToken = cookieMatch[1];
        break;
      }
    }
      console.log("this.csrfToken headers", this.csrfToken )

  }

  private async refreshCsrfToken(): Promise<void> {
    try {
      const response = await this.client.get('/api/auth/csrf-token');
      if (response.data.csrfToken) {
        this.csrfToken = response.data.csrfToken;
      }
    } catch (error) {
      console.error('Failed to refresh CSRF token:', error);
    }
  }

  private getCsrfToken(): string | null {
    if (typeof window === 'undefined') return null;

    // Try to get from memory first
    if (this.csrfToken) return this.csrfToken;

    // Fallback to cookie
    const cookies = document.cookie.split(';');
    for (const cookie of cookies) {
      const [name, value] = cookie.trim().split('=');
      if (name === 'csrf_token') {
        this.csrfToken = decodeURIComponent(value);
        return this.csrfToken;
      }
    }
    return null;
  }

  public setCsrfToken(token: string) {
    this.csrfToken = token;
  }

  public clearCsrfToken() {
    this.csrfToken = null;
  }

  // Auth endpoints
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const url = '/api/auth/login';
      // log the resolved base URL and endpoint for debugging 404s
      if (typeof window !== 'undefined') {
        // eslint-disable-next-line no-console
        console.debug('[ApiClient] POST', (this.client.defaults.baseURL || '') + url);
      }

      const response = await this.client.post<AuthResponse>(url, credentials);

      // Extract CSRF token from response cookies
      if (response.headers['set-cookie']) {
        this.extractCsrfTokenFromSetCookie(response.headers['set-cookie']);
      }

      return response.data;
    } catch (error) {
      // Improve error diagnostics for 404/other responses
      // Prefer serializable representation when available (axios error.toJSON)
      // eslint-disable-next-line no-console
      try {
        const errObj = error && typeof (error as any).toJSON === 'function' ? (error as any).toJSON() : { message: (error as any)?.message, stack: (error as any)?.stack };
        console.debug('[ApiClient.login] Login failed:', errObj, {
          url: (error as any)?.config?.url,
          baseURL: this.client.defaults.baseURL,
          status: (error as any)?.response?.status,
          responseData: (error as any)?.response?.data,
          responseHeaders: (error as any)?.response?.headers,
          request: (error as any)?.request,
        });
      } catch (logErr) {
        // Fallback if accessing error properties throws
        // eslint-disable-next-line no-console
        console.debug('[ApiClient.login] Login failed (fallback):', error);
      }
      // If 404, try common alternate login endpoints before failing
      try {
        if ((error as any)?.response?.status === 404) {
          const alternates = ['/auth/login', '/api/auth/login'];
          for (const alt of alternates) {
            try {
              // eslint-disable-next-line no-console
              console.debug('[ApiClient.login] Trying alternate endpoint', alt);
              const altResp = await this.client.post<AuthResponse>(alt, credentials);
              if (altResp.headers['set-cookie']) {
                this.extractCsrfTokenFromSetCookie(altResp.headers['set-cookie']);
              }
              return altResp.data;
            } catch (altErr) {
              // eslint-disable-next-line no-console
              console.debug('[ApiClient.login] Alternate endpoint failed', alt, (altErr as any)?.response?.status);
              // continue to next
            }
          }
        }
      } catch (inner) {
        // ignore
      }

      throw error;
    }
  }

  async register(credentials: RegisterCredentials): Promise<AuthResponse> {

    const response = await this.client.post<AuthResponse>('/api/auth/register', credentials);

    // Extract CSRF token from response cookies
    if (response.headers['set-cookie']) {
      this.extractCsrfTokenFromSetCookie(response.headers['set-cookie']);
    }

    return response.data;
  }

  async logout(user: User): Promise<void> {
    try {
      await this.client.post('/api/auth/logout', { user: user });
    } finally {
      this.clearCsrfToken();
      
      // Manually clear cookies on the frontend
      this.clearCookiesOnFrontend();
    }
  }

  private clearCookiesOnFrontend(): void {
    if (typeof window === 'undefined') return;
    
    // Clear cookies by setting them to expire in the past
    document.cookie = 'session_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT;';
    document.cookie = 'csrf_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT;';
    
    // Also clear from localStorage/sessionStorage if you're storing anything there
    localStorage.removeItem('auth-storage');
    sessionStorage.removeItem('csrf_token');
    sessionStorage.clear();
  }
  async getProfile(): Promise<User> {
    const response = await this.client.get<User>('/api/auth/profile');
    return response.data;
  }

  // Email Verification
  async verifyEmail(token: string): Promise<VerifyEmailResponse> {
    const response = await this.client.post<VerifyEmailResponse>('/api/v1/auth/verify-email', { token });
    return response.data;
  }

  // Password Reset
  async forgotPassword(email: string): Promise<ForgotPasswordResponse> {
    const response = await this.client.post<ForgotPasswordResponse>('/api/v1/auth/forgot-password', { email });
    return response.data;
  }

  async resetPassword(token: string, newPassword: string): Promise<ResetPasswordResponse> {
    const response = await this.client.post<ResetPasswordResponse>('/api/v1/auth/reset-password', {
      token,
      newPassword,
    });
    return response.data;
  }

  // Token Refresh
  async refreshToken(): Promise<RefreshTokenResponse> {
    const response = await this.client.post<RefreshTokenResponse>('/api/v1/auth/refresh');
    return response.data;
  }

  // MFA Methods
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

  // Yemen-Specific Authentication
  async verifyYemenId(data: YemenIdVerification): Promise<{ success: boolean; message: string }> {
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

  async getYemenVerificationStatus(): Promise<YemenVerificationStatusResponse> {
    const response = await this.client.get<YemenVerificationStatusResponse>('/api/auth/yemen/status');
    return response.data;
  }

  // User Profile Methods
  async getCurrentUser(): Promise<User> {
    const response = await this.client.get<User>('/api/users/me');
    return response.data;
  }

  async updateProfile(data: UpdateProfileData): Promise<User> {
    const response = await this.client.put<User>('/api/users/me', data);
    return response.data;
  }

  async getUserStats(): Promise<UserStats> {
    try {
      const response = await this.client.get<UserStats>('/api/auth/me/stats');
      return response.data;
    } catch (error) {
      console.warn('Stats endpoint not found, using mock data');
      return {
        totalReports: 0,
        acceptedReports: 0,
        pendingReports: 0,
        rejectedReports: 0,
        totalEarnings: 0,
        totalBounties: 0,
        successRate: 0,
        rank: undefined
      };
    }
  }

  async getUserReports(params?: PaginationParams): Promise<PaginatedResponse<UserReport>> {
    try {
      const response = await this.client.get<PaginatedResponse<UserReport>>('/api/users/me/reports', {
        params,
      });
      return response.data;
    } catch (error) {
      return {
        data: [],
        meta: {
          pagination: {
            page: params?.page || 1,
            limit: params?.limit || 10,
            total: 0,
            pages: 0
          }
        }
      };
    }
  }

  async getUserBounties(params?: PaginationParams): Promise<PaginatedResponse<UserBounty>> {
    try {
      const response = await this.client.get<PaginatedResponse<UserBounty>>('/api/users/me/bounties', {
        params,
      });
      return response.data;
    } catch (error) {
      return {
        data: [],
        meta: {
          pagination: {
            page: params?.page || 1,
            limit: params?.limit || 10,
            total: 0,
            pages: 0
          }
        }
      };
    }
  }

  // Generic methods
  async get<ApiResponse>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse> {
    const response = await this.client.get<ApiResponse>(url, config);
    return response.data;
  }

  async post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<ApiResponse> {
    const response = await this.client.post<ApiResponse>(url, data, config);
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
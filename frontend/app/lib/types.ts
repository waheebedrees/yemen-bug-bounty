// /* eslint-disable @typescript-eslint/no-explicit-any */
// // User Types
// export interface User {
//   id: string;
//   email: string;
//   firstName: string;
//   fullname?: string;
//   lastName: string;
//   lastLoginAt?: string;
//   isActive?: boolean;
//   emailVerified?: boolean;
//   mfaEnabled?: boolean;
//   yemenVerified?: boolean;
//   yemenVerificationStatus?: YemenVerificationStatus;
//   createdAt?: string;
//   updatedAt?: string;
//   governorate?: YemeniGovernorate;
//   city?: string;
//   phoneNumber?: string;
//   role: UserRole;
// }


// export type UserRole = 'hacker' | 'institution_admin' | 'platform_admin' | 'moderator' | 'government_official';
// export type UserStatus = 'pending' | 'active' | 'suspended' | 'banned';

// export interface YemeniGovernorate {
//   id: number;
//   governorateCode: string;
//   governorateName: string;
//   arabicName?: string;
// }

// // Authentication Types
// export interface LoginCredentials {
//   email: string;
//   password: string;
//   mfaCode?: string;
// }

// export interface RegisterCredentials {
//   email: string;
//   password: string;
//   firstName: string;
//   lastName: string;
// }

// export interface Session {
//   id: string;
//   deviceInfo: any;
//   lastActivityAt: string;
//   expiresAt: string;
// }
// export interface AuthResponse {
//   user: User;
//   sessionId: string;
//   requiresMfa?: boolean;
// }

// export interface ApiError {
//   message: string;
//   statusCode: number;
//   timestamp: string;
//   path: string;
// }

// // Email Verification Types
// export interface VerifyEmailRequest {
//   token: string;
// }

// export interface VerifyEmailResponse {
//   success: boolean;
//   message: string;
// }

// // Password Reset Types
// export interface ForgotPasswordRequest {
//   email: string;
// }

// export interface ForgotPasswordResponse {
//   success: boolean;
//   message: string;
// }

// export interface ResetPasswordRequest {
//   token: string;
//   newPassword: string;
// }


// export interface LogoutRequest {
//   user: User
// }
// export interface ResetPasswordResponse {
//   success: boolean;
//   message: string;
// }

// // Token Types
// export interface RefreshTokenResponse {
//   sessionId: string;
//   expiresAt: string;
// }

// // MFA Types
// export interface MfaEnableResponse {
//   secret: string;
//   qrCode: string;
//   backupCodes: string[];
// }

// export interface MfaVerifyRequest {
//   code: string;
// }

// export interface MfaVerifyResponse {
//   success: boolean;
//   message: string;
// }

// export interface MfaDisableRequest {
//   code: string;
// }

// // Yemen Verification Types
// export type YemenVerificationStatus = 'not_verified' | 'pending' | 'verified' | 'rejected';

// export interface YemenIdVerification {
//   nationalId: string;
//   governorate: string;
//   idExpiryDate: string;
//   verificationType: 'national_id' | 'passport';
// }

// export interface YemenPhoneVerification {
//   phoneNumber: string;
//   verificationCode?: string;
// }

// export interface YemenVerificationStatusResponse {
//   idVerified: boolean;
//   phoneVerified: boolean;
//   status: YemenVerificationStatus;
//   verifiedAt?: string;
//   governorate?: string;
// }

// // User Profile Types
// export interface UpdateProfileData {
//   firstName?: string;
//   lastName?: string;
//   phoneNumber?: string;
//   bio?: string;
// }

// export interface UserStats {
//   totalReports: number;
//   acceptedReports: number;
//   rejectedReports: number;
//   pendingReports: number;
//   totalBounties: number;
//   totalEarnings: number;
//   rank?: number;
//   successRate: number;
// }

// export interface UserReport {
//   id: string;
//   title: string;
//   severity: string;
//   status: string;
//   createdAt: string;
//   updatedAt: string;
//   programName?: string;
//   bountyAmount?: number;
// }

// export interface UserBounty {
//   id: string;
//   reportId: string;
//   reportTitle: string;
//   amount: number;
//   currency: string;
//   status: 'pending' | 'approved' | 'paid' | 'rejected';
//   createdAt: string;
//   paidAt?: string;
// }

// // Pagination Types
// export interface PaginationParams {
//   page?: number;
//   limit?: number;
//   sortBy?: string;
//   sortOrder?: 'asc' | 'desc';
// }

// export interface PaginatedResponse<T> {
//   data: T[];
//   meta: {
//     pagination:{
//       page: number;
//       limit: number;
      
//       total: number;
//       pages: number;
//     }
//   };
// }
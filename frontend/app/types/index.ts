// User Types

export type UserRole = 'hacker' | 'institution_admin' | 'platform_admin' | 'moderator' | 'government_official';
export type UserStatus = 'pending' | 'active' | 'suspended' | 'banned';
export type InstitutionType = 'gov_ministry' | 'gov_agency' | 'public_bank' | 'private_bank' | 'telecom' | 'energy' | 'education' | 'health' | 'transport' | 'ngo';
export type InstitutionStatus = 'pending_approval' | 'active' | 'under_review' | 'suspended';
export type ReportStatus = 'new' | 'under_review' | 'government_review' | 'accepted' | 'in_progress' | 'fixed' | 'verified' | 'closed';
export type AssetType = 'web' | 'mobile' | 'api' | 'network' | 'government_portal' | 'banking_system' | 'payment_gateway';
export type BountyStatus = 'pending' | 'government_approval' | 'approved' | 'payment_pending' | 'paid';
export type PaymentStatus = 'pending' | 'processing' | 'completed' | 'failed';
export type VerificationStatus = 'not_verified' | 'pending' | 'verified' | 'rejected';


export interface User {
  id: string;
  email: string;
  username: string;
  fullName: string;
  fullNameArabic?: string;
  firstName: string;
  lastName: string;
  lastLoginAt?: string;
  isActive?: boolean;
  emailVerified?: boolean;
  mfaEnabled?: boolean;
  VerificationStatus?: VerificationStatus;
  createdAt?: string;
  governorate?: YemeniGovernorate;
  city?: string;
  phoneNumber?: string;
  role: UserRole;
}


export interface YemeniGovernorate {
  id: number;
  governorateCode: string;
  governorateName: string;
  arabicName?: string;
}

// Institution Types
export interface Institution {
  id: string;
  name: string;
  nameArabic?: string;
  description?: string;
  websiteUrl?: string;
  logoUrl?: string;
  governorate?: YemeniGovernorate;
  city?: string;
  type: InstitutionType;
  classification: 'government' | 'semi_government' | 'private' | 'ngo';
  status: InstitutionStatus;
  verified: boolean;
  hasBountyProgram: boolean;
  createdAt: string;
}


// Vulnerability Report Types
export interface VulnerabilityReport {
  id: string;
  reportId: string;
  title: string;
  titleArabic?: string;
  description: string;
  reporter: User;
  institution: Institution;
  assetType: AssetType;
  severity: VulnerabilitySeverity;
  status: ReportStatus;
  cvssScore?: number;
  criticalNationalInfrastructure: boolean;
  stepsToReproduce: string;
  suggestedFix?: string;
  createdAt: string;
  updatedAt: string;
  triagedAt?: string;
  resolvedAt?: string;
  assignedTo?: User;
}


export interface VulnerabilitySeverity {
  id: number;
  severityCode: 'critical' | 'high' | 'medium' | 'low' | 'informational';
  severityName: string;
  colorCode: string;
  slaDays: number;
}

// Bounty Types
export interface Bounty {
  id: string;
  report: VulnerabilityReport;
  amount: number;
  currency: string;
  bonusAmount: number;
  totalAmount: number;
  status: BountyStatus;
  paymentMethod?: PaymentMethod;
  approvedBy?: User;
  approvedAt?: string;
  paidAt?: string;
  createdAt: string;
}


export interface PaymentMethod {
  id: number;
  methodCode: string;
  methodName: string;
  isYemeni: boolean;
}

// Program Types
export interface BountyProgram {
  id: string;
  name: string;
  nameArabic?: string;
  description?: string;
  institution: Institution;
  status: 'draft' | 'active' | 'paused' | 'closed';
  visibility: 'public' | 'private' | 'invite_only' | 'government_only';
  startDate?: string;
  endDate?: string;
  allowAnonymousReports: boolean;
  onlyYemeniHackers: boolean;
  createdAt: string;
}

// Payment Types
export interface BountyPayment {
  id: string;
  bounty: Bounty;
  hacker: User;
  amount: number;
  currency: string;
  paymentMethod: PaymentMethod;
  status: PaymentStatus;
  transactionId?: string;
  requestedAt: string;
  completedAt?: string;
}


// Dashboard Stats
export interface DashboardStats {
  totalReports: number;
  resolvedReports: number;
  totalBountiesPaid: number;
  averageResolutionDays: number;
  activeHackers: number;
  activeInstitutions: number;
  criticalReports: number;
}

// Pagination
export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// Form Types
export interface ReportSubmissionForm {
  title: string;
  titleArabic?: string;
  description: string;
  institutionId: string;
  assetType: AssetType;
  affectedUrl?: string;
  affectedIp?: string;
  affectedComponent?: string;
  stepsToReproduce: string;
  suggestedFix?: string;
  cvssScore?: number;
  isAnonymous: boolean;
  allowContact: boolean;
  attachments?: File[];
}

export interface BountyPaymentRequestForm {
  bountyId: string;
  paymentMethodId: number;
  yemeniBankName?: string;
  yemeniBankBranch?: string;
  accountNumber: string;
  accountName: string;
  mobileProvider?: string;
  mobileNumber?: string;
}


export interface IdVerification {
  nationalId: string;
  governorate: string;
  idExpiryDate: string;
  verificationType: 'national_id' | 'passport';
}

export interface PhoneVerification {
  phoneNumber: string;
  verificationCode?: string;
}


export interface VerificationStatusResponse {
  idVerified: boolean;
  phoneVerified: boolean;
  status: VerificationStatus;
  verifiedAt?: string;
  governorate?: string;
}


// User Profile Types
export interface UpdateProfileData {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  bio?: string;
}

export interface UserStats {
  totalReports: number;
  acceptedReports: number;
  rejectedReports: number;
  pendingReports: number;
  totalBounties: number;
  totalEarnings: number;
  rank?: number;
  successRate: number;
}


export interface UserReport {
  id: string;
  title: string;
  severity: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  programName?: string;
  bountyAmount?: number;
}

export interface UserBounty {
  id: string;
  reportId: string;
  reportTitle: string;
  amount: number;
  currency: string;
  status: 'pending' | 'approved' | 'paid' | 'rejected';
  createdAt: string;
  paidAt?: string;
}


// Pagination Types
export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}


export interface Governorate {
  id: number;
  governorateCode: string;
  governorateName: string;
  arabicName?: string;
}

export interface LoginCredentials {
  identifier: string;
  password: string;
  rememberMe: boolean
  mfaCode?: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
  username: string;
}


export interface AuthResponse {
  user: User;
  requiresMfa?: boolean;
  mfaToken?: string;      // present if requiresMfa is true

}

export interface ApiError {
  message: string;
  statusCode: number;
  timestamp: string;
  path: string;
}

// Email Verification Types
export interface VerifyEmailRequest {
  token: string;
}

export interface VerifyEmailResponse {
  success: boolean;
  message: string;
}

// Password Reset Types
export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponse {
  success: boolean;
  message: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}


export interface LogoutRequest {
  user: User
}
export interface ResetPasswordResponse {
  success: boolean;
  message: string;
}

// Token Types
export interface RefreshTokenResponse {
  sessionId: string;
  expiresAt: string;
}

// MFA Types
export interface MfaEnableResponse {
  secret: string;
  qrCode: string;
  backupCodes: string[];
}

export interface MfaVerifyRequest {
  code: string;
}

export interface MfaVerifyResponse {
  success: boolean;
  message: string;
}

export interface MfaDisableRequest {
  code: string;
}

export interface MfaLoginVerifyRequest {
  mfaToken: string;
  code: string;
}

export interface MfaLoginVerifyResponse {
  user: User;
}

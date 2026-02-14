// User Types
export interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  fullNameArabic?: string;
  governorate?: YemeniGovernorate;
  city?: string;
  phoneNumber?: string;
  role: UserRole;
  status: UserStatus;
  emailVerified: boolean;
  reputationScore: number;
  totalBountyEarned: number;
  createdAt: string;
  lastLoginAt?: string;
}

export type UserRole = 'hacker' | 'institution_admin' | 'platform_admin' | 'moderator' | 'government_official';
export type UserStatus = 'pending' | 'active' | 'suspended' | 'banned';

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

export type InstitutionType = 'gov_ministry' | 'gov_agency' | 'public_bank' | 'private_bank' | 'telecom' | 'energy' | 'education' | 'health' | 'transport' | 'ngo';
export type InstitutionStatus = 'pending_approval' | 'active' | 'under_review' | 'suspended';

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

export type ReportStatus = 'new' | 'under_review' | 'government_review' | 'accepted' | 'in_progress' | 'fixed' | 'verified' | 'closed';
export type AssetType = 'web' | 'mobile' | 'api' | 'network' | 'government_portal' | 'banking_system' | 'payment_gateway';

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

export type BountyStatus = 'pending' | 'government_approval' | 'approved' | 'payment_pending' | 'paid';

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

export type PaymentStatus = 'pending' | 'processing' | 'completed' | 'failed';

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
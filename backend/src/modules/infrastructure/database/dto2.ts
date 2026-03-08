import {
  IsString,
  IsEmail,
  IsOptional,
  IsEnum,
  IsBoolean,
  IsNumber,
  Min,
  Max,
  IsArray,
  ValidateNested,
  IsDateString,
  IsUUID,
  IsUrl,
  IsPhoneNumber,
  IsObject,
  IsIn,
  ArrayMinSize,
  ArrayMaxSize,
  MinLength,
  MaxLength,
  Matches,
  IsInt,
  IsPositive,
  IsNotEmpty,
  ValidateIf,
  IsDefined,
} from 'class-validator';
import { Type } from 'class-transformer';
import { Injectable } from '@nestjs/common';

// ============================================================================
// ENUMS
// ============================================================================

export enum Severity {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
  INFORMATIONAL = 'INFORMATIONAL',
}

export enum AccountStatus {
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED',
  BANNED = 'BANNED',
  PENDING_VERIFICATION = 'PENDING_VERIFICATION',
}

export enum YemeniVerificationLevel {
  NONE = 'NONE',
  BASIC = 'BASIC',
  ACADEMIC = 'ACADEMIC',
  FULL = 'FULL',
  GOVERNMENT = 'GOVERNMENT',
}

export enum ScopeType {
  GLOBAL = 'GLOBAL',
  INSTITUTION = 'INSTITUTION',
  PROGRAM = 'PROGRAM',
}

export enum PermissionRiskLevel {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
  INFO = 'INFO',
}

export enum ProgramVisibility {
  PUBLIC = 'PUBLIC',
  PRIVATE = 'PRIVATE',
  YEMENI_ONLY = 'YEMENI_ONLY',
  ACADEMIC_ONLY = 'ACADEMIC_ONLY',
  INVITE_ONLY = 'INVITE_ONLY',
}

export enum ProgramStatus {
  DRAFT = 'DRAFT',
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  CLOSED = 'CLOSED',
}

export enum ReportStatus {
  SUBMITTED = 'SUBMITTED',
  TRIAGED = 'TRIAGED',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
  DUPLICATE = 'DUPLICATE',
  INFORMATIVE = 'INFORMATIVE',
  RESOLVED = 'RESOLVED',
  CLOSED = 'CLOSED',
}

export enum BountyStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  PAID = 'PAID',
  FAILED = 'FAILED',
}

export enum PaymentMethodType {
  BANK_YEMEN = 'bank_yemen',
  WESTERN_UNION = 'western_union',
  CRYPTO = 'crypto',
  MOBILE_WALLET = 'mobile_wallet',
}

export enum DisputeStatus {
  OPEN = 'OPEN',
  IN_REVIEW = 'IN_REVIEW',
  ESCALATED = 'ESCALATED',
  RESOLVED = 'RESOLVED',
  CLOSED = 'CLOSED',
}

export enum DisputePriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
}

export enum SupportTicketCategory {
  ACCOUNT = 'ACCOUNT',
  REPORT = 'REPORT',
  BOUNTY = 'BOUNTY',
  PAYMENT = 'PAYMENT',
  TECHNICAL = 'TECHNICAL',
  OTHER = 'OTHER',
}

export enum SupportTicketStatus {
  OPEN = 'OPEN',
  IN_PROGRESS = 'IN_PROGRESS',
  WAITING_ON_USER = 'WAITING_ON_USER',
  RESOLVED = 'RESOLVED',
  CLOSED = 'CLOSED',
}

export enum ExportFormat {
  CSV = 'CSV',
  JSON = 'JSON',
  EXCEL = 'EXCEL',
}

export enum BulkOperationStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
}

// ============================================================================
// BASE DTOs
// ============================================================================

export class ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };

  constructor(success: boolean, data?: T, error?: any, meta?: any) {
    this.success = success;
    this.data = data;
    this.error = error;
    this.meta = meta;
  }

  static success<T>(data?: T, meta?: any): ApiResponse<T> {
    return new ApiResponse<T>(true, data, undefined, meta);
  }

  static error(
    code: string,
    message: string,
    details?: any,
  ): ApiResponse<never> {
    return new ApiResponse<never>(false, undefined, { code, message, details });
  }
}

export class PaginationParams {
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  page?: number = 1;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  @Type(() => Number)
  limit?: number = 20;

  @IsOptional()
  @IsString()
  sortBy?: string;

  @IsOptional()
  @IsIn(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc' = 'desc';
}

export class DateRange {
  @IsOptional()
  @IsDateString()
  from?: string;

  @IsOptional()
  @IsDateString()
  to?: string;
}

// ============================================================================
// AUTHENTICATION DTOs
// ============================================================================

export class RegisterRequest {
  @IsString()
  @MinLength(3)
  @MaxLength(50)
  username: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  @MaxLength(100)
  @Matches(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
    {
      message: 'Password too weak',
    },
  )
  password: string;

  @IsString()
  @MinLength(8)
  confirmPassword: string;

  @IsOptional()
  @IsPhoneNumber()
  phone?: string;

  @IsString()
  @MinLength(2)
  @MaxLength(2)
  countryCode: string;

  @IsOptional()
  @IsString()
  governorate?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsBoolean()
  isYemeniStudent?: boolean;

  @IsOptional()
  @IsBoolean()
  isYemeniAcademic?: boolean;

  @IsOptional()
  @IsBoolean()
  isYemeniProfessional?: boolean;

  @IsBoolean()
  @IsIn([true], { message: 'You must accept the terms' })
  acceptedTerms: boolean;

  @IsBoolean()
  dataLocalizationConsent: boolean;

  @IsOptional()
  @IsString()
  invitationToken?: string;
}

export class LoginRequest {
  @IsString()
  @MinLength(3)
  identifier: string; // email or username

  @IsString()
  password: string;

  @IsOptional()
  @IsBoolean()
  rememberMe?: boolean;

  @IsOptional()
  @IsObject()
  deviceInfo?: {
    deviceId?: string;
    deviceName?: string;
    deviceType?: string;
    userAgent?: string;
  };
}

export class RefreshTokenRequest {
  @IsString()
  refreshToken: string;
}

export class ChangePasswordRequest {
  @IsString()
  currentPassword: string;

  @IsString()
  @MinLength(8)
  newPassword: string;

  @IsString()
  @MinLength(8)
  confirmNewPassword: string;
}

export class ForgotPasswordRequest {
  @IsEmail()
  email: string;
}

export class ResetPasswordRequest {
  @IsString()
  token: string;

  @IsString()
  @MinLength(8)
  newPassword: string;

  @IsString()
  @MinLength(8)
  confirmPassword: string;
}

export class VerifyEmailRequest {
  @IsString()
  token: string;
}

export class ResendVerificationRequest {
  @IsEmail()
  email: string;
}

export class SetupMfaRequest {
  @IsIn(['totp', 'sms', 'email'])
  method: 'totp' | 'sms' | 'email';
}

export class VerifyMfaRequest {
  @IsString()
  code: string;

  @IsString()
  method: string;
}

export class DisableMfaRequest {
  @IsString()
  password: string;
}

export class GenerateBackupCodesRequest {
  @IsString()
  password: string;
}

// ============================================================================
// USER DTOs
// ============================================================================

export class UpdateProfileRequest {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  fullName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  bio?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  bioArabic?: string;

  @IsOptional()
  @IsUrl()
  websiteUrl?: string;

  @IsOptional()
  @IsString()
  githubUsername?: string;

  @IsOptional()
  @IsUrl()
  linkedinUrl?: string;

  @IsOptional()
  @IsString()
  twitterUsername?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  areasOfExpertise?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  certifications?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  toolsUsed?: string[];

  @IsOptional()
  @IsInt()
  @Min(0)
  yearsOfExperience?: number;

  @IsOptional()
  @IsString()
  governorate?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsString()
  timezone?: string;

  @IsOptional()
  @IsString()
  @IsIn(['ar', 'en'])
  preferredLanguage?: string;
}

export class ListUsersParams extends PaginationParams {
  @IsOptional()
  @IsString()
  role?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(2)
  countryCode?: string;

  @IsOptional()
  @IsString()
  governorate?: string;

  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  yemeniVerified?: boolean;

  @IsOptional()
  @IsEnum(AccountStatus)
  accountStatus?: AccountStatus;

  @IsOptional()
  @IsString()
  search?: string;
}

export class AddPaymentMethodRequest {
  @IsEnum(PaymentMethodType)
  type: PaymentMethodType;

  @IsString()
  @MaxLength(50)
  label: string;

  @IsObject()
  details: any;

  @IsOptional()
  @IsBoolean()
  setAsDefault?: boolean;
}

export class RequestPhoneVerificationRequest {
  @IsPhoneNumber()
  phone: string;
}

export class ConfirmPhoneVerificationRequest {
  @IsString()
  @MinLength(4)
  @MaxLength(10)
  code: string;
}

export class UpdateNotificationSettingsRequest {
  @IsOptional()
  @IsBoolean()
  emailEnabled?: boolean;

  @IsOptional()
  @IsBoolean()
  smsEnabled?: boolean;

  @IsOptional()
  @IsBoolean()
  inAppEnabled?: boolean;

  @IsOptional()
  @IsObject()
  categories?: {
    reportUpdates?: boolean;
    bountyUpdates?: boolean;
    systemAlerts?: boolean;
    yemeniCompliance?: boolean;
    marketing?: boolean;
    community?: boolean;
  };

  @IsOptional()
  @IsBoolean()
  quietHoursEnabled?: boolean;

  @IsOptional()
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
  quietHoursStart?: string;

  @IsOptional()
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
  quietHoursEnd?: string;

  @IsOptional()
  @IsBoolean()
  pauseOnYemeniHolidays?: boolean;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  maxDailyEmails?: number;
}

// ============================================================================
// INSTITUTION DTOs
// ============================================================================

export class CreateInstitutionRequest {
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  nameArabic?: string;

  @IsString()
  institutionType: string;

  @IsString()
  @MinLength(2)
  @MaxLength(2)
  countryCode: string;

  @IsOptional()
  @IsString()
  governorate?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  descriptionArabic?: string;

  @IsOptional()
  @IsUrl()
  websiteUrl?: string;

  @IsEmail()
  contactEmail: string;

  @IsOptional()
  @IsEmail()
  securityEmail?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  legalName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  legalNameArabic?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  address?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  addressArabic?: string;

  @IsOptional()
  @IsString()
  sector?: string;

  @IsOptional()
  @IsString()
  subSector?: string;

  @IsBoolean()
  acceptedTerms: boolean;
}

export class ListInstitutionsParams extends PaginationParams {
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  type?: string[];

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(2)
  countryCode?: string;

  @IsOptional()
  @IsString()
  governorate?: string;

  @IsOptional()
  @IsString()
  verificationStatus?: string;

  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  hasBountyProgram?: boolean;

  @IsOptional()
  @IsString()
  search?: string;
}

export class UpdateInstitutionRequest {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  nameArabic?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  descriptionArabic?: string;

  @IsOptional()
  @IsUrl()
  websiteUrl?: string;

  @IsOptional()
  @IsEmail()
  contactEmail?: string;

  @IsOptional()
  @IsEmail()
  securityEmail?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  legalName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  legalNameArabic?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  address?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  addressArabic?: string;

  @IsOptional()
  @IsString()
  sector?: string;

  @IsOptional()
  @IsString()
  subSector?: string;

  @IsOptional()
  @IsString()
  securityMaturityLevel?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  complianceFrameworks?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  securityCertifications?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  acceptedPaymentMethods?: string[];

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(365)
  paymentTermsDays?: number;

  @IsOptional()
  @IsBoolean()
  autoPaymentEnabled?: boolean;

  @IsOptional()
  @IsString()
  yemeniBankCode?: string;

  @IsOptional()
  @IsString()
  @MinLength(4)
  @MaxLength(4)
  yemeniBankAccount?: string;
}

export class MemberPermissions {
  @IsOptional()
  @IsBoolean()
  canManagePrograms?: boolean;

  @IsOptional()
  @IsBoolean()
  canManageMembers?: boolean;

  @IsOptional()
  @IsBoolean()
  canViewReports?: boolean;

  @IsOptional()
  @IsBoolean()
  canTriageReports?: boolean;

  @IsOptional()
  @IsBoolean()
  canPayBounties?: boolean;

  @IsOptional()
  @IsBoolean()
  canManageSettings?: boolean;
}

export class AddMemberRequest {
  @IsEmail()
  email: string;

  @IsString()
  membershipType: string;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  department?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => MemberPermissions)
  permissions?: MemberPermissions;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  message?: string;
}

export class UpdateMemberRequest {
  @IsOptional()
  @IsString()
  membershipType?: string;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  department?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => MemberPermissions)
  permissions?: MemberPermissions;
}

export class VerificationDocument {
  @IsString()
  type: string;

  @IsString()
  fileId: string;
}

export class VerificationRequest {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => VerificationDocument)
  documents: VerificationDocument[];

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}

// ============================================================================
// PROGRAM DTOs
// ============================================================================

export class CreateProgramRequest {
  @IsUUID()
  institutionId: string;

  @IsString()
  @MinLength(3)
  @MaxLength(200)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  nameArabic?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  slug?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  descriptionArabic?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  shortDescription?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  shortDescriptionArabic?: string;

  @IsOptional()
  @IsString()
  scopeDocument?: string;

  @IsOptional()
  @IsString()
  scopeDocumentArabic?: string;

  @IsOptional()
  @IsObject()
  inScopeAssets?: any;

  @IsOptional()
  @IsObject()
  outOfScopeAssets?: any;

  @IsOptional()
  @IsString()
  rulesOfEngagement?: string;

  @IsOptional()
  @IsString()
  rulesOfEngagementArabic?: string;

  @IsOptional()
  @IsString()
  testingGuidelines?: string;

  @IsOptional()
  @IsString()
  testingGuidelinesArabic?: string;

  @IsOptional()
  @IsString()
  prohibitedActions?: string;

  @IsOptional()
  @IsString()
  prohibitedActionsArabic?: string;

  @IsOptional()
  @IsString()
  legalTerms?: string;

  @IsOptional()
  @IsString()
  legalTermsArabic?: string;

  @IsBoolean()
  safeHarborPolicy: boolean;

  @IsBoolean()
  yemeniLawsCompliant: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  applicableYemeniLaws?: string[];

  @IsBoolean()
  requiresYemeniResidency: boolean;

  @IsString()
  currency: string;

  @IsNumber()
  @Min(0)
  minBounty: number;

  @IsNumber()
  @Min(0)
  maxBounty: number;

  @IsOptional()
  @IsObject()
  bountyTable?: any;

  @IsBoolean()
  acceptYemeniRial: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  rialExchangeRate?: number;

  @IsArray()
  @IsString({ each: true })
  acceptedPaymentMethods: string[];

  @IsBoolean()
  requireYemeniBankAccount: boolean;

  @IsBoolean()
  requireTaxDocument: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  taxDocumentThresholdUsd?: number;

  @IsBoolean()
  allowAnonymousReports: boolean;

  @IsBoolean()
  requirePgpEncryption: boolean;

  @IsBoolean()
  requireVpn: boolean;

  @IsBoolean()
  require2faForResearchers: boolean;

  @IsBoolean()
  autoTriageEnabled: boolean;

  @IsEnum(ProgramVisibility)
  visibility: ProgramVisibility;

  @IsOptional()
  @IsBoolean()
  targetYemeniStudents?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  targetYemeniUniversities?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  yemeniGovernorateTarget?: string[];

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsBoolean()
  excludeYemeniHolidays: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  holidayGracePeriodDays?: number;
}

export class ListProgramsParams extends PaginationParams {
  @IsOptional()
  @IsUUID()
  institutionId?: string;

  @IsOptional()
  @IsArray()
  @IsEnum(ProgramVisibility, { each: true })
  visibility?: ProgramVisibility[];

  @IsOptional()
  @IsArray()
  @IsEnum(ProgramStatus, { each: true })
  status?: ProgramStatus[];

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(2)
  countryCode?: string;

  @IsOptional()
  @IsString()
  governorate?: string;

  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  yemeniOnly?: boolean;

  @IsOptional()
  @IsString()
  search?: string;
}

export class UpdateProgramRequest {
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(200)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  nameArabic?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  descriptionArabic?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  shortDescription?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  shortDescriptionArabic?: string;

  @IsOptional()
  @IsString()
  scopeDocument?: string;

  @IsOptional()
  @IsString()
  scopeDocumentArabic?: string;

  @IsOptional()
  @IsObject()
  inScopeAssets?: any;

  @IsOptional()
  @IsObject()
  outOfScopeAssets?: any;

  @IsOptional()
  @IsString()
  rulesOfEngagement?: string;

  @IsOptional()
  @IsString()
  rulesOfEngagementArabic?: string;

  @IsOptional()
  @IsString()
  testingGuidelines?: string;

  @IsOptional()
  @IsString()
  testingGuidelinesArabic?: string;

  @IsOptional()
  @IsString()
  prohibitedActions?: string;

  @IsOptional()
  @IsString()
  prohibitedActionsArabic?: string;

  @IsOptional()
  @IsString()
  legalTerms?: string;

  @IsOptional()
  @IsString()
  legalTermsArabic?: string;

  @IsOptional()
  @IsBoolean()
  safeHarborPolicy?: boolean;

  @IsOptional()
  @IsBoolean()
  yemeniLawsCompliant?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  applicableYemeniLaws?: string[];

  @IsOptional()
  @IsBoolean()
  requiresYemeniResidency?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  minBounty?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  maxBounty?: number;

  @IsOptional()
  @IsObject()
  bountyTable?: any;

  @IsOptional()
  @IsBoolean()
  acceptYemeniRial?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  rialExchangeRate?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  acceptedPaymentMethods?: string[];

  @IsOptional()
  @IsBoolean()
  requireYemeniBankAccount?: boolean;

  @IsOptional()
  @IsBoolean()
  requireTaxDocument?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  taxDocumentThresholdUsd?: number;

  @IsOptional()
  @IsBoolean()
  allowAnonymousReports?: boolean;

  @IsOptional()
  @IsBoolean()
  requirePgpEncryption?: boolean;

  @IsOptional()
  @IsBoolean()
  requireVpn?: boolean;

  @IsOptional()
  @IsBoolean()
  require2faForResearchers?: boolean;

  @IsOptional()
  @IsBoolean()
  autoTriageEnabled?: boolean;

  @IsOptional()
  @IsEnum(ProgramVisibility)
  visibility?: ProgramVisibility;

  @IsOptional()
  @IsBoolean()
  targetYemeniStudents?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  targetYemeniUniversities?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  yemeniGovernorateTarget?: string[];

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsBoolean()
  excludeYemeniHolidays?: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  holidayGracePeriodDays?: number;
}

export class GrantAccessRequest {
  @IsUUID()
  userId: string;

  @IsOptional()
  @IsDateString()
  expiresAt?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}

// ============================================================================
// REPORT DTOs
// ============================================================================

export class SubmitReportRequest {
  @IsUUID()
  institutionId: string;

  @IsOptional()
  @IsUUID()
  programId?: string;

  @IsString()
  assetType: string;

  @IsOptional()
  @IsUrl()
  assetUrl?: string;

  @IsString()
  @MinLength(5)
  @MaxLength(500)
  title: string;

  @IsString()
  vulnerabilityType: string;

  @IsString()
  @MinLength(20)
  stepsToReproduce: string;

  @IsOptional()
  @IsString()
  impactDescription?: string;

  @IsOptional()
  @IsString()
  attackScenario?: string;

  @IsOptional()
  @IsString()
  businessImpact?: string;

  @IsOptional()
  @IsString()
  technicalImpact?: string;

  @IsOptional()
  @IsString()
  affectedUsersCount?: string;

  @IsOptional()
  @IsString()
  pocDescription?: string;

  @IsOptional()
  @IsString()
  suggestedFix?: string;

  @IsOptional()
  @IsArray()
  @IsUrl({}, { each: true })
  references?: string[];

  @IsOptional()
  @IsEnum(Severity)
  severity?: Severity;

  @IsOptional()
  @IsBoolean()
  isAnonymous?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  attachments?: string[];

  @IsOptional()
  @IsBoolean()
  containsYemeniData?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  yemeniDataTypes?: string[];
}

export class ListReportsParams extends PaginationParams {
  @IsOptional()
  @IsUUID()
  institutionId?: string;

  @IsOptional()
  @IsUUID()
  programId?: string;

  @IsOptional()
  @IsUUID()
  reporterId?: string;

  @IsOptional()
  @IsArray()
  @IsEnum(ReportStatus, { each: true })
  status?: ReportStatus[];

  @IsOptional()
  @IsArray()
  @IsEnum(Severity, { each: true })
  severity?: Severity[];

  @IsOptional()
  @IsDateString()
  fromDate?: string;

  @IsOptional()
  @IsDateString()
  toDate?: string;

  @IsOptional()
  @IsUUID()
  assignedTo?: string;

  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  containsYemeniData?: boolean;

  @IsOptional()
  @IsString()
  search?: string;
}

export class UpdateReportRequest {
  @IsOptional()
  @IsString()
  @MinLength(5)
  @MaxLength(500)
  title?: string;

  @IsOptional()
  @IsString()
  @MinLength(20)
  stepsToReproduce?: string;

  @IsOptional()
  @IsString()
  impactDescription?: string;

  @IsOptional()
  @IsString()
  attackScenario?: string;

  @IsOptional()
  @IsString()
  businessImpact?: string;

  @IsOptional()
  @IsString()
  technicalImpact?: string;

  @IsOptional()
  @IsString()
  affectedUsersCount?: string;

  @IsOptional()
  @IsString()
  pocDescription?: string;

  @IsOptional()
  @IsString()
  suggestedFix?: string;

  @IsOptional()
  @IsArray()
  @IsUrl({}, { each: true })
  references?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  attachments?: string[];
}

export class TriageReportRequest {
  @IsEnum(ReportStatus)
  status:
    | ReportStatus.TRIAGED
    | ReportStatus.ACCEPTED
    | ReportStatus.REJECTED
    | ReportStatus.DUPLICATE
    | ReportStatus.INFORMATIVE;

  @IsOptional()
  @IsEnum(Severity)
  customSeverity?: Severity;

  @IsOptional()
  @IsUUID()
  assignedToUserId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  internalNotes?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  triageNotes?: string;
}

export class AcceptReportRequest {
  @IsOptional()
  @IsNumber()
  @Min(0)
  bountyAmount?: number;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  bonusAmount?: number;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}

export class RejectReportRequest {
  @IsString()
  @MaxLength(500)
  reason: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  details?: string;

  @IsOptional()
  @IsBoolean()
  isInformative?: boolean;
}

export class MarkDuplicateRequest {
  @IsUUID()
  originalReportId: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}

export class ResolveReportRequest {
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  resolutionNotes?: string;
}

export class CloseReportRequest {
  @IsString()
  @MaxLength(500)
  closeReason: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;
}

export class AddCommentRequest {
  @IsString()
  @MinLength(1)
  @MaxLength(5000)
  content: string;

  @IsOptional()
  @IsBoolean()
  isInternal?: boolean;

  @IsOptional()
  @IsUUID()
  parentCommentId?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  attachments?: string[];
}

export class EditCommentRequest {
  @IsString()
  @MinLength(1)
  @MaxLength(5000)
  content: string;
}

export class AssignReportRequest {
  @IsUUID()
  userId: string;
}

export class FlagYemeniDataRequest {
  @IsArray()
  @IsString({ each: true })
  dataTypes: string[];
}

export class ApproveYemeniComplianceRequest {
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}

// ============================================================================
// BOUNTY DTOs
// ============================================================================

export class ListBountiesParams extends PaginationParams {
  @IsOptional()
  @IsUUID()
  institutionId?: string;

  @IsOptional()
  @IsUUID()
  researcherId?: string;

  @IsOptional()
  @IsUUID()
  reportId?: string;

  @IsOptional()
  @IsArray()
  @IsEnum(BountyStatus, { each: true })
  status?: BountyStatus[];

  @IsOptional()
  @IsDateString()
  fromDate?: string;

  @IsOptional()
  @IsDateString()
  toDate?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  minAmount?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  maxAmount?: number;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  yemeniOnly?: boolean;
}

export class ApproveBountyRequest {
  @IsOptional()
  @IsNumber()
  @Min(0)
  approvedAmount?: number;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;

  @IsOptional()
  @IsBoolean()
  skipCompliance?: boolean;
}

export class RejectBountyRequest {
  @IsString()
  @MaxLength(500)
  reason: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;
}

export class InitiatePaymentRequest {
  @IsString()
  method: string;

  @IsOptional()
  @IsUUID()
  paymentMethodId?: string;

  @IsOptional()
  @IsObject()
  details?: any;
}

export class ConfirmPaymentRequest {
  @IsString()
  transactionId: string;

  @IsOptional()
  @IsString()
  reference?: string;

  @IsOptional()
  @IsUrl()
  proofUrl?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsObject()
  providerConfirmation?: Record<string, any>; // e.g., payment ID, signature
}

// ============================================================================
// COMPLIANCE DTOs
// ============================================================================

export class VerifyAcademicRequest {
  @IsUUID()
  universityId: string;

  @IsString()
  @MinLength(3)
  studentId: string;

  @IsOptional()
  @IsString()
  academicProgram?: string;

  @IsOptional()
  @IsInt()
  @Min(1900)
  @Max(new Date().getFullYear())
  enrollmentYear?: number;

  @IsOptional()
  @IsInt()
  @Min(1900)
  @Max(new Date().getFullYear() + 10)
  expectedGraduationYear?: number;

  @IsString()
  verificationMethod: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  documentIds?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}

export class VerifyBankingRequest {
  @IsString()
  bankCode: string;

  @IsString()
  @MinLength(4)
  accountNumber: string;

  @IsString()
  accountHolderName: string;

  @IsString()
  nationalId: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  documentIds?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}

export class VerifyNationalIdRequest {
  @IsString()
  @MinLength(5)
  nationalId: string;

  @IsOptional()
  @IsString()
  idImage?: string;
}

export class ApproveResearcherRequest {
  @IsString()
  level: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}

export class ApproveBountyComplianceRequest {
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}

export class RejectBountyComplianceRequest {
  @IsString()
  @MaxLength(500)
  reason: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;
}

export class ReviewReportRequest {
  @IsBoolean()
  approved: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}

export class RegulatoryReportPeriod {
  @IsDateString()
  start: string;

  @IsDateString()
  end: string;
}

export class GenerateRegulatoryReportRequest {
  @IsIn([
    'MONTHLY_TRANSACTIONS',
    'QUARTERLY_COMPLIANCE',
    'ANNUAL_AUDIT',
    'SUSPICIOUS_ACTIVITY',
  ])
  type:
    | 'MONTHLY_TRANSACTIONS'
    | 'QUARTERLY_COMPLIANCE'
    | 'ANNUAL_AUDIT'
    | 'SUSPICIOUS_ACTIVITY';

  @ValidateNested()
  @Type(() => RegulatoryReportPeriod)
  period: RegulatoryReportPeriod;

  @IsOptional()
  @IsIn(['PDF', 'CSV', 'JSON'])
  format?: 'PDF' | 'CSV' | 'JSON';

  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  includeInstitutions?: string[];
}

export class AddHolidayRequest {
  @IsString()
  @MaxLength(200)
  name: string;

  @IsString()
  @MaxLength(200)
  nameArabic: string;

  @IsDateString()
  date: string;

  @IsOptional()
  @IsString()
  hijriDate?: string;

  @IsString()
  type: string;

  @IsOptional()
  @IsString()
  subtype?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  durationDays?: number;

  @IsOptional()
  @IsBoolean()
  affectsBanking?: boolean;

  @IsOptional()
  @IsBoolean()
  isRecurring?: boolean;
}

// ============================================================================
// ADMIN DTOs
// ============================================================================

export class AdminUpdateUserRequest {
  @IsOptional()
  @IsEnum(AccountStatus)
  accountStatus?: AccountStatus;

  @IsOptional()
  @IsString()
  securityLevel?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  riskScore?: number;

  @IsOptional()
  @IsEnum(YemeniVerificationLevel)
  yemeniVerificationLevel?: YemeniVerificationLevel;

  @IsOptional()
  @IsBoolean()
  yemeniVerified?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  roles?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}

export class SuspendUserRequest {
  @IsString()
  @MaxLength(500)
  reason: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(3650)
  durationDays?: number;
}

export class ReactivateUserRequest {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}

export class DeleteUserRequest {
  @IsString()
  @MaxLength(500)
  reason: string;
}

export class VerifyInstitutionRequest {
  @IsString()
  status: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}

export class UpdateConfigRequest {
  @IsString()
  key: string;

  @IsNotEmpty()
  value: any;

  @IsOptional()
  @IsString()
  environment?: string;
}

// ============================================================================
// MESSAGING DTOs
// ============================================================================

export class SendMessageRequest {
  @IsUUID()
  recipientId: string;

  @IsString()
  @MinLength(1)
  @MaxLength(5000)
  content: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  attachments?: string[];

  @IsOptional()
  @IsUUID()
  inReplyTo?: string;
}

// ============================================================================
// DISPUTE DTOs
// ============================================================================

export class CreateDisputeRequest {
  @IsIn(['REPORT', 'BOUNTY', 'PAYMENT'])
  relatedEntityType: 'REPORT' | 'BOUNTY' | 'PAYMENT';

  @IsUUID()
  relatedEntityId: string;

  @IsString()
  @MaxLength(500)
  reason: string;

  @IsString()
  @MinLength(20)
  @MaxLength(5000)
  description: string;

  @IsString()
  @MaxLength(500)
  desiredOutcome: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  attachments?: string[];
}

export class ListDisputesParams extends PaginationParams {
  @IsOptional()
  @IsArray()
  @IsEnum(DisputeStatus, { each: true })
  status?: DisputeStatus[];

  @IsOptional()
  @IsIn(['REPORTER', 'INSTITUTION', 'ADMIN'])
  role?: 'REPORTER' | 'INSTITUTION' | 'ADMIN';

  @IsOptional()
  @IsDateString()
  fromDate?: string;

  @IsOptional()
  @IsDateString()
  toDate?: string;
}

export class RespondToDisputeRequest {
  @IsString()
  @MinLength(1)
  @MaxLength(5000)
  message: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  attachments?: string[];
}

export class EscalateDisputeRequest {
  @IsString()
  @MaxLength(500)
  reason: string;
}

export class ResolveDisputeRequest {
  @IsIn([
    'IN_FAVOR_OF_REPORTER',
    'IN_FAVOR_OF_INSTITUTION',
    'COMPROMISE',
    'DISMISSED',
  ])
  resolution:
    | 'IN_FAVOR_OF_REPORTER'
    | 'IN_FAVOR_OF_INSTITUTION'
    | 'COMPROMISE'
    | 'DISMISSED';

  @IsString()
  @MaxLength(2000)
  notes: string;

  @IsOptional()
  @IsObject()
  action?: {
    adjustBounty?: number;
    adjustPayment?: boolean;
    suspendUser?: string;
    warning?: string;
  };
}

// ============================================================================
// COLLABORATION DTOs
// ============================================================================

export class InviteCollaboratorRequest {
  @IsUUID()
  userId: string;

  @IsIn(['CO_AUTHOR', 'REVIEWER'])
  role: 'CO_AUTHOR' | 'REVIEWER';
}

export class UpdateCollaboratorRoleRequest {
  @IsIn(['CO_AUTHOR', 'REVIEWER'])
  role: string;
}

// ============================================================================
// INTEGRATION DTOs
// ============================================================================

export class CreateWebhookRequest {
  @IsUrl()
  url: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsArray()
  @IsString({ each: true })
  events: string[];

  @IsOptional()
  @IsString()
  secret?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsObject()
  headers?: Record<string, string>;
}

export class UpdateWebhookRequest {
  @IsOptional()
  @IsUrl()
  url?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  events?: string[];

  @IsOptional()
  @IsString()
  secret?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsObject()
  headers?: Record<string, string>;
}

export class CreateApiKeyRequest {
  @IsString()
  @MaxLength(100)
  name: string;

  @IsOptional()
  @IsDateString()
  expiresAt?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  permissions?: string[];
}

export class RegisterOAuthClientRequest {
  @IsString()
  @MaxLength(200)
  name: string;

  @IsArray()
  @IsUrl({}, { each: true })
  redirectUris: string[];

  @IsArray()
  @IsString({ each: true })
  allowedGrants: string[];

  @IsOptional()
  @IsUrl()
  logoUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;
}

export class UpdateOAuthClientRequest {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  name?: string;

  @IsOptional()
  @IsArray()
  @IsUrl({}, { each: true })
  redirectUris?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  allowedGrants?: string[];

  @IsOptional()
  @IsUrl()
  logoUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

// ============================================================================
// SUPPORT DTOs
// ============================================================================

export class CreateTicketRequest {
  @IsString()
  @MaxLength(200)
  subject: string;

  @IsEnum(SupportTicketCategory)
  category: SupportTicketCategory;

  @IsEnum(DisputePriority)
  priority: DisputePriority;

  @IsString()
  @MinLength(10)
  @MaxLength(5000)
  message: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  attachments?: string[];

  @IsOptional()
  @IsUUID()
  relatedEntityId?: string;
}

export class ReplyToTicketRequest {
  @IsString()
  @MinLength(1)
  @MaxLength(5000)
  message: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  attachments?: string[];
}

export class UpdateTicketStatusRequest {
  @IsEnum(SupportTicketStatus)
  status: SupportTicketStatus;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}

export class AssignTicketRequest {
  @IsUUID()
  agentId: string;
}

export class SubmitFeedbackRequest {
  @IsString()
  type: string;

  @IsString()
  @MaxLength(2000)
  message: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  rating?: number;
}

// ============================================================================
// EXPORT DTOs
// ============================================================================

export class ExportReportsRequest {
  @IsEnum(ExportFormat)
  format: ExportFormat;

  @IsObject()
  filters: ListReportsParams;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  includeFields?: string[];

  @IsOptional()
  @IsBoolean()
  emailWhenReady?: boolean;
}

export class ExportBountiesRequest {
  @IsEnum(ExportFormat)
  format: ExportFormat;

  @IsObject()
  filters: ListBountiesParams;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  includeFields?: string[];

  @IsOptional()
  @IsBoolean()
  emailWhenReady?: boolean;
}

export class ExportInstitutionRequest {
  @IsEnum(ExportFormat)
  format: ExportFormat;

  @IsArray()
  @IsString({ each: true })
  sections: string[];

  @IsOptional()
  @IsObject()
  dateRange?: DateRange;

  @IsOptional()
  @IsBoolean()
  emailWhenReady?: boolean;
}

// ============================================================================
// BULK OPERATION DTOs
// ============================================================================

export class BulkUpdateReportStatusRequest {
  @IsArray()
  @IsUUID('all', { each: true })
  reportIds: string[];

  @IsString()
  status: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  internalNotes?: string;

  @IsOptional()
  @IsBoolean()
  notifyReporters?: boolean;

  @IsUUID()
  institutionId: string;
}

export class BulkAssignReportsRequest {
  @IsArray()
  @IsUUID('all', { each: true })
  reportIds: string[];

  @IsUUID()
  assignToUserId: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;

  @IsUUID()
  institutionId: string;
}

export class BulkApproveBountiesRequest {
  @IsArray()
  @IsUUID('all', { each: true })
  bountyIds: string[];

  @IsOptional()
  @IsObject()
  approvedAmounts?: Record<string, number>;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;

  @IsUUID()
  institutionId: string;
}

export class BulkPayBountiesRequest {
  @IsArray()
  @IsUUID('all', { each: true })
  bountyIds: string[];

  @IsString()
  paymentMethod: string;

  @IsOptional()
  @IsDateString()
  scheduledDate?: string;

  @IsUUID()
  institutionId: string;
}

export class BulkVerifyYemeniRequest {
  @IsArray()
  @IsUUID('all', { each: true })
  userIds: string[];

  @IsString()
  verificationLevel: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;
}

// ============================================================================
// DRAFT DTOs
// ============================================================================

export class CreateDraftRequest {
  @IsOptional()
  @IsUUID()
  institutionId?: string;

  @IsOptional()
  @IsUUID()
  programId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  title?: string;

  @IsOptional()
  @IsString()
  vulnerabilityType?: string;

  @IsOptional()
  @IsString()
  stepsToReproduce?: string;

  @IsOptional()
  @IsString()
  impactDescription?: string;

  @IsOptional()
  @IsEnum(Severity)
  severity?: Severity;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  attachments?: string[];

  @IsOptional()
  @IsBoolean()
  isAnonymous?: boolean;
}

export class UpdateDraftRequest {
  @IsOptional()
  @IsUUID()
  institutionId?: string;

  @IsOptional()
  @IsUUID()
  programId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  title?: string;

  @IsOptional()
  @IsString()
  vulnerabilityType?: string;

  @IsOptional()
  @IsString()
  stepsToReproduce?: string;

  @IsOptional()
  @IsString()
  impactDescription?: string;

  @IsOptional()
  @IsEnum(Severity)
  severity?: Severity;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  attachments?: string[];

  @IsOptional()
  @IsBoolean()
  isAnonymous?: boolean;
}

// ============================================================================
// ANALYTICS DTOs
// ============================================================================

export class AnalyticsTimeParams {
  @IsDateString()
  from: string;

  @IsDateString()
  to: string;

  @IsIn(['day', 'week', 'month', 'quarter', 'year'])
  interval: 'day' | 'week' | 'month' | 'quarter' | 'year';

  @IsOptional()
  @IsUUID()
  institutionId?: string;

  @IsOptional()
  @IsUUID()
  programId?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(2)
  countryCode?: string;
}

export class AnalyticsFilterParams {
  @IsOptional()
  @IsDateString()
  from?: string;

  @IsOptional()
  @IsDateString()
  to?: string;

  @IsOptional()
  @IsUUID()
  institutionId?: string;

  @IsOptional()
  @IsUUID()
  programId?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(2)
  countryCode?: string;

  @IsOptional()
  @IsArray()
  @IsEnum(Severity, { each: true })
  severity?: Severity[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  status?: string[];
}

export class CustomQueryRequest {
  @IsString()
  sql: string;

  @IsOptional()
  @IsObject()
  params?: any;
}

// ============================================================================
// TRUST & SAFETY DTOs
// ============================================================================

export class ReportAbuseRequest {
  @IsIn(['USER', 'REPORT', 'COMMENT', 'MESSAGE', 'INSTITUTION'])
  entityType: 'USER' | 'REPORT' | 'COMMENT' | 'MESSAGE' | 'INSTITUTION';

  @IsUUID()
  entityId: string;

  @IsString()
  @MaxLength(500)
  reason: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  attachments?: string[];
}

export class ReviewModerationRequest {
  @IsString()
  @MaxLength(2000)
  notes: string;

  @IsOptional()
  @IsIn(['DISMISS', 'WARN_USER', 'DELETE_CONTENT', 'SUSPEND_USER', 'BAN_USER'])
  action?:
    | 'DISMISS'
    | 'WARN_USER'
    | 'DELETE_CONTENT'
    | 'SUSPEND_USER'
    | 'BAN_USER';

  @IsOptional()
  @IsObject()
  actionDetails?: any;
}

export class ModerationActionRequest {
  @IsString()
  action: string;

  @IsString()
  @MaxLength(500)
  reason: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(3650)
  duration?: number;

  @IsOptional()
  @IsBoolean()
  notifyUser?: boolean;
}

export class ComplianceDocument {
  @IsString()
  type: string;

  @IsString()
  fileId: string;
}

export enum FileCategory {
  AVATAR = 'AVATAR',
  INSTITUTION_LOGO = 'INSTITUTION_LOGO',
  REPORT_ATTACHMENT = 'REPORT_ATTACHMENT',
  COMMENT_ATTACHMENT = 'COMMENT_ATTACHMENT',
  DISPUTE_EVIDENCE = 'DISPUTE_EVIDENCE',
  TICKET_ATTACHMENT = 'TICKET_ATTACHMENT',
  VERIFICATION_DOCUMENT = 'VERIFICATION_DOCUMENT',
  PAYMENT_PROOF = 'PAYMENT_PROOF',
  EXPORT_FILE = 'EXPORT_FILE',
  OTHER = 'OTHER',
}

export enum FileScanStatus {
  PENDING = 'PENDING',
  SCANNING = 'SCANNING',
  CLEAN = 'CLEAN',
  INFECTED = 'INFECTED',
  FAILED = 'FAILED',
}

export class InitiateUploadRequest {
  @IsString()
  @MaxLength(255)
  fileName: string;

  @IsNumber()
  @Min(1)
  @Max(100 * 1024 * 1024) // 100 MB
  fileSize: number;

  @IsEnum(FileCategory)
  category: FileCategory;

  @IsOptional()
  @IsUUID()
  relatedEntityId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;
}

export class InitiateUploadResponse {
  uploadId: string;
  uploadUrl: string; // presigned URL for PUT
  expiresIn: number; // seconds
  fileId: string;
}

export class CompleteUploadRequest {
  @IsUUID()
  fileId: string;

  @IsOptional()
  @IsString()
  etag?: string; // for S3 compatibility
}

export class FileInfo {
  id: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  category: FileCategory;
  scanStatus: FileScanStatus;
  uploadedBy: string;
  uploadedAt: string;
  url?: string; // temporary signed URL
  relatedEntityId?: string;
  description?: string;
}

export class ListFilesParams extends PaginationParams {
  @IsOptional()
  @IsEnum(FileCategory)
  category?: FileCategory;

  @IsOptional()
  @IsUUID()
  uploadedBy?: string;

  @IsOptional()
  @IsUUID()
  relatedEntityId?: string;

  @IsOptional()
  @IsDateString()
  fromDate?: string;

  @IsOptional()
  @IsDateString()
  toDate?: string;
}

export enum NotificationChannel {
  EMAIL = 'EMAIL',
  SMS = 'SMS',
  PUSH = 'PUSH',
  IN_APP = 'IN_APP',
}

export enum NotificationTemplate {
  WELCOME_EMAIL = 'WELCOME_EMAIL',
  EMAIL_VERIFICATION = 'EMAIL_VERIFICATION',
  PASSWORD_RESET = 'PASSWORD_RESET',
  REPORT_SUBMITTED = 'REPORT_SUBMITTED',
  REPORT_STATUS_CHANGED = 'REPORT_STATUS_CHANGED',
  COMMENT_ADDED = 'COMMENT_ADDED',
  BOUNTY_AWARDED = 'BOUNTY_AWARDED',
  PAYMENT_RECEIVED = 'PAYMENT_RECEIVED',
  DISPUTE_UPDATE = 'DISPUTE_UPDATE',
  INSTITUTION_INVITE = 'INSTITUTION_INVITE',
  PROGRAM_INVITE = 'PROGRAM_INVITE',
  YEMENI_COMPLIANCE_UPDATE = 'YEMENI_COMPLIANCE_UPDATE',
  SYSTEM_ALERT = 'SYSTEM_ALERT',
}

export class SendEmailRequest {
  @IsEmail()
  to: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  subject?: string; // if template not used

  @IsOptional()
  @IsString()
  template?: NotificationTemplate;

  @IsOptional()
  @IsObject()
  templateData?: Record<string, any>;

  @IsOptional()
  @IsString()
  @MaxLength(10000)
  html?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10000)
  text?: string;

  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  attachments?: string[]; // file IDs

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

export class SendSmsRequest {
  @IsPhoneNumber()
  to: string;

  @IsString()
  @MaxLength(1600)
  message: string;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

export class SendPushRequest {
  @IsUUID()
  userId: string;

  @IsString()
  @MaxLength(255)
  title: string;

  @IsString()
  @MaxLength(500)
  body: string;

  @IsOptional()
  @IsObject()
  data?: Record<string, any>;

  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsOptional()
  @IsString()
  clickAction?: string;
}

export class SendInAppRequest {
  @IsUUID()
  userId: string;

  @IsString()
  @MaxLength(255)
  title: string;

  @IsString()
  @MaxLength(500)
  body: string;

  @IsOptional()
  @IsObject()
  data?: Record<string, any>;

  @IsOptional()
  @IsString()
  icon?: string;

  @IsOptional()
  @IsUrl()
  actionUrl?: string;

  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}

export class NotificationMessage {
  id: string;
  userId: string;
  channel: NotificationChannel;
  status: 'PENDING' | 'SENT' | 'DELIVERED' | 'FAILED' | 'OPENED';
  subject?: string;
  content?: string;
  sentAt?: string;
  deliveredAt?: string;
  openedAt?: string;
  error?: string;
  metadata?: Record<string, any>;
  createdAt: string;
}

export class ListNotificationsParams extends PaginationParams {
  @IsOptional()
  @IsUUID()
  userId?: string;

  @IsOptional()
  @IsArray()
  @IsEnum(NotificationChannel, { each: true })
  channels?: NotificationChannel[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  status?: string[];

  @IsOptional()
  @IsDateString()
  fromDate?: string;

  @IsOptional()
  @IsDateString()
  toDate?: string;
}

export enum JobType {
  EXPORT_REPORTS = 'EXPORT_REPORTS',
  EXPORT_BOUNTIES = 'EXPORT_BOUNTIES',
  GENERATE_REGULATORY_REPORT = 'GENERATE_REGULATORY_REPORT',
  BULK_UPDATE_REPORTS = 'BULK_UPDATE_REPORTS',
  BULK_APPROVE_BOUNTIES = 'BULK_APPROVE_BOUNTIES',
  BULK_PAY_BOUNTIES = 'BULK_PAY_BOUNTIES',
  VERIFY_DOCUMENTS = 'VERIFY_DOCUMENTS',
  COMPLIANCE_CHECK = 'COMPLIANCE_CHECK',
  NOTIFICATION_DISPATCH = 'NOTIFICATION_DISPATCH',
  WEBHOOK_DELIVERY = 'WEBHOOK_DELIVERY',
  CLEANUP_FILES = 'CLEANUP_FILES',
  OTHER = 'OTHER',
}

export enum JobStatus {
  PENDING = 'PENDING',
  QUEUED = 'QUEUED',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
  RETRYING = 'RETRYING',
}

export class EnqueueJobRequest {
  @IsEnum(JobType)
  jobType: JobType;

  @IsObject()
  payload: Record<string, any>;

  @IsOptional()
  @IsInt()
  @Min(0)
  priority?: number; // lower = higher priority

  @IsOptional()
  @IsDateString()
  scheduledAt?: string; // for delayed execution

  @IsOptional()
  @IsInt()
  @Min(0)
  maxRetries?: number;

  @IsOptional()
  @IsUUID()
  createdBy?: string;
}

export class JobInfo {
  id: string;
  jobType: JobType;
  status: JobStatus;
  payload: Record<string, any>;
  priority: number;
  scheduledAt?: string;
  startedAt?: string;
  completedAt?: string;
  failedAt?: string;
  cancelledAt?: string;
  retryCount: number;
  maxRetries: number;
  error?: string;
  result?: any;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

export class ListJobsParams extends PaginationParams {
  @IsOptional()
  @IsArray()
  @IsEnum(JobType, { each: true })
  jobTypes?: JobType[];

  @IsOptional()
  @IsArray()
  @IsEnum(JobStatus, { each: true })
  status?: JobStatus[];

  @IsOptional()
  @IsUUID()
  createdBy?: string;

  @IsOptional()
  @IsDateString()
  fromDate?: string;

  @IsOptional()
  @IsDateString()
  toDate?: string;
}

export class CancelJobRequest {
  @IsOptional()
  @IsString()
  reason?: string;
}

export enum SearchEntityType {
  REPORT = 'REPORT',
  USER = 'USER',
  INSTITUTION = 'INSTITUTION',
  PROGRAM = 'PROGRAM',
  BOUNTY = 'BOUNTY',
  DISPUTE = 'DISPUTE',
  TICKET = 'TICKET',
}

export class SearchRequest {
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  query: string;

  @IsOptional()
  @IsArray()
  @IsEnum(SearchEntityType, { each: true })
  entityTypes?: SearchEntityType[];

  @IsOptional()
  @IsObject()
  filters?: Record<string, any>; // entity-specific filters

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @IsOptional()
  @IsInt()
  @Min(0)
  offset?: number = 0;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  fields?: string[]; // fields to search in

  @IsOptional()
  @IsBoolean()
  highlight?: boolean; // return highlighted snippets

  @IsOptional()
  @IsString()
  sortBy?: string; // relevance, date, etc.

  @IsOptional()
  @IsIn(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc';
}

export class SearchResultItem {
  entityType: SearchEntityType;
  entityId: string;
  score: number;
  title: string;
  description?: string;
  url?: string;
  highlights?: Record<string, string[]>; // field -> snippets
  data?: any; // partial entity data
}

export class SearchResponse {
  total: number;
  items: SearchResultItem[];
  aggregations?: Record<string, any>; // facet counts
  took: number; // ms
}

export class SuggestRequest {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  query: string;

  @IsOptional()
  @IsArray()
  @IsEnum(SearchEntityType, { each: true })
  entityTypes?: SearchEntityType[];

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(20)
  limit?: number = 10;
}

export class Suggestion {
  text: string;
  entityType?: SearchEntityType;
  entityId?: string;
  score: number;
}

export enum AuditAction {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  VIEW = 'VIEW',
  LOGIN = 'LOGIN',
  LOGOUT = 'LOGOUT',
  ASSIGN = 'ASSIGN',
  REVOKE = 'REVOKE',
  APPROVE = 'APPROVE',
  REJECT = 'REJECT',
  SUBMIT = 'SUBMIT',
  PAY = 'PAY',
  EXPORT = 'EXPORT',
  DOWNLOAD = 'DOWNLOAD',
  OTHER = 'OTHER',
}

export enum AuditEntityType {
  USER = 'USER',
  INSTITUTION = 'INSTITUTION',
  PROGRAM = 'PROGRAM',
  REPORT = 'REPORT',
  BOUNTY = 'BOUNTY',
  PAYMENT = 'PAYMENT',
  ROLE = 'ROLE',
  PERMISSION = 'PERMISSION',
  DISPUTE = 'DISPUTE',
  TICKET = 'TICKET',
  WEBHOOK = 'WEBHOOK',
  API_KEY = 'API_KEY',
  OAUTH_CLIENT = 'OAUTH_CLIENT',
  CONFIG = 'CONFIG',
  OTHER = 'OTHER',
}

export class ListAuditLogsParams extends PaginationParams {
  @IsOptional()
  @IsUUID()
  userId?: string;

  @IsOptional()
  @IsArray()
  @IsEnum(AuditAction, { each: true })
  actions?: AuditAction[];

  @IsOptional()
  @IsArray()
  @IsEnum(AuditEntityType, { each: true })
  entityTypes?: AuditEntityType[];

  @IsOptional()
  @IsUUID()
  entityId?: string;

  @IsOptional()
  @IsDateString()
  fromDate?: string;

  @IsOptional()
  @IsDateString()
  toDate?: string;

  @IsOptional()
  @IsString()
  search?: string; // search in metadata or values
}

export class ExportAuditLogsRequest {
  @IsEnum(ExportFormat)
  format: ExportFormat;

  @IsOptional()
  @IsObject()
  filters?: ListAuditLogsParams;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  includeFields?: string[];

  @IsOptional()
  @IsBoolean()
  emailWhenReady?: boolean;
}

export enum PaymentGatewayProvider {
  BANK_YEMEN = 'BANK_YEMEN',
  WESTERN_UNION = 'WESTERN_UNION',
  CRYPTO = 'CRYPTO',
  MOBILE_WALLET = 'MOBILE_WALLET',
  STRIPE = 'STRIPE',
  PAYPAL = 'PAYPAL',
}

export enum PaymentTransactionStatus {
  INITIATED = 'INITIATED',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
  CANCELLED = 'CANCELLED',
}

export class CreatePaymentRequest {
  @IsUUID()
  userId: string;

  @IsNumber()
  @Min(0)
  amount: number;

  @IsString()
  currency: string;

  @IsEnum(PaymentGatewayProvider)
  provider: PaymentGatewayProvider;

  @IsOptional()
  @IsObject()
  providerData?: Record<string, any>; // e.g., bank account details, crypto address

  @IsOptional()
  @IsUUID()
  relatedEntityId?: string; // e.g., bounty ID

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsUrl()
  returnUrl?: string; // for redirect after payment

  @IsOptional()
  @IsUrl()
  cancelUrl?: string;
}

export class PaymentIntentResponse {
  transactionId: string;
  status: PaymentTransactionStatus;
  providerTransactionId?: string;
  redirectUrl?: string; // if provider requires redirect
  qrCode?: string; // for mobile wallets
  expiresAt?: string;
}

export class RefundPaymentRequest {
  @IsUUID()
  transactionId: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  amount?: number; // partial refund

  @IsOptional()
  @IsString()
  reason?: string;
}

export class PaymentTransactionDetail {
  id: string;
  userId: string;
  amount: number;
  currency: string;
  provider: PaymentGatewayProvider;
  status: PaymentTransactionStatus;
  providerTransactionId?: string;
  relatedEntityId?: string;
  description?: string;
  errorMessage?: string;
  refundedAmount?: number;
  metadata?: Record<string, any>;
  initiatedAt: string;
  completedAt?: string;
  failedAt?: string;
  refundedAt?: string;
}

export class ListPaymentsParams extends PaginationParams {
  @IsOptional()
  @IsUUID()
  userId?: string;

  @IsOptional()
  @IsArray()
  @IsEnum(PaymentGatewayProvider, { each: true })
  providers?: PaymentGatewayProvider[];

  @IsOptional()
  @IsArray()
  @IsEnum(PaymentTransactionStatus, { each: true })
  status?: PaymentTransactionStatus[];

  @IsOptional()
  @IsDateString()
  fromDate?: string;

  @IsOptional()
  @IsDateString()
  toDate?: string;

  @IsOptional()
  @IsUUID()
  relatedEntityId?: string;
}

// ============================================================================
// ADDITIONAL SERVICES - BACKUP & RESTORE SERVICE
// ============================================================================

export enum BackupFrequency {
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY',
  CUSTOM = 'CUSTOM',
}

export enum BackupType {
  FULL = 'FULL',
  INCREMENTAL = 'INCREMENTAL',
  DIFFERENTIAL = 'DIFFERENTIAL',
}

export enum BackupStatus {
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  VERIFIED = 'VERIFIED',
  RESTORED = 'RESTORED',
}

export class CreateBackupScheduleRequest {
  @IsString()
  @MaxLength(100)
  scheduleName: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsEnum(BackupFrequency)
  frequency: BackupFrequency;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  cronExpression?: string; // required if frequency = CUSTOM

  @IsInt()
  @Min(1)
  @Max(3650)
  retentionDays: number;

  @IsInt()
  @Min(1)
  @Max(1000)
  maxBackups: number;

  @IsEnum(BackupType)
  backupType: BackupType;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tablesToBackup?: string[]; // if empty, all tables

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  excludeTables?: string[];

  @IsString()
  @MaxLength(50)
  storageProvider: string; // e.g., 'S3', 'LOCAL'

  @IsOptional()
  @IsString()
  @MaxLength(500)
  storagePath?: string;

  @IsOptional()
  @IsUUID()
  encryptionKeyId?: string;

  @IsBoolean()
  storeInYemen: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  yemeniStorageProvider?: string; // if storeInYemen true

  @IsBoolean()
  isActive: boolean;
}

export class UpdateBackupScheduleRequest {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  scheduleName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsOptional()
  @IsEnum(BackupFrequency)
  frequency?: BackupFrequency;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  cronExpression?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(3650)
  retentionDays?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(1000)
  maxBackups?: number;

  @IsOptional()
  @IsEnum(BackupType)
  backupType?: BackupType;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tablesToBackup?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  excludeTables?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(50)
  storageProvider?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  storagePath?: string;

  @IsOptional()
  @IsUUID()
  encryptionKeyId?: string;

  @IsOptional()
  @IsBoolean()
  storeInYemen?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  yemeniStorageProvider?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class BackupSchedule {
  id: string;
  scheduleName: string;
  description?: string;
  frequency: BackupFrequency;
  cronExpression?: string;
  retentionDays: number;
  maxBackups: number;
  backupType: BackupType;
  tablesToBackup?: string[];
  excludeTables?: string[];
  storageProvider: string;
  storagePath?: string;
  encryptionKeyId?: string;
  storeInYemen: boolean;
  yemeniStorageProvider?: string;
  isActive: boolean;
  lastRunStatus?: string;
  lastRunMessage?: string;
  lastRunAt?: string;
  nextRunAt?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
}

export class BackupRecord {
  id: string;
  scheduleId?: string;
  backupName: string;
  backupType: BackupType;
  backupSizeBytes?: number;
  backupFilePath: string;
  checksumSha256?: string;
  checksumMd5?: string;
  isVerified: boolean;
  storedInYemen: boolean;
  yemeniVerified: boolean;
  status: BackupStatus;
  startedAt: string;
  completedAt?: string;
  durationSeconds?: number;
  restoredAt?: string;
  restoredBy?: string;
  restoreNotes?: string;
  createdAt: string;
}

export class ListBackupSchedulesParams extends PaginationParams {
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  isActive?: boolean;

  @IsOptional()
  @IsEnum(BackupType)
  backupType?: BackupType;
}

export class ListBackupRecordsParams extends PaginationParams {
  @IsOptional()
  @IsUUID()
  scheduleId?: string;

  @IsOptional()
  @IsEnum(BackupStatus)
  status?: BackupStatus;

  @IsOptional()
  @IsDateString()
  fromDate?: string;

  @IsOptional()
  @IsDateString()
  toDate?: string;

  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  storedInYemen?: boolean;
}

export class TriggerBackupRequest {
  @IsOptional()
  @IsUUID()
  scheduleId?: string; // if not provided, one-off backup

  @IsOptional()
  @IsEnum(BackupType)
  backupType?: BackupType;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tablesToBackup?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}

export class RestoreBackupRequest {
  @IsUUID()
  backupId: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tablesToRestore?: string[]; // if empty, restore all

  @IsOptional()
  @IsBoolean()
  dryRun?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}

export class BackupVerificationResult {
  backupId: string;
  verified: boolean;
  checksumMatch: boolean;
  integrityCheckPassed: boolean;
  verificationDetails?: any;
  verifiedAt: string;
}

export interface IBackupService {
  // Schedules
  createSchedule(
    data: CreateBackupScheduleRequest,
    userId: string,
  ): Promise<ApiResponse<BackupSchedule>>;
  updateSchedule(
    scheduleId: string,
    data: UpdateBackupScheduleRequest,
    userId: string,
  ): Promise<ApiResponse<BackupSchedule>>;
  deleteSchedule(scheduleId: string): Promise<ApiResponse<void>>;
  getSchedule(scheduleId: string): Promise<ApiResponse<BackupSchedule>>;
  listSchedules(
    params: ListBackupSchedulesParams,
  ): Promise<ApiResponse<{ schedules: BackupSchedule[]; total: number }>>;
  toggleSchedule(
    scheduleId: string,
    isActive: boolean,
  ): Promise<ApiResponse<BackupSchedule>>;

  // Backups
  triggerBackup(
    data: TriggerBackupRequest,
    userId: string,
  ): Promise<ApiResponse<BackupRecord>>;
  listBackups(
    params: ListBackupRecordsParams,
  ): Promise<ApiResponse<{ backups: BackupRecord[]; total: number }>>;
  getBackup(backupId: string): Promise<ApiResponse<BackupRecord>>;
  deleteBackup(backupId: string): Promise<ApiResponse<void>>;
  verifyBackup(
    backupId: string,
  ): Promise<ApiResponse<BackupVerificationResult>>;
  restoreBackup(
    data: RestoreBackupRequest,
    userId: string,
  ): Promise<ApiResponse<{ jobId: string }>>;

  // Download
  getBackupDownloadUrl(
    backupId: string,
  ): Promise<ApiResponse<{ url: string; expiresAt: string }>>;
}

// ============================================================================
// ADDITIONAL SERVICES - SECURITY MONITORING SERVICE
// ============================================================================

export enum SecurityEventCategory {
  AUTHENTICATION = 'AUTHENTICATION',
  AUTHORIZATION = 'AUTHORIZATION',
  DATA_ACCESS = 'DATA_ACCESS',
  DATA_MODIFICATION = 'DATA_MODIFICATION',
  SYSTEM = 'SYSTEM',
  NETWORK = 'NETWORK',
  COMPLIANCE = 'COMPLIANCE',
}

export enum SecurityEventSeverity {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
  INFO = 'INFO',
}

export enum SecurityEventStatus {
  OPEN = 'OPEN',
  INVESTIGATING = 'INVESTIGATING',
  CONTAINED = 'CONTAINED',
  RESOLVED = 'RESOLVED',
  FALSE_POSITIVE = 'FALSE_POSITIVE',
}

export class AnomalyRule {
  id: string;
  ruleName: string;
  ruleNameArabic?: string;
  ruleDescription?: string;
  ruleDescriptionArabic?: string;
  ruleType: string;
  conditions: any;
  timeWindow?: string;
  appliesToYemeniOnly: boolean;
  yemeniGovernorates?: string[];
  yemeniInstitutionTypes?: string[];
  actions: any;
  severity: SecurityEventSeverity;
  isActive: boolean;
  isSystemRule: boolean;
  triggerCount: number;
  lastTriggeredAt?: string;
  falsePositiveCount: number;
  truePositiveCount: number;
  yemeniRegulationReference?: string;
  requiresYemeniApproval: boolean;
  yemeniApproved: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
}

export class SecurityEvent {
  id: string;
  eventType: string;
  eventCategory: SecurityEventCategory;
  eventSubtype?: string;
  severity: SecurityEventSeverity;
  confidenceScore: number;
  sourceIp?: string;
  sourceCountry?: string;
  sourceUserAgent?: string;
  userId?: string;
  sessionId?: string;
  affectedResource?: string;
  affectedEndpoint?: string;
  affectedEntityType?: string;
  affectedEntityId?: string;
  description?: string;
  rawEvent?: any;
  normalizedEvent?: any;
  indicatorsOfCompromise?: any;
  involvesYemeniData: boolean;
  requiresYemeniReporting: boolean;
  yemeniReportSubmitted: boolean;
  actionTaken?: string;
  automatedResponse: boolean;
  responseDetails?: any;
  status: SecurityEventStatus;
  resolvedAt?: string;
  resolvedBy?: string;
  resolutionNotes?: string;
  alertSent: boolean;
  alertSentAt?: string;
  alertChannels?: string[];
  alertRecipients?: string[];
  createdAt: string;
  updatedAt: string;
}

export class CreateAnomalyRuleRequest {
  @IsString()
  @MaxLength(200)
  ruleName: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  ruleNameArabic?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  ruleDescription?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  ruleDescriptionArabic?: string;

  @IsString()
  ruleType: string;

  @IsObject()
  conditions: any;

  @IsOptional()
  @IsString()
  timeWindow?: string; // e.g., '1 hour', '1 day'

  @IsOptional()
  @IsBoolean()
  appliesToYemeniOnly?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  yemeniGovernorates?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  yemeniInstitutionTypes?: string[];

  @IsObject()
  actions: any;

  @IsEnum(SecurityEventSeverity)
  severity: SecurityEventSeverity;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsBoolean()
  requiresYemeniApproval?: boolean;
}

export class UpdateAnomalyRuleRequest {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  ruleName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  ruleNameArabic?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  ruleDescription?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  ruleDescriptionArabic?: string;

  @IsOptional()
  @IsString()
  ruleType?: string;

  @IsOptional()
  @IsObject()
  conditions?: any;

  @IsOptional()
  @IsString()
  timeWindow?: string;

  @IsOptional()
  @IsBoolean()
  appliesToYemeniOnly?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  yemeniGovernorates?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  yemeniInstitutionTypes?: string[];

  @IsOptional()
  @IsObject()
  actions?: any;

  @IsOptional()
  @IsEnum(SecurityEventSeverity)
  severity?: SecurityEventSeverity;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsBoolean()
  requiresYemeniApproval?: boolean;
}

export class ListAnomalyRulesParams extends PaginationParams {
  @IsOptional()
  @IsString()
  ruleType?: string;

  @IsOptional()
  @IsEnum(SecurityEventSeverity)
  severity?: SecurityEventSeverity;

  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  isActive?: boolean;

  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  isSystemRule?: boolean;
}

export class ListSecurityEventsParams extends PaginationParams {
  @IsOptional()
  @IsArray()
  @IsEnum(SecurityEventCategory, { each: true })
  categories?: SecurityEventCategory[];

  @IsOptional()
  @IsArray()
  @IsEnum(SecurityEventSeverity, { each: true })
  severities?: SecurityEventSeverity[];

  @IsOptional()
  @IsArray()
  @IsEnum(SecurityEventStatus, { each: true })
  status?: SecurityEventStatus[];

  @IsOptional()
  @IsUUID()
  userId?: string;

  @IsOptional()
  @IsString()
  sourceIp?: string;

  @IsOptional()
  @IsDateString()
  fromDate?: string;

  @IsOptional()
  @IsDateString()
  toDate?: string;

  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  involvesYemeniData?: boolean;
}

export class UpdateSecurityEventRequest {
  @IsOptional()
  @IsEnum(SecurityEventStatus)
  status?: SecurityEventStatus;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  resolutionNotes?: string;

  @IsOptional()
  @IsString()
  actionTaken?: string;
}

export class AcknowledgeSecurityEventRequest {
  @IsString()
  @MaxLength(500)
  note?: string;
}

export class TriggerAnomalyEvaluationRequest {
  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  ruleIds?: string[]; // if empty, evaluate all active rules
}

// Add this class before ISecurityMonitoringService
export class ExportSecurityEventsRequest {
  @IsEnum(ExportFormat)
  format: ExportFormat;

  @IsOptional()
  @ValidateNested()
  @Type(() => ListSecurityEventsParams)
  filters?: ListSecurityEventsParams;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  includeFields?: string[];

  @IsOptional()
  @IsBoolean()
  emailWhenReady?: boolean;
}
export interface ISecurityMonitoringService {
  // Anomaly Rules
  createAnomalyRule(
    data: CreateAnomalyRuleRequest,
    userId: string,
  ): Promise<ApiResponse<AnomalyRule>>;
  updateAnomalyRule(
    ruleId: string,
    data: UpdateAnomalyRuleRequest,
    userId: string,
  ): Promise<ApiResponse<AnomalyRule>>;
  deleteAnomalyRule(ruleId: string): Promise<ApiResponse<void>>;
  getAnomalyRule(ruleId: string): Promise<ApiResponse<AnomalyRule>>;
  listAnomalyRules(
    params: ListAnomalyRulesParams,
  ): Promise<ApiResponse<{ rules: AnomalyRule[]; total: number }>>;
  toggleAnomalyRule(
    ruleId: string,
    isActive: boolean,
  ): Promise<ApiResponse<AnomalyRule>>;
  triggerAnomalyEvaluation(
    data: TriggerAnomalyEvaluationRequest,
  ): Promise<ApiResponse<{ jobId: string }>>;

  // Security Events
  listSecurityEvents(
    params: ListSecurityEventsParams,
  ): Promise<ApiResponse<{ events: SecurityEvent[]; total: number }>>;
  getSecurityEvent(eventId: string): Promise<ApiResponse<SecurityEvent>>;
  updateSecurityEvent(
    eventId: string,
    data: UpdateSecurityEventRequest,
    userId: string,
  ): Promise<ApiResponse<SecurityEvent>>;
  acknowledgeSecurityEvent(
    eventId: string,
    data: AcknowledgeSecurityEventRequest,
    userId: string,
  ): Promise<ApiResponse<SecurityEvent>>;
  resolveSecurityEvent(
    eventId: string,
    data: { resolutionNotes: string },
    userId: string,
  ): Promise<ApiResponse<SecurityEvent>>;
  markAsFalsePositive(
    eventId: string,
    reason: string,
  ): Promise<ApiResponse<SecurityEvent>>;

  // Stats / Dashboard
  getSecurityDashboardStats(
    period?: 'day' | 'week' | 'month',
  ): Promise<ApiResponse<any>>;
  exportSecurityEvents(
    data: ExportSecurityEventsRequest,
  ): Promise<ApiResponse<ExportJob>>;
}

// ============================================================================
// ADDITIONAL SERVICES - COMPLIANCE MANAGEMENT SERVICE
// ============================================================================

export enum ComplianceRecordType {
  AUTHORITY_REQUEST = 'AUTHORITY_REQUEST',
  REGULATORY_FILING = 'REGULATORY_FILING',
  AUDIT_REQUEST = 'AUDIT_REQUEST',
  DATA_SUBJECT_REQUEST = 'DATA_SUBJECT_REQUEST',
  INTERNAL_REVIEW = 'INTERNAL_REVIEW',
}

export enum ComplianceRecordStatus {
  DRAFT = 'DRAFT',
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED',
}

export enum DataRetentionAction {
  ARCHIVE = 'ARCHIVE',
  DELETE = 'DELETE',
  ANONYMIZE = 'ANONYMIZE',
  REVIEW = 'REVIEW',
}

export class CreateComplianceRecordRequest {
  @IsEnum(ComplianceRecordType)
  recordType: ComplianceRecordType;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  referenceId?: string;

  @IsOptional()
  @IsUUID()
  userId?: string;

  @IsOptional()
  @IsUUID()
  institutionId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  yemeniRegulationReference?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  yemeniAuthority?: string;

  @IsOptional()
  @IsDateString()
  yemeniDeadline?: string;

  @IsOptional()
  @IsObject()
  requestData?: any;

  @IsOptional()
  @IsObject()
  metadata?: any;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsUUID()
  assignedToUserId?: string;
}

export class UpdateComplianceRecordRequest {
  @IsOptional()
  @IsObject()
  responseData?: any;

  @IsOptional()
  @IsObject()
  metadata?: any;

  @IsOptional()
  @IsEnum(ComplianceRecordStatus)
  status?: ComplianceRecordStatus;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;

  @IsOptional()
  @IsUUID()
  assignedToUserId?: string;
}

export class ComplianceRecord {
  id: string;
  recordType: ComplianceRecordType;
  referenceId?: string;
  userId?: string;
  institutionId?: string;
  yemeniRegulationReference?: string;
  yemeniAuthority?: string;
  yemeniDeadline?: string;
  requestData?: any;
  responseData?: any;
  metadata?: any;
  status: ComplianceRecordStatus;
  requestedAt: string;
  processedAt?: string;
  completedAt?: string;
  dueDate?: string;
  assignedToUserId?: string;
  completedByUserId?: string;
  yemeniComplianceOfficerId?: string;
  createdAt: string;
  updatedAt: string;
  createdByUserId?: string;
}

export class ListComplianceRecordsParams extends PaginationParams {
  @IsOptional()
  @IsArray()
  @IsEnum(ComplianceRecordType, { each: true })
  recordTypes?: ComplianceRecordType[];

  @IsOptional()
  @IsArray()
  @IsEnum(ComplianceRecordStatus, { each: true })
  status?: ComplianceRecordStatus[];

  @IsOptional()
  @IsUUID()
  userId?: string;

  @IsOptional()
  @IsUUID()
  institutionId?: string;

  @IsOptional()
  @IsUUID()
  assignedToUserId?: string;

  @IsOptional()
  @IsDateString()
  fromDate?: string;

  @IsOptional()
  @IsDateString()
  toDate?: string;

  @IsOptional()
  @IsDateString()
  dueBefore?: string;
}

export class DataRetentionPolicy {
  id: string;
  policyName: string;
  policyNameArabic?: string;
  description?: string;
  descriptionArabic?: string;
  tableName: string;
  retentionPeriod: string; // interval string
  retentionAction: DataRetentionAction;
  yemeniRegulationReference?: string;
  yemeniRetentionRequired: boolean;
  scheduleCron?: string;
  lastExecutedAt?: string;
  nextExecutionAt?: string;
  recordsProcessed: number;
  lastBatchSize?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
}

export class CreateDataRetentionPolicyRequest {
  @IsString()
  @MaxLength(200)
  policyName: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  policyNameArabic?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  descriptionArabic?: string;

  @IsString()
  @MaxLength(100)
  tableName: string;

  @IsString()
  retentionPeriod: string; // e.g., '1 year', '90 days'

  @IsEnum(DataRetentionAction)
  retentionAction: DataRetentionAction;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  yemeniRegulationReference?: string;

  @IsBoolean()
  yemeniRetentionRequired: boolean;

  @IsOptional()
  @IsString()
  scheduleCron?: string; // default daily?

  @IsBoolean()
  isActive: boolean;
}

export class UpdateDataRetentionPolicyRequest {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  policyName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  policyNameArabic?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  descriptionArabic?: string;

  @IsOptional()
  @IsString()
  retentionPeriod?: string;

  @IsOptional()
  @IsEnum(DataRetentionAction)
  retentionAction?: DataRetentionAction;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  yemeniRegulationReference?: string;

  @IsOptional()
  @IsBoolean()
  yemeniRetentionRequired?: boolean;

  @IsOptional()
  @IsString()
  scheduleCron?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class ListDataRetentionPoliciesParams extends PaginationParams {
  @IsOptional()
  @IsString()
  tableName?: string;

  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  isActive?: boolean;
}

export class ExecuteRetentionPolicyRequest {
  @IsUUID()
  policyId: string;

  @IsOptional()
  @IsBoolean()
  dryRun?: boolean;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10000)
  batchSize?: number;
}

export interface IComplianceManagementService {
  // Compliance Records
  createComplianceRecord(
    data: CreateComplianceRecordRequest,
    userId: string,
  ): Promise<ApiResponse<ComplianceRecord>>;
  updateComplianceRecord(
    recordId: string,
    data: UpdateComplianceRecordRequest,
    userId: string,
  ): Promise<ApiResponse<ComplianceRecord>>;
  getComplianceRecord(recordId: string): Promise<ApiResponse<ComplianceRecord>>;
  listComplianceRecords(
    params: ListComplianceRecordsParams,
  ): Promise<ApiResponse<{ records: ComplianceRecord[]; total: number }>>;
  deleteComplianceRecord(recordId: string): Promise<ApiResponse<void>>;
  completeComplianceRecord(
    recordId: string,
    data: { responseData?: any; notes?: string },
    userId: string,
  ): Promise<ApiResponse<ComplianceRecord>>;

  // Data Retention Policies
  createRetentionPolicy(
    data: CreateDataRetentionPolicyRequest,
    userId: string,
  ): Promise<ApiResponse<DataRetentionPolicy>>;
  updateRetentionPolicy(
    policyId: string,
    data: UpdateDataRetentionPolicyRequest,
    userId: string,
  ): Promise<ApiResponse<DataRetentionPolicy>>;
  deleteRetentionPolicy(policyId: string): Promise<ApiResponse<void>>;
  getRetentionPolicy(
    policyId: string,
  ): Promise<ApiResponse<DataRetentionPolicy>>;
  listRetentionPolicies(
    params: ListDataRetentionPoliciesParams,
  ): Promise<ApiResponse<{ policies: DataRetentionPolicy[]; total: number }>>;
  toggleRetentionPolicy(
    policyId: string,
    isActive: boolean,
  ): Promise<ApiResponse<DataRetentionPolicy>>;
  executeRetentionPolicy(
    data: ExecuteRetentionPolicyRequest,
    userId: string,
  ): Promise<ApiResponse<{ jobId: string; recordsAffected: number }>>;
  getRetentionExecutionHistory(
    policyId: string,
    params: PaginationParams,
  ): Promise<ApiResponse<{ executions: any[]; total: number }>>;
}

// ============================================================================
// ENTITY INTERFACES (for responses)
// ============================================================================

export interface UserProfile {
  id: string;
  username: string;
  email?: string;
  profileImageUrl?: string;
  bio?: string;
  bioArabic?: string;
  countryCode: string;
  governorate?: string;
  city?: string;
  yemeniVerified: boolean;
  yemeniVerificationLevel:
    | 'NONE'
    | 'BASIC'
    | 'ACADEMIC'
    | 'FULL'
    | 'GOVERNMENT';
  isYemeniStudent: boolean;
  isYemeniAcademic: boolean;
  isYemeniProfessional: boolean;
  areasOfExpertise?: string[];
  certifications?: string[];
  reputationScore: number;
  reportsSubmitted: number;
  reportsAccepted: number;
  totalBountyEarned: number;
  createdAt: string;
}

export interface UserDetail extends UserProfile {
  phone?: string;
  email: string;
  mfaEnabled: boolean;
  accountStatus: string;
  securityLevel: string;
  riskScore: number;
  lastLoginAt?: string;
  yemeniReportsSubmitted: number;
  yemeniReportsAccepted: number;
  yemeniInstitutionsHelped: number;
  yemeniBountyEarned: number;
  paymentMethods?: PaymentMethod[];
  notificationSettings?: NotificationSettings;
}

export interface PaymentMethod {
  id: string;
  type: PaymentMethodType;
  label: string;
  isDefault: boolean;
  details: any;
  verified: boolean;
  createdAt: string;
}

export interface NotificationSettings {
  emailEnabled: boolean;
  smsEnabled: boolean;
  inAppEnabled: boolean;
  categories: {
    reportUpdates: boolean;
    bountyUpdates: boolean;
    systemAlerts: boolean;
    yemeniCompliance: boolean;
    marketing: boolean;
    community: boolean;
  };
  quietHoursEnabled: boolean;
  quietHoursStart?: string;
  quietHoursEnd?: string;
  pauseOnYemeniHolidays: boolean;
  maxDailyEmails?: number;
}

export interface InstitutionProfile {
  id: string;
  name: string;
  nameArabic?: string;
  description?: string;
  descriptionArabic?: string;
  logoUrl?: string;
  websiteUrl?: string;
  institutionType: string;
  countryCode: string;
  governorate?: string;
  city?: string;
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED' | 'SUSPENDED';
  hasBountyProgram: boolean;
  totalPrograms: number;
  totalReports: number;
  totalBountiesPaid: number;
  createdAt: string;
}

export interface InstitutionDetail extends InstitutionProfile {
  legalName?: string;
  legalNameArabic?: string;
  securityEmail?: string;
  contactEmail?: string;
  address?: string;
  addressArabic?: string;
  sector?: string;
  subSector?: string;
  yemeniRegistrationNumber?: string;
  yemeniTaxNumber?: string;
  securityMaturityLevel: string;
  complianceFrameworks: string[];
  securityCertifications: string[];
  acceptedPaymentMethods: string[];
  paymentTermsDays: number;
  autoPaymentEnabled: boolean;
  yemeniBankCode?: string;
  yemeniBankAccountLast4?: string;
  status: string;
  members?: InstitutionMember[];
}

export interface InstitutionMember {
  userId: string;
  username: string;
  email?: string;
  profileImageUrl?: string;
  membershipType: string;
  title?: string;
  department?: string;
  canManagePrograms: boolean;
  canManageMembers: boolean;
  canViewReports: boolean;
  canTriageReports: boolean;
  canPayBounties: boolean;
  canManageSettings: boolean;
  membershipStatus: string;
  joinedAt: string;
}

export interface BountyProgramSummary {
  id: string;
  institutionId: string;
  institutionName: string;
  name: string;
  nameArabic?: string;
  slug: string;
  shortDescription?: string;
  shortDescriptionArabic?: string;
  logoUrl?: string;
  programStatus: ProgramStatus;
  visibility: ProgramVisibility;
  currency: string;
  minBounty: number;
  maxBounty: number;
  totalReports: number;
  totalBountiesPaid: number;
  averageSeverity?: string;
  acceptanceRate: number;
  createdAt: string;
  startDate?: string;
  endDate?: string;
}

export interface BountyProgramDetail extends BountyProgramSummary {
  description?: string;
  descriptionArabic?: string;
  scopeDocument?: string;
  scopeDocumentArabic?: string;
  inScopeAssets?: any;
  outOfScopeAssets?: any;
  rulesOfEngagement?: string;
  rulesOfEngagementArabic?: string;
  testingGuidelines?: string;
  testingGuidelinesArabic?: string;
  prohibitedActions?: string;
  prohibitedActionsArabic?: string;
  legalTerms?: string;
  legalTermsArabic?: string;
  safeHarborPolicy: boolean;
  yemeniLawsCompliant: boolean;
  applicableYemeniLaws: string[];
  requiresYemeniResidency: boolean;
  requireYemeniBankAccount: boolean;
  requireTaxDocument: boolean;
  taxDocumentThresholdUsd: number;
  allowAnonymousReports: boolean;
  requirePgpEncryption: boolean;
  requireVpn: boolean;
  require2faForResearchers: boolean;
  autoTriageEnabled: boolean;
  bountyTable?: any;
  acceptYemeniRial: boolean;
  rialExchangeRate?: number;
  acceptedPaymentMethods: string[];
  targetYemeniStudents: boolean;
  targetYemeniUniversities?: string[];
  yemeniGovernorateTarget?: string[];
  excludeYemeniHolidays: boolean;
  holidayGracePeriodDays: number;
}

export interface ReportSummary {
  id: string;
  reportId: string;
  title: string;
  severity: Severity;
  status: ReportStatus;
  createdAt: string;
  updatedAt: string;
  reporter: {
    id: string;
    username: string;
    yemeniVerified: boolean;
  };
  institution: {
    id: string;
    name: string;
  };
  program?: {
    id: string;
    name: string;
  };
  bountyAmount?: number;
  currency?: string;
  commentCount: number;
  attachmentCount: number;
  isSensitive: boolean;
}

export interface ReportDetail extends ReportSummary {
  assetType: string;
  assetUrl?: string;
  assetIp?: string;
  assetDomain?: string;
  assetTechnology?: string[];
  vulnerabilityType: string;
  cweId?: number;
  cvssVector?: string;
  cvssScore?: number;
  cvssSeverity?: string;
  impactDescription?: string;
  attackScenario?: string;
  businessImpact?: string;
  technicalImpact?: string;
  affectedUsersCount?: string;
  stepsToReproduce: string;
  pocDescription?: string;
  screenshotsUrls?: string[];
  videoUrl?: string;
  suggestedFix?: string;
  referencesUrl?: string[];
  reporterNotes?: string;
  triageNotes?: string;
  internalNotes?: string;
  assignedTo?: {
    id: string;
    username: string;
  };
  triagedBy?: {
    id: string;
    username: string;
  };
  triagePriority?: string;
  triagedAt?: string;
  resolvedAt?: string;
  closedAt?: string;
  disclosureStatus: string;
  plannedDisclosureDate?: string;
  disclosureNotes?: string;
  isDuplicate: boolean;
  duplicateOf?: string;
  duplicateCount: number;
  containsYemeniData: boolean;
  yemeniDataTypes?: string[];
  requiresYemeniApproval: boolean;
  yemeniApproved: boolean;
  yemeniApprovedAt?: string;
  comments: ReportComment[];
  attachments: ReportAttachment[];
  bounty?: BountySummary;
}

export interface ReportComment {
  id: string;
  userId: string;
  username: string;
  profileImageUrl?: string;
  content: string;
  contentType: 'PUBLIC' | 'INTERNAL' | 'ADMIN_ONLY';
  isSystem: boolean;
  createdAt: string;
  edited: boolean;
  reactions?: Record<string, number>;
}

export interface ReportAttachment {
  id: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  url: string;
  uploadedAt: string;
  uploadedBy: {
    id: string;
    username: string;
  };
}

export interface BountySummary {
  id: string;
  reportId: string;
  baseAmount: number;
  bonusAmount: number;
  totalAmount: number;
  currency: string;
  yemeniRialAmount?: number;
  status: BountyStatus;
  approvedAt?: string;
  paidAt?: string;
  paymentMethod?: string;
}

export interface BountyDetail extends BountySummary {
  approvedBy?: {
    id: string;
    username: string;
  };
  approvalNotes?: string;
  yemeniComplianceApproved: boolean;
  yemeniComplianceOfficer?: {
    id: string;
    username: string;
  };
  yemeniComplianceNotes?: string;
  rejectedBy?: {
    id: string;
    username: string;
  };
  rejectionReason?: string;
  paidBy?: {
    id: string;
    username: string;
  };
  paymentReference?: string;
  transactionId?: string;
  paymentProofUrl?: string;
  payments?: PaymentTransaction[];
}

export interface PaymentTransaction {
  id: string;
  amount: number;
  currency: string;
  yemeniRialAmount?: number;
  exchangeRate?: number;
  method: string;
  provider?: string;
  status: string;
  reference?: string;
  transactionId?: string;
  processedAt?: string;
  notes?: string;
}

export interface YemeniBankingInfo {
  bankCode: string;
  bankName: string;
  accountLast4: string;
  accountHolderName?: string;
  nationalIdLast4: string;
  complianceStatus: string;
  centralBankRegistered: boolean;
  taxRegistered: boolean;
  amlCheckPassed: boolean;
  kycCompleted: boolean;
  kycLevel: string;
  monthlyLimit: number;
  singleTransactionLimit: number;
  annualLimit: number;
}

export interface YemeniAcademicInfo {
  universityId: string;
  universityName: string;
  studentIdLast4: string;
  academicProgram?: string;
  enrollmentYear?: number;
  expectedGraduationYear?: number;
  verificationStatus: string;
  verificationMethod: string;
  verifiedAt?: string;
  expiresAt?: string;
}

export interface Notification {
  id: string;
  title: string;
  titleArabic?: string;
  message: string;
  messageArabic?: string;
  type: string;
  isRead: boolean;
  isActionable: boolean;
  actionUrl?: string;
  actionLabel?: string;
  actionLabelArabic?: string;
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  createdAt: string;
  expiresAt?: string;
}

export interface AuthResponse {
  user: UserProfile;
  token: string;
  refreshToken: string;
  expiresIn: number;
  mfaRequired?: boolean;
  mfaMethod?: string;
}

export interface MfaSetupResponse {
  secret?: string;
  qrCode?: string;
  backupCodes?: string[];
  method: string;
}

export interface ActiveSession {
  id: string;
  deviceName?: string;
  deviceType?: string;
  ipAddress: string;
  location?: string;
  lastActive: string;
  createdAt: string;
  isCurrent: boolean;
}

export interface UserStats {
  reports: {
    submitted: number;
    accepted: number;
    awarded: number;
    averageSeverity?: number;
    bySeverity: Record<string, number>;
  };
  bounties: {
    totalEarned: number;
    currency: string;
    byYear: Record<string, number>;
    pending: number;
    paid: number;
  };
  institutions: {
    helped: number;
    unique: number;
  };
  reputation: {
    score: number;
    rank?: number;
    level: string;
  };
  activity: {
    lastMonthReports: number;
    lastMonthComments: number;
    lastMonthBounties: number;
  };
  yemeniSpecific?: {
    verified: boolean;
    academicVerified: boolean;
    bankingCompliant: boolean;
    totalYemeniBounty: number;
  };
}

export interface ActivityItem {
  id: string;
  type:
    | 'report_submitted'
    | 'report_updated'
    | 'comment_added'
    | 'bounty_received'
    | 'status_changed';
  description: string;
  descriptionArabic?: string;
  timestamp: string;
  reportId?: string;
  reportTitle?: string;
  amount?: number;
  currency?: string;
  icon?: string;
}

export interface YemeniComplianceStatus {
  overallStatus: 'NON_COMPLIANT' | 'PARTIALLY_COMPLIANT' | 'FULLY_COMPLIANT';
  academic?: YemeniAcademicInfo;
  banking?: YemeniBankingInfo;
  nationalIdVerified: boolean;
  taxRegistered: boolean;
  eligibleForPayments: boolean;
  monthlyLimitRemaining?: number;
  annualLimitRemaining?: number;
}

export interface InstitutionCompliance {
  yemeniRegistrationVerified: boolean;
  taxRegistered: boolean;
  centralBankRegistered: boolean;
  sanctionsCheckPassed: boolean;
  amlCompliant: boolean;
  dataLocalizationCompliant: boolean;
  requiredActions: string[];
  lastAuditDate?: string;
  nextAuditDue?: string;
}

export interface InstitutionStats {
  programs: {
    total: number;
    active: number;
    drafts: number;
    closed: number;
  };
  reports: {
    total: number;
    byStatus: Record<string, number>;
    bySeverity: Record<string, number>;
    averageTimeToTriage?: number;
    averageTimeToResolution?: number;
  };
  bounties: {
    totalPaid: number;
    currency: string;
    averageBounty: number;
    byMonth: Array<{ month: string; amount: number }>;
  };
  researchers: {
    total: number;
    yemeni: number;
    active: number;
  };
  activity: {
    lastWeekReports: number;
    lastWeekComments: number;
    lastWeekBounties: number;
  };
}

export interface ProgramStats {
  totalReports: number;
  openReports: number;
  averageSeverity: string;
  acceptanceRate: number;
  averageBounty: number;
  totalBountiesPaid: number;
  topResearchers: Array<{
    userId: string;
    username: string;
    reportCount: number;
    totalBounty: number;
  }>;
  reportsOverTime: Array<{ date: string; count: number }>;
  bountiesOverTime: Array<{ date: string; amount: number }>;
}

export interface ProgramAccess {
  userId: string;
  username: string;
  email?: string;
  grantedAt: string;
  grantedBy: string;
  expiresAt?: string;
}

export interface ReportActivityItem {
  id: string;
  type: string;
  description: string;
  descriptionArabic?: string;
  userId: string;
  username: string;
  timestamp: string;
  data?: any;
}

export interface GlobalBountyStats {
  totalBountiesPaid: number;
  totalAmountPaid: number;
  currency: string;
  averageBounty: number;
  byMonth: Array<{ month: string; count: number; amount: number }>;
  byInstitution: Array<{
    institutionId: string;
    institutionName: string;
    count: number;
    amount: number;
  }>;
  byResearcher: Array<{
    researcherId: string;
    username: string;
    count: number;
    amount: number;
  }>;
  bySeverity: Record<string, { count: number; amount: number }>;
}

export interface YemeniBountyCompliance {
  bountyId: string;
  researcher: {
    yemeniVerified: boolean;
    bankingCompliant: boolean;
    taxRegistered: boolean;
  };
  paymentMethodCompliant: boolean;
  amountWithinLimits: boolean;
  centralBankApprovalRequired: boolean;
  centralBankApprovalObtained: boolean;
  taxDeducted: boolean;
  taxAmount?: number;
  taxPercentage?: number;
  sanctionsCheckPassed: boolean;
  amlCheckPassed: boolean;
  pepCheckPassed: boolean;
  overallCompliant: boolean;
  requiredActions: string[];
  notes?: string;
}

export interface YemeniComplianceDetail {
  user: UserProfile;
  academic?: YemeniAcademicInfo;
  banking?: YemeniBankingInfo;
  nationalIdVerified: boolean;
  nationalIdLast4?: string;
  taxRegistered: boolean;
  taxNumberLast4?: string;
  sanctionsCheckPassed: boolean;
  amlCheckPassed: boolean;
  pepCheckPassed: boolean;
  overallStatus: string;
  verifiedAt?: string;
  verifiedBy?: string;
  expiryDate?: string;
  requiredActions: string[];
  notes?: string;
}

export interface RegulatoryReportSummary {
  id: string;
  type: string;
  periodStart: string;
  periodEnd: string;
  generatedAt: string;
  generatedBy: string;
  status: string;
  format: string;
  size?: number;
}

export interface YemeniHoliday {
  id: string;
  name: string;
  nameArabic: string;
  date: string;
  hijriDate?: string;
  type: string;
  subtype?: string;
  durationDays: number;
  affectsBanking: boolean;
  isRecurring: boolean;
}

export interface YemeniBank {
  code: string;
  name: string;
  nameArabic: string;
  swiftCode?: string;
  supportsInternational: boolean;
  hasMobileWallet: boolean;
  mobileWalletName?: string;
  logoUrl?: string;
}

export interface YemeniUniversity {
  id: string;
  name: string;
  nameArabic: string;
  governorate: string;
  city: string;
  type: string;
  accreditationStatus: string;
  website?: string;
  emailDomain?: string;
}

export interface SystemStats {
  users: {
    total: number;
    active: number;
    yemeniVerified: number;
    newLastMonth: number;
  };
  institutions: {
    total: number;
    verified: number;
    withPrograms: number;
  };
  reports: {
    total: number;
    open: number;
    resolved: number;
    averageTimeToResolution: number;
  };
  bounties: {
    totalPaid: number;
    currency: string;
    averageBounty: number;
    pendingPayments: number;
  };
  payments: {
    totalProcessed: number;
    totalAmount: number;
    byMethod: Record<string, number>;
  };
  compliance: {
    pendingAcademicVerifications: number;
    pendingBankingVerifications: number;
    pendingBountyApprovals: number;
    flaggedReports: number;
  };
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userId?: string;
  username?: string;
  action: string;
  entityType: string;
  entityId: string;
  oldValues?: any;
  newValues?: any;
  ipAddress?: string;
  userAgent?: string;
}

export interface SecurityEvent {
  id: string;
  timestamp: string;
  type: string;
  severity: string;
  description: string;
  userId?: string;
  ipAddress?: string;
  sourceCountry?: string;
  status: string;
  resolvedAt?: string;
}

export interface SystemConfig {
  [key: string]: any;
}

export interface Country {
  code: string;
  name: string;
  nameArabic?: string;
  dialCode: string;
  flag?: string;
}

export interface Governorate {
  id: string;
  name: string;
  nameArabic: string;
  cities?: string[];
}

export interface Currency {
  code: string;
  name: string;
  symbol: string;
  decimals: number;
}

export interface CweItem {
  id: number;
  name: string;
  description?: string;
}

export interface Message {
  id: string;
  senderId: string;
  senderUsername: string;
  recipientId: string;
  content: string;
  attachments?: MessageAttachment[];
  isRead: boolean;
  readAt?: string;
  createdAt: string;
  updatedAt: string;
  inReplyTo?: string;
}

export interface MessageAttachment {
  id: string;
  fileName: string;
  fileSize: number;
  url: string;
}

export interface Conversation {
  otherUserId: string;
  otherUsername: string;
  otherProfileImage?: string;
  lastMessage: Message;
  unreadCount: number;
  updatedAt: string;
}

export interface Dispute {
  id: string;
  caseNumber: string;
  relatedEntityType: string;
  relatedEntityId: string;
  relatedEntityTitle?: string;
  createdBy: {
    id: string;
    username: string;
    role: 'REPORTER' | 'INSTITUTION' | 'ADMIN';
  };
  againstParty: {
    id: string;
    username: string;
    role: string;
  };
  reason: string;
  description: string;
  status: DisputeStatus;
  priority: DisputePriority;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
  outcome?: string;
}

export interface DisputeDetail extends Dispute {
  messages: DisputeMessage[];
  evidence: DisputeEvidence[];
  timeline: DisputeEvent[];
  adminNotes?: string;
}

export interface DisputeMessage {
  id: string;
  userId: string;
  username: string;
  content: string;
  attachments?: string[];
  createdAt: string;
}

export interface DisputeEvidence {
  id: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  url: string;
  description?: string;
  uploadedBy: string;
  uploadedAt: string;
}

export interface DisputeEvent {
  id: string;
  type: string;
  description: string;
  userId: string;
  username: string;
  timestamp: string;
  data?: any;
}

export interface Collaborator {
  userId: string;
  username: string;
  profileImage?: string;
  role: 'OWNER' | 'CO_AUTHOR' | 'REVIEWER';
  invitedBy?: string;
  invitedAt: string;
  joinedAt?: string;
  permissions: {
    canEdit: boolean;
    canAddComments: boolean;
    canUploadAttachments: boolean;
    canInvite: boolean;
  };
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  profileImage?: string;
  countryCode: string;
  yemeniVerified: boolean;
  score: number;
  reportsAccepted: number;
  totalBounty: number;
  reputation: number;
}

export interface InstitutionLeaderboardEntry {
  rank: number;
  institutionId: string;
  name: string;
  logoUrl?: string;
  countryCode: string;
  score: number;
  totalBountiesPaid: number;
  reportsResolved: number;
  averageSeverity?: string;
}

export interface BadgeDefinition {
  id: string;
  name: string;
  nameArabic?: string;
  description: string;
  descriptionArabic?: string;
  iconUrl: string;
  category: string;
  tier?: 'bronze' | 'silver' | 'gold' | 'platinum';
  criteria: string;
  points: number;
}

export interface UserBadge {
  badge: BadgeDefinition;
  earnedAt: string;
  context?: string;
  isFeatured: boolean;
}

export interface AchievementProgress {
  achievementId: string;
  name: string;
  description: string;
  progress: number;
  target: number;
  percentage: number;
  completed: boolean;
  completedAt?: string;
  reward?: {
    points: number;
    badge?: BadgeDefinition;
  };
}

export interface LevelInfo {
  currentLevel: number;
  currentXP: number;
  nextLevelXP: number;
  progress: number;
  totalXP: number;
  title?: string;
  titleArabic?: string;
}

export interface ReputationHistoryPoint {
  date: string;
  score: number;
  change: number;
}

export interface StreakInfo {
  currentSubmissionStreak: number;
  longestSubmissionStreak: number;
  currentCommentStreak: number;
  longestCommentStreak: number;
  lastSubmissionDate?: string;
  lastCommentDate?: string;
}

export interface Webhook {
  id: string;
  url: string;
  description?: string;
  events: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  lastTriggeredAt?: string;
  lastSuccessAt?: string;
  lastFailureAt?: string;
  failureCount: number;
}

export interface WebhookDetail extends Webhook {
  secret?: string;
  headers?: Record<string, string>;
  deliveries?: WebhookDelivery[];
}

export interface WebhookDelivery {
  id: string;
  webhookId: string;
  event: string;
  payload: any;
  responseStatus?: number;
  responseBody?: string;
  success: boolean;
  attempt: number;
  durationMs: number;
  createdAt: string;
}

export interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  createdAt: string;
  expiresAt?: string;
  lastUsedAt?: string;
  permissions: string[];
  key?: string;
}

export interface OAuthClient {
  id: string;
  clientId: string;
  clientSecret?: string;
  name: string;
  redirectUris: string[];
  allowedGrants: string[];
  logoUrl?: string;
  description?: string;
  createdAt: string;
  createdBy: string;
  isActive: boolean;
}

export interface EventTypeDefinition {
  name: string;
  description: string;
  category: string;
  samplePayload?: any;
}

export interface Ticket {
  id: string;
  ticketNumber: string;
  subject: string;
  category: SupportTicketCategory;
  priority: DisputePriority;
  status: SupportTicketStatus;
  createdBy: {
    id: string;
    username: string;
  };
  assignedTo?: {
    id: string;
    username: string;
  };
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  closedAt?: string;
  messageCount: number;
  lastMessageAt?: string;
}

export interface TicketDetail extends Ticket {
  messages: TicketMessage[];
  attachments: TicketAttachment[];
  internalNotes?: string[];
}

export interface TicketMessage {
  id: string;
  userId: string;
  username: string;
  content: string;
  attachments?: string[];
  isInternal: boolean;
  createdAt: string;
}

export interface TicketAttachment {
  id: string;
  fileName: string;
  fileSize: number;
  url: string;
}

export interface FaqItem {
  id: string;
  question: string;
  questionArabic?: string;
  answer: string;
  answerArabic?: string;
  category: string;
  order: number;
}

export interface ExportJob {
  id: string;
  type: string;
  format: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  progress: number;
  createdAt: string;
  completedAt?: string;
  expiresAt?: string;
  fileSize?: number;
  recordCount?: number;
  errorMessage?: string;
}

export interface ExportJobDetail extends ExportJob {
  downloadUrl?: string;
  filters: any;
  includedFields?: string[];
}

export interface BulkOperationJob {
  id: string;
  type: string;
  status: BulkOperationStatus;
  totalItems: number;
  processedItems: number;
  succeeded: number;
  failed: number;
  createdAt: string;
  completedAt?: string;
  createdBy: string;
}

export interface BulkOperationJobDetail extends BulkOperationJob {
  items: BulkOperationItem[];
  summary?: any;
  errorLog?: string;
}

export interface BulkOperationItem {
  id: string;
  status: 'SUCCESS' | 'FAILED';
  result?: any;
  error?: string;
}

export interface ReportDraft {
  id: string;
  userId: string;
  institutionId?: string;
  programId?: string;
  title?: string;
  vulnerabilityType?: string;
  stepsToReproduce?: string;
  impactDescription?: string;
  severity?: string;
  attachments: string[];
  isAnonymous: boolean;
  lastSavedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface TimeSeriesData {
  timestamp: string;
  value: number;
  [key: string]: any;
}

export interface CategoryCount {
  category: string;
  count: number;
  percentage?: number;
  value?: number;
}

export interface InstitutionBountyStats {
  institutionId: string;
  institutionName: string;
  totalBounties: number;
  totalAmount: number;
  currency: string;
  averageBounty: number;
  reportCount: number;
}

export interface YemeniComplianceStats {
  totalYemeniUsers: number;
  verifiedAcademic: number;
  verifiedBanking: number;
  fullyCompliant: number;
  pendingVerification: number;
  averageMonthlyLimit: number;
  totalBountiesToYemeni: number;
}

export interface InstitutionPerformance {
  institutionId: string;
  period: string;
  reportsReceived: number;
  reportsTriaged: number;
  reportsAccepted: number;
  averageTimeToTriage: number;
  averageTimeToBounty: number;
  totalBountiesPaid: number;
  averageBountyAmount: number;
  researcherSatisfaction?: number;
  topResearchers: Array<{
    userId: string;
    username: string;
    reports: number;
    bounties: number;
  }>;
}

export interface ResearcherPerformance {
  userId: string;
  period: string;
  reportsSubmitted: number;
  reportsAccepted: number;
  acceptanceRate: number;
  totalBountiesEarned: number;
  averageBountyPerReport: number;
  averageSeverity: string;
  topInstitutions: Array<{
    institutionId: string;
    name: string;
    reports: number;
    bounties: number;
  }>;
}

export interface ModerationItem {
  id: string;
  entityType: string;
  entityId: string;
  entitySummary: string;
  reportedBy: {
    id: string;
    username: string;
  };
  reportedAt: string;
  reason: string;
  description?: string;
  status: 'PENDING' | 'IN_REVIEW' | 'RESOLVED' | 'DISMISSED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  flags: string[];
  attachments?: string[];
}

export interface ContentPolicy {
  version: string;
  lastUpdated: string;
  sections: Array<{
    title: string;
    titleArabic?: string;
    content: string;
    contentArabic?: string;
  }>;
}

// ============================================================================
// AUTHORIZATION SERVICE INTERFACE
// ============================================================================

export interface AuthorizationScope {
  institutionId?: string;
  programId?: string;
}

export interface RoleAssignmentOptions {
  scopeType?: 'GLOBAL' | 'INSTITUTION' | 'PROGRAM';
  scopeId?: string;
  expiresAt?: Date;
  reason?: string;
}

export interface PermissionGrantOptions {
  scopeType?: 'GLOBAL' | 'INSTITUTION' | 'PROGRAM';
  scopeId?: string;
  expiresAt?: Date;
  isDeny?: boolean;
  reason?: string;
}

export interface UserRoleAssignment {
  roleId: string;
  roleCode: string;
  roleName: string;
  scopeType: string;
  scopeId?: string;
  assignedAt: Date;
  expiresAt?: Date | null;
  assignedBy: string;
}

export interface PermissionInterface {
  id: string;
  code: string;
  name: string;
  nameArabic?: string;
  description?: string;
  descriptionArabic?: string;
  category: string;
  riskLevel: PermissionRiskLevel;
  requiresYemeniApproval: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface RoleInterface {
  id: string;
  code: string;
  name: string;
  nameArabic?: string;
  description?: string;
  descriptionArabic?: string;
  allowedScopeTypes: Array<'GLOBAL' | 'INSTITUTION' | 'PROGRAM'>;
  isSystemRole: boolean;
  isDefaultRole: boolean;
  precedenceLevel: number;
  requiresYemeniVerification: boolean;
  verificationLevelRequired:
    | 'NONE'
    | 'BASIC'
    | 'ACADEMIC'
    | 'FULL'
    | 'GOVERNMENT';
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PermissionFilters {
  category?: string;
  riskLevel?: string;
  search?: string;
  isActive?: boolean;
}

export interface RoleFilters {
  isSystemRole?: boolean;
  isDefaultRole?: boolean;
  isActive?: boolean;
  search?: string;
  allowedScopeType?: 'GLOBAL' | 'INSTITUTION' | 'PROGRAM';
}

export interface CreateRoleRequest {
  code: string;
  name: string;
  nameArabic?: string;
  description?: string;
  descriptionArabic?: string;
  allowedScopeTypes?: Array<'GLOBAL' | 'INSTITUTION' | 'PROGRAM'>;
  isSystemRole?: boolean;
  isDefaultRole?: boolean;
  precedenceLevel?: number;
  requiresYemeniVerification?: boolean;
  verificationLevelRequired?:
    | 'NONE'
    | 'BASIC'
    | 'ACADEMIC'
    | 'FULL'
    | 'GOVERNMENT';
}

export interface UpdateRoleRequest {
  name?: string;
  nameArabic?: string;
  description?: string;
  descriptionArabic?: string;
  allowedScopeTypes?: Array<'GLOBAL' | 'INSTITUTION' | 'PROGRAM'>;
  isDefaultRole?: boolean;
  precedenceLevel?: number;
  requiresYemeniVerification?: boolean;
  verificationLevelRequired?:
    | 'NONE'
    | 'BASIC'
    | 'ACADEMIC'
    | 'FULL'
    | 'GOVERNMENT';
  isActive?: boolean;
}

export interface RoleInheritance {
  inheritsFromRoleId?: string;
  inheritedPermissions: string[];
}

export interface LeaderboardParams {
  period?: 'all' | 'month' | 'week' | 'year';
  limit?: number;
  offset?: number;
  category?: 'bounties' | 'reports' | 'acceptance_rate' | 'reputation';
}

export interface IAuthorizationService {
  checkPermission(
    userId: string,
    permission: string,
    scope?: AuthorizationScope,
  ): Promise<boolean>;
  hasAnyPermission(
    userId: string,
    permissions: string[],
    scope?: AuthorizationScope,
  ): Promise<boolean>;
  hasAllPermissions(
    userId: string,
    permissions: string[],
    scope?: AuthorizationScope,
  ): Promise<boolean>;
  getUserPermissions(
    userId: string,
    scope?: AuthorizationScope,
  ): Promise<string[]>;
  assignRoleToUser(
    userId: string,
    roleId: string,
    assignorId: string,
    options?: RoleAssignmentOptions,
  ): Promise<void>;
  removeRoleFromUser(
    userId: string,
    roleId: string,
    revokerId: string,
    scope?: AuthorizationScope,
  ): Promise<void>;
  getUserRoles(
    userId: string,
    scope?: AuthorizationScope,
  ): Promise<UserRoleAssignment[]>;
  hasRole(
    userId: string,
    roleCode: string,
    scope?: AuthorizationScope,
  ): Promise<boolean>;
  getUsersWithRole(
    roleId: string,
    scope?: AuthorizationScope,
  ): Promise<string[]>;
  grantUserPermission(
    userId: string,
    permissionId: string,
    grantorId: string,
    options?: PermissionGrantOptions,
  ): Promise<void>;
  revokeUserPermission(
    userId: string,
    permissionId: string,
    revokerId: string,
    scope?: AuthorizationScope,
  ): Promise<void>;
  assignPermissionToRole(
    roleId: string,
    permissionId: string,
    grantorId: string,
    options?: PermissionGrantOptions,
  ): Promise<void>;
  removePermissionFromRole(
    roleId: string,
    permissionId: string,
    revokerId: string,
    scope?: AuthorizationScope,
  ): Promise<void>;
  getRolePermissions(
    roleId: string,
    scope?: AuthorizationScope,
  ): Promise<PermissionInterface[]>;
  checkResourcePermission(
    userId: string,
    resourceOwnerId: string,
    permissionAny: string,
    permissionOwn: string,
    scope?: AuthorizationScope,
  ): Promise<boolean>;
  listPermissions(filters?: PermissionFilters): Promise<PermissionInterface[]>;
  listRoles(filters?: RoleFilters): Promise<RoleInterface[]>;
  createRole(
    data: CreateRoleRequest,
    creatorId: string,
  ): Promise<RoleInterface>;
  updateRole(
    roleId: string,
    data: UpdateRoleRequest,
    updaterId: string,
  ): Promise<RoleInterface>;
  deleteRole(roleId: string, deleterId: string): Promise<void>;
  setRoleInheritance(
    roleId: string,
    inheritsFromRoleId: string | null,
    updaterId: string,
  ): Promise<void>;
  getRoleInheritance(roleId: string): Promise<RoleInheritance>;
  assignProgramRole(
    userId: string,
    roleId: string,
    programId: string,
    assignorId: string,
    options?: Omit<RoleAssignmentOptions, 'scopeType' | 'scopeId'>,
  ): Promise<void>;
  removeProgramRole(
    userId: string,
    roleId: string,
    programId: string,
    revokerId: string,
  ): Promise<void>;
  getUsersWithProgramRole(roleId: string, programId: string): Promise<string[]>;
  getUserProgramRoles(
    userId: string,
    programId: string,
  ): Promise<UserRoleAssignment[]>;
  checkProgramPermission(
    userId: string,
    permission: string,
    programId: string,
  ): Promise<boolean>;
  getUserProgramPermissions(
    userId: string,
    programId: string,
  ): Promise<string[]>;
  isProgramRole(roleId: string): Promise<boolean>;
  getProgramRoles(): Promise<RoleInterface[]>;
  canManageProgram(userId: string, programId: string): Promise<boolean>;
  canReviewProgramReports(userId: string, programId: string): Promise<boolean>;
  canTriageProgramReports(userId: string, programId: string): Promise<boolean>;
  canViewProgramReports(userId: string, programId: string): Promise<boolean>;
  canManageProgramAccess(userId: string, programId: string): Promise<boolean>;
}

// ============================================================================
// AUTHENTICATION SERVICE INTERFACE
// ============================================================================

export interface IAuthService {
  register(
    data: RegisterRequest,
    ip?: string,
    userAgent?: string,
  ): Promise<ApiResponse<AuthResponse>>;
  login(data: LoginRequest): Promise<ApiResponse<AuthResponse>>;
  refreshToken(
    data: RefreshTokenRequest,
  ): Promise<ApiResponse<{ token: string; refreshToken: string }>>;
  logout(): Promise<ApiResponse<void>>;
  changePassword(data: ChangePasswordRequest): Promise<ApiResponse<void>>;
  forgotPassword(data: ForgotPasswordRequest): Promise<ApiResponse<void>>;
  resetPassword(data: ResetPasswordRequest): Promise<ApiResponse<void>>;
  verifyEmail(data: VerifyEmailRequest): Promise<ApiResponse<void>>;
  resendVerification(
    data: ResendVerificationRequest,
  ): Promise<ApiResponse<void>>;
  setupMfa(data: SetupMfaRequest): Promise<ApiResponse<MfaSetupResponse>>;
  verifyMfa(data: VerifyMfaRequest): Promise<ApiResponse<void>>;
  disableMfa(data: DisableMfaRequest): Promise<ApiResponse<void>>;
  generateBackupCodes(
    data: GenerateBackupCodesRequest,
  ): Promise<ApiResponse<{ codes: string[] }>>;
  getActiveSessions(): Promise<ApiResponse<ActiveSession[]>>;
  terminateSession(sessionId: string): Promise<ApiResponse<void>>;
  terminateOtherSessions(): Promise<ApiResponse<void>>;
}

// ============================================================================
// USER SERVICE INTERFACE
// ============================================================================

export interface IUserService {
  getCurrentUser(): Promise<ApiResponse<UserDetail>>;
  updateProfile(data: UpdateProfileRequest): Promise<ApiResponse<UserProfile>>;
  uploadAvatar(file: File): Promise<ApiResponse<{ avatarUrl: string }>>;
  deleteAvatar(): Promise<ApiResponse<void>>;
  getUserProfile(userId: string): Promise<ApiResponse<UserProfile>>;
  listUsers(
    params: ListUsersParams,
  ): Promise<ApiResponse<{ users: UserProfile[]; total: number }>>;
  getNotifications(
    params: PaginationParams & { unreadOnly?: boolean },
  ): Promise<
    ApiResponse<{
      notifications: Notification[];
      total: number;
      unreadCount: number;
    }>
  >;
  markNotificationRead(notificationId: string): Promise<ApiResponse<void>>;
  markAllNotificationsRead(): Promise<ApiResponse<void>>;
  getNotificationSettings(): Promise<ApiResponse<NotificationSettings>>;
  updateNotificationSettings(
    settings: UpdateNotificationSettingsRequest,
  ): Promise<ApiResponse<NotificationSettings>>;
  getPaymentMethods(): Promise<ApiResponse<PaymentMethod[]>>;
  addPaymentMethod(
    data: AddPaymentMethodRequest,
  ): Promise<ApiResponse<PaymentMethod>>;
  setDefaultPaymentMethod(methodId: string): Promise<ApiResponse<void>>;
  deletePaymentMethod(methodId: string): Promise<ApiResponse<void>>;
  getUserStats(): Promise<ApiResponse<UserStats>>;
  getActivityLog(
    params: PaginationParams & { types?: string[] },
  ): Promise<ApiResponse<ActivityItem[]>>;
  requestPhoneVerification(
    data: RequestPhoneVerificationRequest,
  ): Promise<ApiResponse<void>>;
  confirmPhoneVerification(
    data: ConfirmPhoneVerificationRequest,
  ): Promise<ApiResponse<void>>;
  getYemeniComplianceStatus(): Promise<ApiResponse<YemeniComplianceStatus>>;
}

// ============================================================================
// INSTITUTION SERVICE INTERFACE
// ============================================================================

export interface IInstitutionService {
  createInstitution(
    data: CreateInstitutionRequest,
  ): Promise<ApiResponse<InstitutionDetail>>;
  listInstitutions(
    params: ListInstitutionsParams,
  ): Promise<
    ApiResponse<{ institutions: InstitutionProfile[]; total: number }>
  >;
  getInstitution(id: string): Promise<ApiResponse<InstitutionProfile>>;
  getInstitutionDetail(id: string): Promise<ApiResponse<InstitutionDetail>>;
  updateInstitution(
    id: string,
    data: UpdateInstitutionRequest,
  ): Promise<ApiResponse<InstitutionDetail>>;
  uploadLogo(id: string, file: File): Promise<ApiResponse<{ logoUrl: string }>>;
  deleteLogo(id: string): Promise<ApiResponse<void>>;
  getMembers(
    id: string,
    params: PaginationParams,
  ): Promise<ApiResponse<{ members: InstitutionMember[]; total: number }>>;
  addMember(
    id: string,
    data: AddMemberRequest,
  ): Promise<ApiResponse<InstitutionMember>>;
  updateMember(
    id: string,
    userId: string,
    data: UpdateMemberRequest,
  ): Promise<ApiResponse<InstitutionMember>>;
  removeMember(id: string, userId: string): Promise<ApiResponse<void>>;
  getPrograms(
    id: string,
    params: ListProgramsParams,
  ): Promise<ApiResponse<{ programs: BountyProgramSummary[]; total: number }>>;
  requestVerification(
    id: string,
    data: VerificationRequest,
  ): Promise<ApiResponse<void>>;
  getComplianceStatus(id: string): Promise<ApiResponse<InstitutionCompliance>>;
  getStats(
    id: string,
    period?: 'week' | 'month' | 'year',
  ): Promise<ApiResponse<InstitutionStats>>;
  getReports(
    id: string,
    params: ListReportsParams,
  ): Promise<ApiResponse<{ reports: ReportSummary[]; total: number }>>;
}

// ============================================================================
// PROGRAM SERVICE INTERFACE
// ============================================================================

export interface IProgramService {
  createProgram(
    data: CreateProgramRequest,
  ): Promise<ApiResponse<BountyProgramDetail>>;
  listPrograms(
    params: ListProgramsParams,
  ): Promise<ApiResponse<{ programs: BountyProgramSummary[]; total: number }>>;
  getProgram(id: string): Promise<ApiResponse<BountyProgramDetail>>;
  updateProgram(
    id: string,
    data: UpdateProgramRequest,
  ): Promise<ApiResponse<BountyProgramDetail>>;
  deleteProgram(id: string): Promise<ApiResponse<void>>;
  publishProgram(id: string): Promise<ApiResponse<BountyProgramDetail>>;
  pauseProgram(id: string): Promise<ApiResponse<BountyProgramDetail>>;
  closeProgram(id: string): Promise<ApiResponse<BountyProgramDetail>>;
  getProgramReports(
    id: string,
    params: ListReportsParams,
  ): Promise<ApiResponse<{ reports: ReportSummary[]; total: number }>>;
  getProgramStats(id: string): Promise<ApiResponse<ProgramStats>>;
  getAccessList(id: string): Promise<ApiResponse<ProgramAccess[]>>;
  grantAccess(id: string, data: GrantAccessRequest): Promise<ApiResponse<void>>;
  revokeAccess(id: string, userId: string): Promise<ApiResponse<void>>;
  checkEligibility(
    id: string,
  ): Promise<ApiResponse<{ eligible: boolean; reasons?: string[] }>>;
}

// ============================================================================
// REPORT SERVICE INTERFACE
// ============================================================================

export interface IReportService {
  submitReport(data: SubmitReportRequest): Promise<ApiResponse<ReportDetail>>;
  listReports(
    params: ListReportsParams,
  ): Promise<ApiResponse<{ reports: ReportSummary[]; total: number }>>;
  getReport(id: string): Promise<ApiResponse<ReportDetail>>;
  updateReport(
    id: string,
    data: UpdateReportRequest,
  ): Promise<ApiResponse<ReportDetail>>;
  triageReport(
    id: string,
    data: TriageReportRequest,
  ): Promise<ApiResponse<ReportDetail>>;
  acceptReport(
    id: string,
    data: AcceptReportRequest,
  ): Promise<ApiResponse<{ report: ReportDetail; bounty: BountyDetail }>>;
  rejectReport(
    id: string,
    data: RejectReportRequest,
  ): Promise<ApiResponse<ReportDetail>>;
  markDuplicate(
    id: string,
    data: MarkDuplicateRequest,
  ): Promise<ApiResponse<ReportDetail>>;
  resolveReport(
    id: string,
    data: ResolveReportRequest,
  ): Promise<ApiResponse<ReportDetail>>;
  closeReport(
    id: string,
    data: CloseReportRequest,
  ): Promise<ApiResponse<ReportDetail>>;
  addComment(
    id: string,
    data: AddCommentRequest,
  ): Promise<ApiResponse<ReportComment>>;
  editComment(
    reportId: string,
    commentId: string,
    data: EditCommentRequest,
  ): Promise<ApiResponse<ReportComment>>;
  deleteComment(
    reportId: string,
    commentId: string,
  ): Promise<ApiResponse<void>>;
  uploadAttachment(
    id: string,
    file: File,
    description?: string,
  ): Promise<ApiResponse<ReportAttachment>>;
  deleteAttachment(
    reportId: string,
    attachmentId: string,
  ): Promise<ApiResponse<void>>;
  assignReport(
    id: string,
    data: AssignReportRequest,
  ): Promise<ApiResponse<ReportDetail>>;
  getReportActivity(id: string): Promise<ApiResponse<ReportActivityItem[]>>;
  flagYemeniData(
    id: string,
    data: FlagYemeniDataRequest,
  ): Promise<ApiResponse<ReportDetail>>;
  approveYemeniCompliance(
    id: string,
    data: ApproveYemeniComplianceRequest,
  ): Promise<ApiResponse<ReportDetail>>;
}

// ============================================================================
// BOUNTY SERVICE INTERFACE
// ============================================================================

export interface IBountyService {
  listBounties(
    params: ListBountiesParams,
  ): Promise<ApiResponse<{ bounties: BountySummary[]; total: number }>>;
  getBounty(id: string): Promise<ApiResponse<BountyDetail>>;
  approveBounty(
    id: string,
    data: ApproveBountyRequest,
  ): Promise<ApiResponse<BountyDetail>>;
  rejectBounty(
    id: string,
    data: RejectBountyRequest,
  ): Promise<ApiResponse<BountyDetail>>;
  initiatePayment(
    id: string,
    data: InitiatePaymentRequest,
  ): Promise<ApiResponse<PaymentTransaction>>;
  getPaymentHistory(id: string): Promise<ApiResponse<PaymentTransaction[]>>;
  confirmPayment(
    bountyId: string,
    paymentId: string,
    data: ConfirmPaymentRequest,
  ): Promise<ApiResponse<BountyDetail>>;
  failPayment(
    bountyId: string,
    paymentId: string,
    data: { reason: string },
  ): Promise<ApiResponse<PaymentTransaction>>;
  getGlobalBountyStats(params?: {
    from?: string;
    to?: string;
  }): Promise<ApiResponse<GlobalBountyStats>>;
  getYemeniCompliance(
    bountyId: string,
  ): Promise<ApiResponse<YemeniBountyCompliance>>;
  approveYemeniCompliance(
    bountyId: string,
    data: { notes?: string },
  ): Promise<ApiResponse<BountyDetail>>;
}

// ============================================================================
// YEMENI COMPLIANCE SERVICE INTERFACE
// ============================================================================

export interface IYemeniComplianceService {
  listPendingResearchers(
    params: PaginationParams,
  ): Promise<ApiResponse<{ items: UserProfile[]; total: number }>>;
  getResearcherCompliance(
    userId: string,
  ): Promise<ApiResponse<YemeniComplianceDetail>>;
  verifyAcademic(
    userId: string,
    data: VerifyAcademicRequest,
  ): Promise<ApiResponse<void>>;
  verifyBanking(
    userId: string,
    data: VerifyBankingRequest,
  ): Promise<ApiResponse<void>>;
  verifyNationalId(
    userId: string,
    data: VerifyNationalIdRequest,
  ): Promise<ApiResponse<void>>;
  approveResearcher(
    userId: string,
    data: ApproveResearcherRequest,
  ): Promise<ApiResponse<void>>;
  listPendingBounties(
    params: PaginationParams,
  ): Promise<ApiResponse<{ items: BountySummary[]; total: number }>>;
  approveBountyCompliance(
    bountyId: string,
    data: ApproveBountyComplianceRequest,
  ): Promise<ApiResponse<void>>;
  rejectBountyCompliance(
    bountyId: string,
    data: RejectBountyComplianceRequest,
  ): Promise<ApiResponse<void>>;
  listFlaggedReports(
    params: PaginationParams,
  ): Promise<ApiResponse<{ items: ReportSummary[]; total: number }>>;
  reviewReport(
    reportId: string,
    data: ReviewReportRequest,
  ): Promise<ApiResponse<void>>;
  generateRegulatoryReport(
    data: GenerateRegulatoryReportRequest,
  ): Promise<ApiResponse<{ reportId: string; downloadUrl: string }>>;
  listRegulatoryReports(
    params: PaginationParams & { type?: string; year?: number },
  ): Promise<ApiResponse<{ items: RegulatoryReportSummary[]; total: number }>>;
  downloadRegulatoryReport(id: string): Promise<ApiResponse<{ url: string }>>;
  getHolidays(year?: number): Promise<ApiResponse<YemeniHoliday[]>>;
  addHoliday(data: AddHolidayRequest): Promise<ApiResponse<YemeniHoliday>>;
  getBanks(): Promise<ApiResponse<YemeniBank[]>>;
  getUniversities(params?: {
    governorate?: string;
    type?: string;
  }): Promise<ApiResponse<YemeniUniversity[]>>;
}

// ============================================================================
// ADMIN SERVICE INTERFACE
// ============================================================================

export interface IAdminService {
  listAllUsers(
    params: ListUsersParams & { includeDeleted?: boolean },
  ): Promise<ApiResponse<{ users: UserDetail[]; total: number }>>;
  getUser(id: string): Promise<ApiResponse<UserDetail>>;
  updateUser(
    id: string,
    data: AdminUpdateUserRequest,
  ): Promise<ApiResponse<UserDetail>>;
  suspendUser(id: string, data: SuspendUserRequest): Promise<ApiResponse<void>>;
  reactivateUser(
    id: string,
    data: ReactivateUserRequest,
  ): Promise<ApiResponse<void>>;
  deleteUser(id: string, data: DeleteUserRequest): Promise<ApiResponse<void>>;
  listAllInstitutions(
    params: ListInstitutionsParams & { includePending?: boolean },
  ): Promise<ApiResponse<{ institutions: InstitutionDetail[]; total: number }>>;
  verifyInstitution(
    id: string,
    data: VerifyInstitutionRequest,
  ): Promise<ApiResponse<InstitutionDetail>>;
  listAllReports(
    params: ListReportsParams,
  ): Promise<ApiResponse<{ reports: ReportDetail[]; total: number }>>;
  getSystemStats(
    period?: 'day' | 'week' | 'month' | 'year',
  ): Promise<ApiResponse<SystemStats>>;
  getAuditLogs(
    params: ListAuditLogsParams,
  ): Promise<ApiResponse<{ logs: AuditLogEntry[]; total: number }>>;
  getAuditLogs(
    params: PaginationParams & {
      userId?: string;
      action?: string;
      fromDate?: string;
      toDate?: string;
    },
  ): Promise<ApiResponse<{ logs: AuditLogEntry[]; total: number }>>;
  updateConfig(data: UpdateConfigRequest): Promise<ApiResponse<void>>;
  getConfig(): Promise<ApiResponse<SystemConfig>>;
}

// ============================================================================
// MESSAGING SERVICE INTERFACE
// ============================================================================

export interface IMessagingService {
  sendMessage(data: SendMessageRequest): Promise<ApiResponse<Message>>;
  listConversations(
    params: PaginationParams,
  ): Promise<ApiResponse<{ conversations: Conversation[]; total: number }>>;
  getConversation(
    otherUserId: string,
    params: PaginationParams,
  ): Promise<
    ApiResponse<{ messages: Message[]; otherUser: UserProfile; total: number }>
  >;
  markAsRead(messageId: string): Promise<ApiResponse<void>>;
  markConversationAsRead(otherUserId: string): Promise<ApiResponse<void>>;
  deleteMessage(messageId: string): Promise<ApiResponse<void>>;
  getUnreadCount(): Promise<
    ApiResponse<{ total: number; byUser: Record<string, number> }>
  >;
}

// ============================================================================
// DISPUTE SERVICE INTERFACE
// ============================================================================

export interface IDisputeService {
  createDispute(data: CreateDisputeRequest): Promise<ApiResponse<Dispute>>;
  listDisputes(
    params: ListDisputesParams,
  ): Promise<ApiResponse<{ disputes: Dispute[]; total: number }>>;
  getDispute(id: string): Promise<ApiResponse<DisputeDetail>>;
  respondToDispute(
    id: string,
    data: RespondToDisputeRequest,
  ): Promise<ApiResponse<Dispute>>;
  escalateDispute(
    id: string,
    data: EscalateDisputeRequest,
  ): Promise<ApiResponse<Dispute>>;
  resolveDispute(
    id: string,
    data: ResolveDisputeRequest,
  ): Promise<ApiResponse<Dispute>>;
  getDisputeTimeline(id: string): Promise<ApiResponse<DisputeEvent[]>>;
  uploadEvidence(
    id: string,
    file: File,
    description?: string,
  ): Promise<ApiResponse<DisputeEvidence>>;
}

// ============================================================================
// COLLABORATION SERVICE INTERFACE
// ============================================================================

export interface ICollaborationService {
  inviteCollaborator(
    reportId: string,
    data: InviteCollaboratorRequest,
  ): Promise<ApiResponse<void>>;
  acceptInvitation(
    reportId: string,
    invitationId: string,
  ): Promise<ApiResponse<void>>;
  declineInvitation(
    reportId: string,
    invitationId: string,
  ): Promise<ApiResponse<void>>;
  listCollaborators(reportId: string): Promise<ApiResponse<Collaborator[]>>;
  updateCollaboratorRole(
    reportId: string,
    userId: string,
    data: UpdateCollaboratorRoleRequest,
  ): Promise<ApiResponse<void>>;
  removeCollaborator(
    reportId: string,
    userId: string,
  ): Promise<ApiResponse<void>>;
  listCollaborations(
    userId: string,
    params: PaginationParams,
  ): Promise<ApiResponse<{ reports: ReportSummary[]; total: number }>>;
  leaveReport(reportId: string): Promise<ApiResponse<void>>;
}

// ============================================================================
// GAMIFICATION SERVICE INTERFACE
// ============================================================================

export interface IGamificationService {
  getLeaderboard(
    params: LeaderboardParams,
  ): Promise<ApiResponse<LeaderboardEntry[]>>;
  getYemeniLeaderboard(
    params: LeaderboardParams,
  ): Promise<ApiResponse<LeaderboardEntry[]>>;
  getInstitutionLeaderboard(
    params: LeaderboardParams,
  ): Promise<ApiResponse<InstitutionLeaderboardEntry[]>>;
  getMyBadges(): Promise<ApiResponse<UserBadge[]>>;
  getUserBadges(userId: string): Promise<ApiResponse<UserBadge[]>>;
  listBadges(): Promise<ApiResponse<BadgeDefinition[]>>;
  getAchievementProgress(): Promise<ApiResponse<AchievementProgress[]>>;
  getLevelInfo(): Promise<ApiResponse<LevelInfo>>;
  getReputationHistory(
    period?: 'week' | 'month' | 'year',
  ): Promise<ApiResponse<ReputationHistoryPoint[]>>;
  getStreaks(): Promise<ApiResponse<StreakInfo>>;
}

// ============================================================================
// INTEGRATION SERVICE INTERFACE
// ============================================================================

export interface IIntegrationService {
  createWebhook(data: CreateWebhookRequest): Promise<ApiResponse<Webhook>>;
  listWebhooks(
    params: PaginationParams,
  ): Promise<ApiResponse<{ webhooks: Webhook[]; total: number }>>;
  getWebhook(id: string): Promise<ApiResponse<WebhookDetail>>;
  updateWebhook(
    id: string,
    data: UpdateWebhookRequest,
  ): Promise<ApiResponse<Webhook>>;
  deleteWebhook(id: string): Promise<ApiResponse<void>>;
  testWebhook(
    id: string,
  ): Promise<ApiResponse<{ success: boolean; response?: any }>>;
  listWebhookDeliveries(
    id: string,
    params: PaginationParams,
  ): Promise<ApiResponse<{ deliveries: WebhookDelivery[]; total: number }>>;
  createApiKey(data: CreateApiKeyRequest): Promise<ApiResponse<ApiKey>>;
  listApiKeys(): Promise<ApiResponse<ApiKey[]>>;
  revokeApiKey(id: string): Promise<ApiResponse<void>>;
  registerOAuthClient(
    data: RegisterOAuthClientRequest,
  ): Promise<ApiResponse<OAuthClient>>;
  listOAuthClients(): Promise<ApiResponse<OAuthClient[]>>;
  updateOAuthClient(
    id: string,
    data: UpdateOAuthClientRequest,
  ): Promise<ApiResponse<OAuthClient>>;
  deleteOAuthClient(id: string): Promise<ApiResponse<void>>;
  getEventTypes(): Promise<ApiResponse<EventTypeDefinition[]>>;
}

// ============================================================================
// SUPPORT SERVICE INTERFACE
// ============================================================================

export interface ISupportService {
  createTicket(data: CreateTicketRequest): Promise<ApiResponse<Ticket>>;
  listTickets(
    params: PaginationParams & { status?: string[] },
  ): Promise<ApiResponse<{ tickets: Ticket[]; total: number }>>;
  getTicket(id: string): Promise<ApiResponse<TicketDetail>>;
  replyToTicket(
    id: string,
    data: ReplyToTicketRequest,
  ): Promise<ApiResponse<TicketMessage>>;
  updateTicketStatus(
    id: string,
    data: UpdateTicketStatusRequest,
  ): Promise<ApiResponse<Ticket>>;
  assignTicket(
    id: string,
    data: AssignTicketRequest,
  ): Promise<ApiResponse<Ticket>>;
  getFaq(category?: string): Promise<ApiResponse<FaqItem[]>>;
  submitFeedback(data: SubmitFeedbackRequest): Promise<ApiResponse<void>>;
}

// ============================================================================
// EXPORT SERVICE INTERFACE
// ============================================================================

export interface IExportService {
  requestReportsExport(
    data: ExportReportsRequest,
  ): Promise<ApiResponse<ExportJob>>;
  requestBountiesExport(
    data: ExportBountiesRequest,
  ): Promise<ApiResponse<ExportJob>>;
  requestInstitutionExport(
    institutionId: string,
    data: ExportInstitutionRequest,
  ): Promise<ApiResponse<ExportJob>>;
  listExportJobs(
    params: PaginationParams,
  ): Promise<ApiResponse<{ jobs: ExportJob[]; total: number }>>;
  getExportJob(id: string): Promise<ApiResponse<ExportJobDetail>>;
  deleteExportJob(id: string): Promise<ApiResponse<void>>;
  cancelExportJob(id: string): Promise<ApiResponse<void>>;
}

// ============================================================================
// BULK OPERATION SERVICE INTERFACE
// ============================================================================

export interface IBulkOperationService {
  bulkUpdateReportStatus(
    data: BulkUpdateReportStatusRequest,
  ): Promise<ApiResponse<BulkOperationJob>>;
  bulkAssignReports(
    data: BulkAssignReportsRequest,
  ): Promise<ApiResponse<BulkOperationJob>>;
  bulkApproveBounties(
    data: BulkApproveBountiesRequest,
  ): Promise<ApiResponse<BulkOperationJob>>;
  bulkPayBounties(
    data: BulkPayBountiesRequest,
  ): Promise<ApiResponse<BulkOperationJob>>;
  bulkVerifyYemeniUsers(
    data: BulkVerifyYemeniRequest,
  ): Promise<ApiResponse<BulkOperationJob>>;
  listBulkJobs(
    params: PaginationParams,
  ): Promise<ApiResponse<{ jobs: BulkOperationJob[]; total: number }>>;
  getBulkJob(id: string): Promise<ApiResponse<BulkOperationJobDetail>>;
  cancelBulkJob(id: string): Promise<ApiResponse<void>>;
}

// ============================================================================
// REPORT DRAFT SERVICE INTERFACE
// ============================================================================

export interface IReportDraftService {
  createDraft(data: CreateDraftRequest): Promise<ApiResponse<ReportDraft>>;
  listDrafts(
    params: PaginationParams,
  ): Promise<ApiResponse<{ drafts: ReportDraft[]; total: number }>>;
  getDraft(id: string): Promise<ApiResponse<ReportDraft>>;
  updateDraft(
    id: string,
    data: UpdateDraftRequest,
  ): Promise<ApiResponse<ReportDraft>>;
  deleteDraft(id: string): Promise<ApiResponse<void>>;
  submitDraft(id: string): Promise<ApiResponse<ReportDetail>>;
  duplicateDraft(id: string): Promise<ApiResponse<ReportDraft>>;
}

// ============================================================================
// ANALYTICS SERVICE INTERFACE
// ============================================================================

export interface IAnalyticsService {
  getReportTrends(
    params: AnalyticsTimeParams,
  ): Promise<ApiResponse<TimeSeriesData[]>>;
  getBountyTrends(
    params: AnalyticsTimeParams,
  ): Promise<ApiResponse<TimeSeriesData[]>>;
  getReportsBySeverity(
    params: AnalyticsFilterParams,
  ): Promise<ApiResponse<CategoryCount[]>>;
  getReportsByType(
    params: AnalyticsFilterParams,
  ): Promise<ApiResponse<CategoryCount[]>>;
  getBountiesByInstitution(
    params: AnalyticsFilterParams,
  ): Promise<ApiResponse<InstitutionBountyStats[]>>;
  getActiveUsers(
    params: AnalyticsTimeParams,
  ): Promise<ApiResponse<TimeSeriesData[]>>;
  getYemeniComplianceStats(): Promise<ApiResponse<YemeniComplianceStats>>;
  getInstitutionPerformance(
    institutionId: string,
    period?: string,
  ): Promise<ApiResponse<InstitutionPerformance>>;
  getResearcherPerformance(
    userId: string,
    period?: string,
  ): Promise<ApiResponse<ResearcherPerformance>>;
  runCustomQuery(data: CustomQueryRequest): Promise<ApiResponse<any>>;
}

// ============================================================================
// TRUST & SAFETY SERVICE INTERFACE
// ============================================================================

export interface ITrustSafetyService {
  reportAbuse(data: ReportAbuseRequest): Promise<ApiResponse<void>>;
  getModerationQueue(
    params: PaginationParams & { type?: string[] },
  ): Promise<ApiResponse<{ items: ModerationItem[]; total: number }>>;
  reviewReportedItem(
    id: string,
    data: ReviewModerationRequest,
  ): Promise<ApiResponse<void>>;
  takeModerationAction(
    id: string,
    data: ModerationActionRequest,
  ): Promise<ApiResponse<void>>;
  getBlockedUsers(): Promise<ApiResponse<UserProfile[]>>;
  blockUser(userId: string): Promise<ApiResponse<void>>;
  unblockUser(userId: string): Promise<ApiResponse<void>>;
  getContentPolicy(): Promise<ApiResponse<ContentPolicy>>;
}

// ============================================================================
// UTILITY SERVICE INTERFACE
// ============================================================================

export interface IUtilityService {
  healthCheck(): Promise<ApiResponse<{ status: string; timestamp: string }>>;
  getVersions(): Promise<ApiResponse<{ api: string; schema: string }>>;
  getCountries(): Promise<ApiResponse<Country[]>>;
  getGovernorates(): Promise<ApiResponse<Governorate[]>>;
  getCurrencies(): Promise<ApiResponse<Currency[]>>;
  getCweList(search?: string): Promise<ApiResponse<CweItem[]>>;
  calculateCvss(
    vector: string,
  ): Promise<ApiResponse<{ score: number; severity: string }>>;
}

// ============================================================================
// ADDITIONAL SERVICES - FILE UPLOAD/STORAGE SERVICE
// ============================================================================

export interface IFileUploadService {
  /**
   * POST /api/files/initiate
   * Initiate a file upload (get presigned URL)
   */
  initiateUpload(
    data: InitiateUploadRequest,
    userId: string,
  ): Promise<ApiResponse<InitiateUploadResponse>>;

  /**
   * POST /api/files/complete
   * Complete upload after file is uploaded to storage
   */
  completeUpload(
    data: CompleteUploadRequest,
    userId: string,
  ): Promise<ApiResponse<FileInfo>>;

  /**
   * GET /api/files/:id
   * Get file metadata and temporary download URL
   */
  getFile(fileId: string, userId: string): Promise<ApiResponse<FileInfo>>;

  /**
   * DELETE /api/files/:id
   * Delete a file (soft delete or permanent)
   */
  deleteFile(fileId: string, userId: string): Promise<ApiResponse<void>>;

  /**
   * GET /api/files
   * List files with filters
   */
  listFiles(
    params: ListFilesParams,
    userId: string,
  ): Promise<ApiResponse<{ files: FileInfo[]; total: number }>>;

  /**
   * POST /api/files/:id/scan
   * Trigger virus scan (or get scan status)
   */
  scanFile(
    fileId: string,
  ): Promise<ApiResponse<{ scanStatus: FileScanStatus }>>;

  /**
   * GET /api/files/:id/metadata
   * Get file metadata without generating URL
   */
  getFileMetadata(fileId: string): Promise<ApiResponse<FileInfo>>;
}

// ============================================================================
// ADDITIONAL SERVICES - EMAIL/NOTIFICATION SERVICE
// ============================================================================

export interface INotificationService {
  /**
   * POST /api/notifications/email
   * Send an email
   */
  sendEmail(data: SendEmailRequest): Promise<ApiResponse<NotificationMessage>>;

  /**
   * POST /api/notifications/sms
   * Send an SMS
   */
  sendSms(data: SendSmsRequest): Promise<ApiResponse<NotificationMessage>>;

  /**
   * POST /api/notifications/push
   * Send a push notification
   */
  sendPush(data: SendPushRequest): Promise<ApiResponse<NotificationMessage>>;

  /**
   * POST /api/notifications/in-app
   * Send an in-app notification
   */
  sendInApp(data: SendInAppRequest): Promise<ApiResponse<NotificationMessage>>;

  /**
   * GET /api/notifications
   * List notifications (for admin or user)
   */
  listNotifications(
    params: ListNotificationsParams,
  ): Promise<
    ApiResponse<{ notifications: NotificationMessage[]; total: number }>
  >;

  /**
   * GET /api/notifications/:id
   * Get notification details
   */
  getNotification(id: string): Promise<ApiResponse<NotificationMessage>>;

  /**
   * POST /api/notifications/:id/retry
   * Retry a failed notification
   */
  retryNotification(id: string): Promise<ApiResponse<NotificationMessage>>;

  /**
   * DELETE /api/notifications/:id
   * Delete a notification
   */
  deleteNotification(id: string): Promise<ApiResponse<void>>;

  /**
   * GET /api/notifications/templates
   * List available templates
   */
  listTemplates(): Promise<
    ApiResponse<Array<{ name: string; channels: NotificationChannel[] }>>
  >;
}

// ============================================================================
// ADDITIONAL SERVICES - PAYMENT GATEWAY SERVICE
// ============================================================================

export interface IPaymentGatewayService {
  /**
   * POST /api/payments/create
   * Create a payment intent/transaction
   */
  createPayment(
    data: CreatePaymentRequest,
  ): Promise<ApiResponse<PaymentIntentResponse>>;

  /**
   * POST /api/payments/confirm
   * Confirm payment (for manual confirmation or webhook)
   */
  confirmPayment(
    data: ConfirmPaymentRequest,
  ): Promise<ApiResponse<PaymentTransactionDetail>>;

  /**
   * GET /api/payments/:id
   * Get payment transaction details
   */
  getPayment(
    transactionId: string,
  ): Promise<ApiResponse<PaymentTransactionDetail>>;

  /**
   * POST /api/payments/:id/refund
   * Refund a payment
   */
  refundPayment(
    transactionId: string,
    data: RefundPaymentRequest,
  ): Promise<ApiResponse<PaymentTransactionDetail>>;

  /**
   * GET /api/payments
   * List payment transactions
   */
  listPayments(
    params: ListPaymentsParams,
  ): Promise<
    ApiResponse<{ payments: PaymentTransactionDetail[]; total: number }>
  >;

  /**
   * POST /api/payments/webhook/:provider
   * Handle webhook from payment provider
   */
  handleWebhook(
    provider: PaymentGatewayProvider,
    payload: any,
    headers: any,
  ): Promise<ApiResponse<void>>;

  /**
   * GET /api/payments/methods/:userId
   * Get saved payment methods for a user
   */
  getSavedPaymentMethods(userId: string): Promise<ApiResponse<PaymentMethod[]>>;

  /**
   * DELETE /api/payments/methods/:methodId
   * Delete a saved payment method
   */
  deleteSavedPaymentMethod(methodId: string): Promise<ApiResponse<void>>;
}

// ============================================================================
// ADDITIONAL SERVICES - BACKGROUND JOB SERVICE
// ============================================================================

export interface IBackgroundJobService {
  /**
   * POST /api/jobs/enqueue
   * Enqueue a new background job
   */
  enqueueJob(data: EnqueueJobRequest): Promise<ApiResponse<JobInfo>>;

  /**
   * GET /api/jobs/:id
   * Get job details and status
   */
  getJob(jobId: string): Promise<ApiResponse<JobInfo>>;

  /**
   * GET /api/jobs
   * List jobs with filters
   */
  listJobs(
    params: ListJobsParams,
  ): Promise<ApiResponse<{ jobs: JobInfo[]; total: number }>>;

  /**
   * POST /api/jobs/:id/cancel
   * Cancel a pending or running job
   */
  cancelJob(
    jobId: string,
    data: CancelJobRequest,
  ): Promise<ApiResponse<JobInfo>>;

  /**
   * POST /api/jobs/:id/retry
   * Retry a failed job
   */
  retryJob(jobId: string): Promise<ApiResponse<JobInfo>>;

  /**
   * DELETE /api/jobs/:id
   * Delete a job (only if completed/failed/cancelled)
   */
  deleteJob(jobId: string): Promise<ApiResponse<void>>;

  /**
   * GET /api/jobs/stats
   * Get job statistics (counts by status, average duration, etc.)
   */
  getJobStats(params?: {
    fromDate?: string;
    toDate?: string;
  }): Promise<ApiResponse<Record<string, any>>>;
}

// ============================================================================
// ADDITIONAL SERVICES - SEARCH SERVICE
// ============================================================================

export interface ISearchService {
  /**
   * POST /api/search
   * Perform a full-text search across entities
   */
  search(data: SearchRequest): Promise<ApiResponse<SearchResponse>>;

  /**
   * POST /api/search/suggest
   * Get search suggestions (autocomplete)
   */
  suggest(data: SuggestRequest): Promise<ApiResponse<Suggestion[]>>;

  /**
   * POST /api/search/index/:entityType/:entityId
   * Index or update a specific entity
   */
  indexEntity(
    entityType: SearchEntityType,
    entityId: string,
  ): Promise<ApiResponse<void>>;

  /**
   * DELETE /api/search/index/:entityType/:entityId
   * Remove an entity from the search index
   */
  removeFromIndex(
    entityType: SearchEntityType,
    entityId: string,
  ): Promise<ApiResponse<void>>;

  /**
   * POST /api/search/reindex
   * Trigger a full reindex of all entities (admin only)
   */
  reindexAll(
    entities?: SearchEntityType[],
  ): Promise<ApiResponse<{ jobId: string }>>;
}

// ============================================================================
// ADDITIONAL SERVICES - AUDIT SERVICE
// ============================================================================
export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userId?: string;
  username?: string;
  action: string;
  entityType: string;
  entityId: string;
  oldValues?: any;
  newValues?: any;
  ipAddress?: string;
  userAgent?: string;
}

export interface IAuditService {
  /**
   * Log an audit event (internal use, not exposed via API)
   */
  log(entry: Omit<AuditLogEntry, 'id' | 'timestamp'>): Promise<void>;

  /**
   * GET /api/audit/logs
   * List audit logs with filters (admin only)
   */
  listLogs(
    params: ListAuditLogsParams,
  ): Promise<ApiResponse<{ logs: AuditLogEntry[]; total: number }>>;

  /**
   * GET /api/audit/logs/:id
   * Get a specific audit log entry
   */
  getLog(id: string): Promise<ApiResponse<AuditLogEntry>>;

  /**
   * POST /api/audit/export
   * Export audit logs to file (admin only)
   */
  exportLogs(data: ExportAuditLogsRequest): Promise<ApiResponse<ExportJob>>;

  /**
   * GET /api/audit/stats
   * Get audit statistics (activity summary)
   */
  getStats(params?: {
    fromDate?: string;
    toDate?: string;
    interval?: 'hour' | 'day' | 'week' | 'month';
  }): Promise<ApiResponse<any>>;

  /**
   * GET /api/audit/entity/:entityType/:entityId
   * Get audit history for a specific entity
   */
  getEntityHistory(
    entityType: AuditEntityType,
    entityId: string,
    params: PaginationParams,
  ): Promise<ApiResponse<{ logs: AuditLogEntry[]; total: number }>>;
}

@Injectable()
export class AuthService implements IAuthService {
  register(
    data: RegisterRequest,
    ip?: string,
    userAgent?: string,
  ): Promise<ApiResponse<AuthResponse>> {
    throw new Error('Method not implemented.');
  }
  login(data: LoginRequest): Promise<ApiResponse<AuthResponse>> {
    throw new Error('Method not implemented.');
  }
  refreshToken(
    data: RefreshTokenRequest,
  ): Promise<ApiResponse<{ token: string; refreshToken: string }>> {
    throw new Error('Method not implemented.');
  }
  logout(): Promise<ApiResponse<void>> {
    throw new Error('Method not implemented.');
  }
  changePassword(data: ChangePasswordRequest): Promise<ApiResponse<void>> {
    throw new Error('Method not implemented.');
  }
  forgotPassword(data: ForgotPasswordRequest): Promise<ApiResponse<void>> {
    throw new Error('Method not implemented.');
  }
  resetPassword(data: ResetPasswordRequest): Promise<ApiResponse<void>> {
    throw new Error('Method not implemented.');
  }
  verifyEmail(data: VerifyEmailRequest): Promise<ApiResponse<void>> {
    throw new Error('Method not implemented.');
  }
  resendVerification(
    data: ResendVerificationRequest,
  ): Promise<ApiResponse<void>> {
    throw new Error('Method not implemented.');
  }
  setupMfa(data: SetupMfaRequest): Promise<ApiResponse<MfaSetupResponse>> {
    throw new Error('Method not implemented.');
  }
  verifyMfa(data: VerifyMfaRequest): Promise<ApiResponse<void>> {
    throw new Error('Method not implemented.');
  }
  disableMfa(data: DisableMfaRequest): Promise<ApiResponse<void>> {
    throw new Error('Method not implemented.');
  }
  generateBackupCodes(
    data: GenerateBackupCodesRequest,
  ): Promise<ApiResponse<{ codes: string[] }>> {
    throw new Error('Method not implemented.');
  }
  getActiveSessions(): Promise<ApiResponse<ActiveSession[]>> {
    throw new Error('Method not implemented.');
  }
  terminateSession(sessionId: string): Promise<ApiResponse<void>> {
    throw new Error('Method not implemented.');
  }
  terminateOtherSessions(): Promise<ApiResponse<void>> {
    throw new Error('Method not implemented.');
  }
}

import {
  User,
  SystemRole,
  Permission,
  RolePermission,
  UserRole,
  UserPermission,
  InstitutionMemberEntity,
} from './entities'; // adjust path

import {
  Logger,
  ForbiddenException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  In,
  Repository,
  MoreThan,
  LessThan,
  IsNull,
  Not,
  ILike,
} from 'typeorm';
import * as crypto from 'crypto';

@Injectable()
export class AuthorizationService implements IAuthorizationService {
  private readonly logger = new Logger(AuthorizationService.name);

  checkPermission(
    userId: string,
    permission: string,
    scope?: AuthorizationScope,
  ): Promise<boolean> {
    throw new Error('Method not implemented.');
  }
  hasAnyPermission(
    userId: string,
    permissions: string[],
    scope?: AuthorizationScope,
  ): Promise<boolean> {
    throw new Error('Method not implemented.');
  }
  hasAllPermissions(
    userId: string,
    permissions: string[],
    scope?: AuthorizationScope,
  ): Promise<boolean> {
    throw new Error('Method not implemented.');
  }
  getUserPermissions(
    userId: string,
    scope?: AuthorizationScope,
  ): Promise<string[]> {
    throw new Error('Method not implemented.');
  }
  assignRoleToUser(
    userId: string,
    roleId: string,
    assignorId: string,
    options?: RoleAssignmentOptions,
  ): Promise<void> {
    throw new Error('Method not implemented.');
  }
  removeRoleFromUser(
    userId: string,
    roleId: string,
    revokerId: string,
    scope?: AuthorizationScope,
  ): Promise<void> {
    throw new Error('Method not implemented.');
  }
  getUserRoles(
    userId: string,
    scope?: AuthorizationScope,
  ): Promise<UserRoleAssignment[]> {
    throw new Error('Method not implemented.');
  }
  hasRole(
    userId: string,
    roleCode: string,
    scope?: AuthorizationScope,
  ): Promise<boolean> {
    throw new Error('Method not implemented.');
  }
  getUsersWithRole(
    roleId: string,
    scope?: AuthorizationScope,
  ): Promise<string[]> {
    throw new Error('Method not implemented.');
  }
  grantUserPermission(
    userId: string,
    permissionId: string,
    grantorId: string,
    options?: PermissionGrantOptions,
  ): Promise<void> {
    throw new Error('Method not implemented.');
  }
  revokeUserPermission(
    userId: string,
    permissionId: string,
    revokerId: string,
    scope?: AuthorizationScope,
  ): Promise<void> {
    throw new Error('Method not implemented.');
  }
  assignPermissionToRole(
    roleId: string,
    permissionId: string,
    grantorId: string,
    options?: PermissionGrantOptions,
  ): Promise<void> {
    throw new Error('Method not implemented.');
  }
  removePermissionFromRole(
    roleId: string,
    permissionId: string,
    revokerId: string,
    scope?: AuthorizationScope,
  ): Promise<void> {
    throw new Error('Method not implemented.');
  }
  getRolePermissions(
    roleId: string,
    scope?: AuthorizationScope,
  ): Promise<PermissionInterface[]> {
    throw new Error('Method not implemented.');
  }
  checkResourcePermission(
    userId: string,
    resourceOwnerId: string,
    permissionAny: string,
    permissionOwn: string,
    scope?: AuthorizationScope,
  ): Promise<boolean> {
    throw new Error('Method not implemented.');
  }
  listPermissions(filters?: PermissionFilters): Promise<PermissionInterface[]> {
    throw new Error('Method not implemented.');
  }
  listRoles(filters?: RoleFilters): Promise<RoleInterface[]> {
    throw new Error('Method not implemented.');
  }
  createRole(
    data: CreateRoleRequest,
    creatorId: string,
  ): Promise<RoleInterface> {
    throw new Error('Method not implemented.');
  }
  updateRole(
    roleId: string,
    data: UpdateRoleRequest,
    updaterId: string,
  ): Promise<RoleInterface> {
    throw new Error('Method not implemented.');
  }
  deleteRole(roleId: string, deleterId: string): Promise<void> {
    throw new Error('Method not implemented.');
  }
  setRoleInheritance(
    roleId: string,
    inheritsFromRoleId: string | null,
    updaterId: string,
  ): Promise<void> {
    throw new Error('Method not implemented.');
  }
  getRoleInheritance(roleId: string): Promise<RoleInheritance> {
    throw new Error('Method not implemented.');
  }
  assignProgramRole(
    userId: string,
    roleId: string,
    programId: string,
    assignorId: string,
    options?: Omit<RoleAssignmentOptions, 'scopeType' | 'scopeId'>,
  ): Promise<void> {
    throw new Error('Method not implemented.');
  }
  removeProgramRole(
    userId: string,
    roleId: string,
    programId: string,
    revokerId: string,
  ): Promise<void> {
    throw new Error('Method not implemented.');
  }
  getUsersWithProgramRole(
    roleId: string,
    programId: string,
  ): Promise<string[]> {
    throw new Error('Method not implemented.');
  }
  getUserProgramRoles(
    userId: string,
    programId: string,
  ): Promise<UserRoleAssignment[]> {
    throw new Error('Method not implemented.');
  }
  checkProgramPermission(
    userId: string,
    permission: string,
    programId: string,
  ): Promise<boolean> {
    throw new Error('Method not implemented.');
  }
  getUserProgramPermissions(
    userId: string,
    programId: string,
  ): Promise<string[]> {
    throw new Error('Method not implemented.');
  }
  isProgramRole(roleId: string): Promise<boolean> {
    throw new Error('Method not implemented.');
  }
  getProgramRoles(): Promise<RoleInterface[]> {
    throw new Error('Method not implemented.');
  }
  canManageProgram(userId: string, programId: string): Promise<boolean> {
    throw new Error('Method not implemented.');
  }
  canReviewProgramReports(userId: string, programId: string): Promise<boolean> {
    throw new Error('Method not implemented.');
  }
  canTriageProgramReports(userId: string, programId: string): Promise<boolean> {
    throw new Error('Method not implemented.');
  }
  canViewProgramReports(userId: string, programId: string): Promise<boolean> {
    throw new Error('Method not implemented.');
  }
  canManageProgramAccess(userId: string, programId: string): Promise<boolean> {
    throw new Error('Method not implemented.');
  }
}

import {
  AccountStatus,
  AnomalyRuleType,
  AssetType,
  AuditAction,
  AuditEntityType,
  BackupFrequency,
  BackupStatus,
  BackupType,
  BountyStatus,
  BulkOperationStatus,
  CommentType,
  ComplianceRecordStatus,
  ComplianceRecordType,
  DataRetentionAction,
  DisclosureStatus,
  DisputePriority,
  DisputeStatus,
  ExportFormat,
  FileCategory,
  InstitutionMembershipType,
  InstitutionType,
  InstitutionVerificationStatus,
  JobStatus,
  JobType,
  NotificationChannel,
  NotificationStatus,
  NotificationTemplateKey,
  PaymentGatewayProvider,
  PaymentMethodType,
  PaymentTransactionStatus,
  PermissionRiskLevel,
  ProgramStatus,
  ProgramVisibility,
  RegulatoryReportType,
  ReportSource,
  ReportStatus,
  SearchEntityType,
  SecurityEventCategory,
  SecurityEventSeverity,
  SecurityEventStatus,
  SecurityLevel,
  SensitivityLevel,
  Severity,
  SupportTicketCategory,
  SupportTicketStatus,
  VerificationMethod,
  YemeniVerificationLevel,
} from '../enums';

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
  IsDate,
  IsIP,
  Length,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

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
  @Matches(/^[a-zA-Z][a-zA-Z0-9_.-]{2,49}$/, {
    message:
      'Username must start with a letter and contain only letters, numbers, underscores, dots, or hyphens',
  })
  username: string;

  @IsEmail()
  email: string;

  @IsString()
  // @MinLength(12)
  @MaxLength(100)
  // @Matches(
  //   /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{12,}$/,
  //   {
  //     message:
  //       'Password must contain at least one uppercase, one lowercase, one number, and one special character',
  //   },
  // )
  password: string;

  // @IsString()
  // @MinLength(12)
  // confirmPassword: string;

  // Password confirmation is validated at service/controller level
  // Remove the hacky ValidateIf

  @IsOptional()
  @IsPhoneNumber('YE') // Yemen phone numbers
  phone?: string;

  @IsString()
  @MinLength(2)
  @MaxLength(2)
  @IsOptional()
  countryCode?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  governorate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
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
  @IsOptional()
  @IsIn([true], { message: 'You must accept the terms' })
  acceptedTerms?: boolean;

  @IsBoolean()
  @IsOptional()
  dataLocalizationConsent?: boolean;

  @IsOptional()
  @IsString()
  invitationToken?: string;

  @IsOptional()
  @IsEnum(ReportSource)
  registrationMethod?: ReportSource = ReportSource.WEB;

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  rememberMe?: boolean;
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
  @MinLength(12)
  newPassword: string;

  @IsString()
  @MinLength(12)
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
  @MinLength(12)
  newPassword: string;

  @IsString()
  @MinLength(12)
  confirmPassword: string;
}

export class VerifyEmailRequest {
  @IsString()
  token: string;
}

export class RequestPhoneVerificationRequest {
  @IsPhoneNumber()
  phone: string;
}

export class ResendVerificationRequest {
  @IsEmail()
  email: string;
}

export class SetupMfaRequest {
  @IsIn(['totp', 'sms', 'email', 'webauthn'])
  method: 'totp' | 'sms' | 'email' | 'webauthn';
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
  @ArrayMaxSize(20)
  areasOfExpertise?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(20)
  certifications?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(20)
  toolsUsed?: string[];

  @IsOptional()
  @IsInt()
  @Min(0)
  yearsOfExperience?: number;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  governorate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  city?: string;

  @IsOptional()
  @IsString()
  timezone?: string;

  @IsOptional()
  @IsString()
  @IsIn(['ar_YE', 'en_US', 'ar', 'en'])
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
  @IsEnum(YemeniVerificationLevel)
  yemeniVerificationLevel?: YemeniVerificationLevel;

  @IsOptional()
  @IsString()
  search?: string;
}

// ============================================================================
// PAYMENT METHOD DTOs (with discriminated union)
// ============================================================================

// Base details interface
export interface BasePaymentDetails {
  // common fields if any
}

export interface BankTransferYemenDetails extends BasePaymentDetails {
  bankCode: string;
  accountNumber: string;
  accountHolderName: string;
}

export interface WesternUnionDetails extends BasePaymentDetails {
  fullName: string;
  country: string;
  city: string;
  // Western Union specific fields
}

export interface CryptoDetails extends BasePaymentDetails {
  address: string;
  currency: 'BTC' | 'ETH' | 'USDT'; // etc.
}

export interface YemeniMobileWalletDetails extends BasePaymentDetails {
  walletProvider: string; // e.g., 'MTN', 'YemenMobile'
  phoneNumber: string;
}

export interface BankTransferInternationalDetails extends BasePaymentDetails {
  bankName: string;
  accountNumber: string;
  swiftCode: string;
  accountHolderName: string;
  bankAddress?: string;
}

export type PaymentMethodDetails =
  | ({ type: PaymentMethodType.BANK_TRANSFER_YEMEN } & BankTransferYemenDetails)
  | ({ type: PaymentMethodType.WESTERN_UNION } & WesternUnionDetails)
  | ({ type: PaymentMethodType.CRYPTO } & CryptoDetails)
  | ({
      type: PaymentMethodType.YEMENI_MOBILE_WALLET;
    } & YemeniMobileWalletDetails)
  | ({
      type: PaymentMethodType.BANK_TRANSFER_INTERNATIONAL;
    } & BankTransferInternationalDetails);

export class AddPaymentMethodRequest {
  @IsEnum(PaymentMethodType)
  type: PaymentMethodType;

  @IsString()
  @MaxLength(50)
  label: string;

  @ValidateNested()
  @Type(() => Object) // Need custom validation based on type; will be handled in service
  details: PaymentMethodDetails;

  @IsOptional()
  @IsBoolean()
  setAsDefault?: boolean;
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
  @IsBoolean()
  telegramEnabled?: boolean;

  @IsOptional()
  @IsBoolean()
  webhookEnabled?: boolean;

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

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(50)
  maxDailySms?: number;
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

  @IsEnum(InstitutionType)
  institutionType: InstitutionType;

  @IsString()
  @MinLength(2)
  @MaxLength(2)
  countryCode: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  governorate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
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

  @IsOptional()
  @IsString()
  yemeniRegistrationNumber?: string; // will be hashed

  @IsOptional()
  @IsString()
  yemeniTaxNumber?: string; // will be hashed

  @IsOptional()
  @IsString()
  yemeniMinistryAffiliation?: string;

  @IsBoolean()
  acceptedTerms: boolean;
}

export class ListInstitutionsParams extends PaginationParams {
  @IsOptional()
  @IsArray()
  @IsEnum(InstitutionType, { each: true })
  type?: InstitutionType[];

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(2)
  countryCode?: string;

  @IsOptional()
  @IsString()
  governorate?: string;

  @IsOptional()
  @IsEnum(InstitutionVerificationStatus)
  verificationStatus?: InstitutionVerificationStatus;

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
  securityMaturityLevel?: string; // consider enum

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
  @IsEnum(PaymentMethodType, { each: true })
  acceptedPaymentMethods?: PaymentMethodType[];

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
  @MaxLength(20)
  @Matches(/^\d+$/, { message: 'Bank account must contain only digits' })
  yemeniBankAccount?: string; // plain account number; will be hashed

  @IsOptional()
  @IsString()
  yemeniRegistrationNumber?: string; // will be hashed

  @IsOptional()
  @IsString()
  yemeniTaxNumber?: string; // will be hashed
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

  @IsEnum(InstitutionMembershipType)
  membershipType: InstitutionMembershipType;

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
  @IsEnum(InstitutionMembershipType)
  membershipType?: InstitutionMembershipType;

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

// ============================================================================
// ASSET SCOPE DEFINITIONS (for programs)
// ============================================================================

export class AssetScopeItem {
  @IsString()
  type: string; // e.g., 'domain', 'ip', 'mobile_app', etc.

  @IsString()
  value: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  descriptionArabic?: string;
}

// ============================================================================
// BOUNTY TABLE DEFINITION
// ============================================================================

export class BountyTableEntry {
  @IsEnum(Severity)
  severity: Severity;

  @IsNumber()
  @Min(0)
  minAmount: number;

  @IsNumber()
  @Min(0)
  maxAmount: number;

  @IsOptional()
  @IsString()
  description?: string;
}

export type BountyTable = BountyTableEntry[];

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
  @Matches(/^[a-z0-9-]+$/, {
    message: 'Slug can only contain lowercase letters, numbers, and hyphens',
  })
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
  @ValidateNested({ each: true })
  @Type(() => AssetScopeItem)
  inScopeAssets?: AssetScopeItem[];

  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => AssetScopeItem)
  outOfScopeAssets?: AssetScopeItem[];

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
  @Length(3, 3)
  currency: string;

  @IsNumber()
  @Min(0)
  minBounty: number;

  @IsNumber()
  @Min(0)
  maxBounty: number;

  @IsOptional()
  @ValidateNested()
  @Type(() => Object) // BountyTable defined as array, but we'll use a custom validator
  bountyTable?: BountyTable;

  @IsBoolean()
  acceptYemeniRial: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  rialExchangeRate?: number;

  @IsArray()
  @IsEnum(PaymentMethodType, { each: true })
  acceptedPaymentMethods: PaymentMethodType[];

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

  @IsOptional()
  @IsBoolean()
  yemeniMinistryApproval?: boolean;

  @IsOptional()
  @IsString()
  ministryApprovalReference?: string;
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
  @ValidateNested({ each: true })
  @Type(() => AssetScopeItem)
  inScopeAssets?: AssetScopeItem[];

  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => AssetScopeItem)
  outOfScopeAssets?: AssetScopeItem[];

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
  @ValidateNested()
  @Type(() => Object)
  bountyTable?: BountyTable;

  @IsOptional()
  @IsBoolean()
  acceptYemeniRial?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  rialExchangeRate?: number;

  @IsOptional()
  @IsArray()
  @IsEnum(PaymentMethodType, { each: true })
  acceptedPaymentMethods?: PaymentMethodType[];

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

  @IsOptional()
  @IsBoolean()
  yemeniMinistryApproval?: boolean;

  @IsOptional()
  @IsString()
  ministryApprovalReference?: string;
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

  @IsEnum(AssetType)
  assetType: AssetType;

  @IsOptional()
  @IsUrl()
  assetUrl?: string;

  @IsOptional()
  @IsIP()
  assetIp?: string;

  @IsOptional()
  @IsString()
  @MaxLength(253)
  assetDomain?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(20)
  assetTechnology?: string[];

  @IsString()
  @MinLength(5)
  @MaxLength(500)
  title: string;

  @IsString()
  @MaxLength(100)
  vulnerabilityType: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  cweId?: number;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  cvssVector?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(10)
  cvssScore?: number;

  @IsOptional()
  @IsEnum(Severity)
  cvssSeverity?: Severity;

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
  @MaxLength(50)
  affectedUsersCount?: string;

  @IsString()
  @MinLength(20)
  stepsToReproduce: string;

  @IsOptional()
  @IsString()
  pocDescription?: string;

  @IsOptional()
  @IsArray()
  @IsUrl({}, { each: true })
  @ArrayMaxSize(10)
  screenshotsUrls?: string[];

  @IsOptional()
  @IsUrl()
  videoUrl?: string;

  @IsOptional()
  @IsString()
  suggestedFix?: string;

  @IsOptional()
  @IsArray()
  @IsUrl({}, { each: true })
  references?: string[];

  @IsOptional()
  @IsEnum(Severity)
  customSeverity?: Severity;

  @IsOptional()
  @IsBoolean()
  isAnonymous?: boolean;

  @IsOptional()
  @IsBoolean()
  allowContact?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  attachments?: string[]; // file IDs

  @IsOptional()
  @IsBoolean()
  containsYemeniData?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  yemeniDataTypes?: string[];

  @IsOptional()
  @IsBoolean()
  isSensitive?: boolean;

  @IsOptional()
  @IsEnum(SensitivityLevel)
  sensitivityLevel?: SensitivityLevel;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  classificationReason?: string;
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

  @IsOptional()
  @IsEnum(DisclosureStatus)
  disclosureStatus?: DisclosureStatus;

  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  yemeniApproved?: boolean;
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
  @IsIn([
    ReportStatus.TRIAGED,
    ReportStatus.ACCEPTED,
    ReportStatus.REJECTED,
    ReportStatus.DUPLICATE,
    ReportStatus.INFORMATIVE,
    ReportStatus.IN_PROGRESS,
  ])
  status:
    | ReportStatus.TRIAGED
    | ReportStatus.ACCEPTED
    | ReportStatus.REJECTED
    | ReportStatus.DUPLICATE
    | ReportStatus.INFORMATIVE
    | ReportStatus.IN_PROGRESS;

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
  @Length(3, 3)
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
  @MaxLength(10000)
  content: string;

  @IsOptional()
  @IsEnum(CommentType)
  commentType?: CommentType = CommentType.PUBLIC;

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
  @MaxLength(10000)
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
  @Length(3, 3)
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
  @IsEnum(PaymentMethodType)
  method: PaymentMethodType;

  @IsOptional()
  @IsUUID()
  paymentMethodId?: string; // reference to stored payment method

  @IsOptional()
  @ValidateNested()
  @Type(() => Object) // Will be validated based on method in service
  details?: PaymentMethodDetails;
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
  providerConfirmation?: Record<string, any>;
}

// ============================================================================
// COMPLIANCE DTOs
// ============================================================================

export class VerifyAcademicRequest {
  @IsString() // university ID (code)
  @MaxLength(20)
  universityId: string;

  @IsString()
  @MinLength(3)
  studentId: string; // will be hashed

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

  @IsEnum(VerificationMethod)
  verificationMethod: VerificationMethod;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  documentIds?: string[]; // file IDs

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}

export class VerifyBankingRequest {
  @IsString()
  @MaxLength(10)
  bankCode: string;

  @IsString()
  @MinLength(4)
  @Matches(/^\d+$/, { message: 'Account number must contain only digits' })
  accountNumber: string; // will be hashed

  @IsString()
  @MaxLength(100)
  accountHolderName: string;

  @IsString()
  @MinLength(5)
  @Matches(/^\d+$/, { message: 'National ID must contain only digits' })
  nationalId: string; // will be hashed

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
  @Matches(/^\d+$/, { message: 'National ID must contain only digits' })
  nationalId: string;

  @IsOptional()
  @IsString()
  idImage?: string; // file ID
}

export class ApproveResearcherRequest {
  @IsEnum(YemeniVerificationLevel)
  level: YemeniVerificationLevel;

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
  @IsEnum(RegulatoryReportType)
  type: RegulatoryReportType;

  @ValidateNested()
  @Type(() => RegulatoryReportPeriod)
  period: RegulatoryReportPeriod;

  @IsOptional()
  @IsEnum(ExportFormat)
  format?: ExportFormat = ExportFormat.PDF;

  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  includeInstitutions?: string[];
}

export class AddHolidayRequest {
  @IsString()
  @MaxLength(100)
  name: string;

  @IsString()
  @MaxLength(100)
  nameArabic: string;

  @IsDateString()
  date: string;

  @IsOptional()
  @IsString()
  hijriDate?: string;

  @IsString()
  @IsIn(['RELIGIOUS', 'NATIONAL', 'BANK_HOLIDAY', 'OBSERVANCE'])
  type: string;

  @IsOptional()
  @IsString()
  subtype?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  durationDays?: number = 1;

  @IsOptional()
  @IsBoolean()
  affectsBanking?: boolean = true;

  @IsOptional()
  @IsBoolean()
  isRecurring?: boolean = true;
}

// ============================================================================
// ADMIN DTOs
// ============================================================================

export class AdminUpdateUserRequest {
  @IsOptional()
  @IsEnum(AccountStatus)
  accountStatus?: AccountStatus;

  @IsOptional()
  @IsEnum(SecurityLevel)
  securityLevel?: SecurityLevel;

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
  @IsEnum(InstitutionVerificationStatus)
  status: InstitutionVerificationStatus;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}

export class UpdateConfigRequest {
  @IsString()
  key: string;

  @IsNotEmpty()
  value: any; // validated by service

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
  @IsUrl({
    protocols: ['https'],
    require_protocol: true,
  })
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
  isActive?: boolean = true;

  @IsOptional()
  @IsObject()
  headers?: Record<string, string>;
}

export class UpdateWebhookRequest {
  @IsOptional()
  @IsUrl({
    protocols: ['https'],
    require_protocol: true,
  })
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
  @ValidateNested()
  @Type(() => ListReportsParams)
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
  @ValidateNested()
  @Type(() => ListBountiesParams)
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
  @ValidateNested()
  @Type(() => DateRange)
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

  @IsEnum(ReportStatus)
  status: ReportStatus;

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

  @IsEnum(PaymentMethodType)
  paymentMethod: PaymentMethodType;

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

  @IsEnum(YemeniVerificationLevel)
  verificationLevel: YemeniVerificationLevel;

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
  @IsEnum(ReportStatus, { each: true })
  status?: ReportStatus[];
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

// ============================================================================
// FILE UPLOAD DTOs
// ============================================================================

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

  @IsString()
  mimeType: string;
}

export class InitiateUploadResponse {
  uploadId: string;
  uploadUrl: string; // presigned URL for PUT
  expiresIn: number; // seconds
  fileId: string;
  mimeType: string;
}

export class CompleteUploadRequest {
  @IsUUID()
  fileId: string;

  @IsOptional()
  @IsString()
  etag?: string; // for S3 compatibility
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

// ============================================================================
// NOTIFICATION DTOs
// ============================================================================

export enum WebhookMethod {
  GET = 'GET',
  POST = 'POST',
  PUT = 'PUT',
  PATCH = 'PATCH',
  DELETE = 'DELETE',
}

export class WebhookHeader {
  @IsString()
  key: string;

  @IsString()
  value: string;
}

export class WebhookRetryConfig {
  @IsNumber()
  @Min(0)
  @Max(10)
  maxAttempts: number = 3;

  @IsNumber()
  @Min(100)
  @Max(300000)
  backoffMs: number = 1000;

  @IsIn(['constant', 'exponential'])
  backoffStrategy: 'constant' | 'exponential' = 'exponential';
}

export class SendWebhookRequest {
  @IsUrl({
    protocols: ['http', 'https'],
    require_protocol: true,
    require_tld: process.env.NODE_ENV === 'production', // enforce TLD in production
  })
  url: string;

  @IsIn(['POST', 'PUT', 'PATCH', 'GET', 'DELETE'])
  @IsOptional()
  method: WebhookMethod = WebhookMethod.POST;

  @IsObject()
  @IsOptional()
  payload?: Record<string, any>;

  @ValidateNested({ each: true })
  @Type(() => WebhookHeader)
  @IsOptional()
  headers?: WebhookHeader[];

  @IsString()
  @IsOptional()
  secret?: string; // for HMAC signature

  @IsString()
  @IsOptional()
  idempotencyKey?: string; // to prevent duplicate deliveries

  @ValidateNested()
  @Type(() => WebhookRetryConfig)
  @IsOptional()
  retryConfig?: WebhookRetryConfig;

  @IsNumber()
  @Min(1000)
  @Max(30000)
  @IsOptional()
  timeoutMs?: number = 10000; // default 10 seconds

  // Metadata for tracking
  @IsString()
  @IsOptional()
  eventType?: string; // e.g., 'report.created'

  @IsString()
  @IsOptional()
  sourceId?: string; // e.g., webhook ID or job ID

  @IsObject()
  @IsOptional()
  metadata?: Record<string, any>;
}

export class WebhookResponse {
  success: boolean;
  statusCode?: number;
  responseBody?: string;
  durationMs: number;
  attempt: number;
  error?: string;
}

export class WebhookDeliveryResult {
  webhookId?: string;
  request: SendWebhookRequest;
  responses: WebhookResponse[];
  finalSuccess: boolean;
  completedAt: Date;
}

export class SendEmailRequest {
  @IsString()
  userId: string;

  @IsEmail()
  to: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  subject?: string; // if template not used

  @IsOptional()
  @IsEnum(NotificationTemplateKey)
  template?: NotificationTemplateKey;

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
  @IsString()
  @MaxLength(1600)
  userId: string;

  @IsPhoneNumber('YE')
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
  @IsString()
  @MaxLength(500)
  token: string;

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

export class ListNotificationsParams extends PaginationParams {
  @IsOptional()
  @IsUUID()
  userId?: string;

  @IsOptional()
  @IsArray()
  @IsEnum(NotificationChannel, { each: true })
  channels?: NotificationChannel[];

  @IsOptional()
  @Transform(({ value }) => (Array.isArray(value) ? value : [value]))
  @IsArray()
  @IsEnum(NotificationStatus, {
    each: true,
    message: 'status must be a valid NotificationStatus value',
  })
  status?: NotificationStatus[];

  @IsOptional()
  @IsDateString()
  fromDate?: string;

  @IsOptional()
  @IsDateString()
  toDate?: string;
}

// ============================================================================
// JOB DTOs
// ============================================================================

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

  @IsOptional()
  @IsString()
  error?: string;
}

// ============================================================================
// SEARCH DTOs
// ============================================================================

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

// ============================================================================
// AUDIT LOG DTOs
// ============================================================================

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
  @ValidateNested()
  @Type(() => ListAuditLogsParams)
  filters?: ListAuditLogsParams;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  includeFields?: string[];

  @IsOptional()
  @IsBoolean()
  emailWhenReady?: boolean;
}

// ============================================================================
// PAYMENT DTOs
// ============================================================================

export class CreatePaymentRequest {
  @IsUUID()
  userId: string;

  @IsNumber()
  @Min(0)
  amount: number;

  @IsString()
  @Length(3, 3)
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
// BACKUP & RESTORE DTOs
// ============================================================================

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

// ============================================================================
// SECURITY MONITORING DTOs
// ============================================================================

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

  @IsEnum(AnomalyRuleType)
  ruleType: AnomalyRuleType;

  @IsObject()
  conditions: any; // Could be typed further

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
  @IsEnum(AnomalyRuleType)
  ruleType?: AnomalyRuleType;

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

// ============================================================================
// DATA RETENTION DTOs
// ============================================================================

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

// ============================================================================
// COMPLIANCE RECORD DTOs
// ============================================================================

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

// ============================================================================
// LEADERBOARD DTOs
// ============================================================================

export class LeaderboardParams {
  @IsOptional()
  @IsIn(['all', 'month', 'week', 'year'])
  period?: 'all' | 'month' | 'week' | 'year';

  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  limit?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  offset?: number;

  @IsOptional()
  @IsIn(['bounties', 'reports', 'acceptance_rate', 'reputation'])
  category?: 'bounties' | 'reports' | 'acceptance_rate' | 'reputation';
}

// ============================================================================
// ENCRYPTION KEY MANAGEMENT DTOs
// ============================================================================

export class KeySpecDto {
  @IsOptional()
  @IsString()
  @MaxLength(50)
  algorithm?: string = 'AES-256-GCM';

  @IsOptional()
  @IsInt()
  @Min(128)
  @Max(256)
  keySize?: number = 256;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  origin?: string = 'KMS';

  @IsOptional()
  @IsBoolean()
  yemeniApproved?: boolean = true;
}

export class CreateKeyReferenceRequest {
  @IsString()
  @MaxLength(256)
  kmsKeyId: string; // External KMS key identifier

  @IsString()
  @MaxLength(100)
  keyAlias: string; // Human‑readable alias

  @IsOptional()
  @IsString()
  @MaxLength(500)
  keyDescription?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => KeySpecDto)
  keySpec?: KeySpecDto;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(3650)
  rotationIntervalDays?: number = 90; // Default 90 days

  @IsOptional()
  @IsString()
  @MaxLength(100)
  yemeniCertificateId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  certifiedBy?: string;

  @IsOptional()
  @IsDateString()
  certificationExpiry?: string;
}

export class UpdateKeyReferenceRequest {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  keyAlias?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  keyDescription?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => KeySpecDto)
  keySpec?: KeySpecDto;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(3650)
  rotationIntervalDays?: number;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  yemeniCertificateId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  certifiedBy?: string;

  @IsOptional()
  @IsDateString()
  certificationExpiry?: string;
}

// ============================================================================
// NOTIFICATION TEMPLATE MANAGEMENT DTOs
// ============================================================================
export class BulkMarkReadRequest {
  @IsArray()
  @IsUUID(undefined, { each: true })
  @IsOptional()
  notificationIds: string[];
}

export class UnreadCountResponse {
  unreadCount: number;
}
export class CreateNotificationTemplateRequest {
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  templateKey: string; // Unique identifier for the template

  @IsString()
  @MaxLength(200)
  templateName: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  templateNameArabic?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  descriptionArabic?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  subjectTemplate?: string; // May be optional if not needed for all channels

  @IsOptional()
  @IsString()
  @MaxLength(500)
  subjectTemplateArabic?: string;

  @IsString()
  @MaxLength(5000)
  bodyTemplate: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  bodyTemplateArabic?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10000)
  bodyHtmlTemplate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10000)
  bodyHtmlTemplateArabic?: string;

  @IsArray()
  @IsEnum(NotificationChannel, { each: true })
  channels: NotificationChannel[];

  @IsOptional()
  @IsString()
  @MaxLength(100)
  category?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;
}

export class UpdateNotificationTemplateRequest {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  templateName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  templateNameArabic?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  descriptionArabic?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  subjectTemplate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  subjectTemplateArabic?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  bodyTemplate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  bodyTemplateArabic?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10000)
  bodyHtmlTemplate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10000)
  bodyHtmlTemplateArabic?: string;

  @IsOptional()
  @IsArray()
  @IsEnum(NotificationChannel, { each: true })
  channels?: NotificationChannel[];

  @IsOptional()
  @IsString()
  @MaxLength(100)
  category?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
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

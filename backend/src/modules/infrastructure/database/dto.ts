// ============================================================
// YEMEN BUG BOUNTY PLATFORM - DTOs FOR ALL SERVICES
// Version 3.1 | Security Best Practices | Validation
// ============================================================

import {
  IsString,
  IsEmail,
  IsOptional,
  IsBoolean,
  IsNumber,
  IsUUID,
  IsDate,
  IsArray,
  IsEnum,
  IsObject,
  Min,
  Max,
  MinLength,
  MaxLength,
  Matches,
  ValidateNested,
  IsUrl,
  IsIP,
  IsJSON,
  IsInt,
  IsPositive,
  IsDefined,
  IsNotEmpty,
  ArrayMinSize,
  ArrayMaxSize,
  IsIn,
  IsISO31661Alpha2,
  IsPhoneNumber,
  IsStrongPassword,
  ValidateIf,
  IsBase64,
} from 'class-validator';
import { Type, Transform, Exclude, Expose } from 'class-transformer';

// ----------------------------------------------------------------------
// Helper enums and constants
// ----------------------------------------------------------------------

export enum AccessLevel {
  SYSTEM = 'system',
  ADMIN = 'admin',
  AUDITOR = 'auditor',
  PUBLIC = 'public',
}

export enum KeyState {
  CREATING = 'CREATING',
  ACTIVE = 'ACTIVE',
  ROTATING = 'ROTATING',
  INACTIVE = 'INACTIVE',
  DELETED = 'DELETED',
}

export enum UniversityType {
  PUBLIC = 'PUBLIC',
  PRIVATE = 'PRIVATE',
  COMMUNITY = 'COMMUNITY',
  ISLAMIC = 'ISLAMIC',
}

export enum AccreditationStatus {
  ACCREDITED = 'ACCREDITED',
  PROVISIONAL = 'PROVISIONAL',
  SUSPENDED = 'SUSPENDED',
  REVOKED = 'REVOKED',
}

export enum HolidayType {
  RELIGIOUS = 'RELIGIOUS',
  NATIONAL = 'NATIONAL',
  BANK_HOLIDAY = 'BANK_HOLIDAY',
  OBSERVANCE = 'OBSERVANCE',
}

export enum HolidaySubtype {
  EID_AL_FITR = 'EID_AL_FITR',
  EID_AL_ADHA = 'EID_AL_ADHA',
  ISLAMIC_NEW_YEAR = 'ISLAMIC_NEW_YEAR',
  PROPHETS_BIRTHDAY = 'PROPHETS_BIRTHDAY',
  INDEPENDENCE_DAY = 'INDEPENDENCE_DAY',
  REVOLUTION_DAY = 'REVOLUTION_DAY',
  NATIONAL_DAY = 'NATIONAL_DAY',
  OTHER = 'OTHER',
}

export enum StudentIdType {
  UNIVERSITY_ID = 'UNIVERSITY_ID',
  NATIONAL_ID = 'NATIONAL_ID',
  PASSPORT = 'PASSPORT',
}

export enum VerificationMethod {
  EMAIL_DOMAIN = 'EMAIL_DOMAIN',
  STUDENT_PORTAL = 'STUDENT_PORTAL',
  MANUAL = 'MANUAL',
  MINISTRY_DATABASE = 'MINISTRY_DATABASE',
  UNIVERSITY_SEAL = 'UNIVERSITY_SEAL',
}

export enum VerificationStatus {
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED',
  EXPIRED = 'EXPIRED',
  REVOKED = 'REVOKED',
}

export enum AccountType {
  SAVINGS = 'SAVINGS',
  CHECKING = 'CHECKING',
  CURRENT = 'CURRENT',
  SALARY = 'SALARY',
}

export enum NationalIdType {
  YEMENI_NATIONAL_ID = 'YEMENI_NATIONAL_ID',
  PASSPORT = 'PASSPORT',
  RESIDENCE_PERMIT = 'RESIDENCE_PERMIT',
}

export enum KYCLevel {
  BASIC = 'BASIC',
  ENHANCED = 'ENHANCED',
  FULL = 'FULL',
}

export enum ComplianceStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  SUSPENDED = 'SUSPENDED',
  UNDER_REVIEW = 'UNDER_REVIEW',
}

export enum ReportType {
  MONTHLY_TRANSACTIONS = 'MONTHLY_TRANSACTIONS',
  QUARTERLY_COMPLIANCE = 'QUARTERLY_COMPLIANCE',
  ANNUAL_AUDIT = 'ANNUAL_AUDIT',
  SUSPICIOUS_ACTIVITY = 'SUSPICIOUS_ACTIVITY',
  DATA_BREACH = 'DATA_BREACH',
  PAYMENT_DISCREPANCY = 'PAYMENT_DISCREPANCY',
  UPON_REQUEST = 'UPON_REQUEST',
}

export enum ReportFormat {
  JSON = 'JSON',
  XML = 'XML',
  PDF = 'PDF',
  CSV = 'CSV',
}

export enum SubmissionStatus {
  DRAFT = 'DRAFT',
  READY = 'READY',
  SUBMITTED = 'SUBMITTED',
  ACKNOWLEDGED = 'ACKNOWLEDGED',
  REJECTED = 'REJECTED',
}

export enum SubmissionMethod {
  PORTAL = 'PORTAL',
  EMAIL = 'EMAIL',
  API = 'API',
  IN_PERSON = 'IN_PERSON',
  COURIER = 'COURIER',
}

export enum ArchivalStatus {
  LIVE = 'LIVE',
  ARCHIVED = 'ARCHIVED',
  PURGED = 'PURGED',
}

export enum UserVerificationLevel {
  NONE = 'NONE',
  BASIC = 'BASIC',
  ACADEMIC = 'ACADEMIC',
  FULL = 'FULL',
  GOVERNMENT = 'GOVERNMENT',
}

export enum PreferredLanguage {
  AR_YE = 'ar_YE',
  EN_US = 'en_US',
  AR = 'ar',
  EN = 'en',
}

export enum RegistrationMethod {
  WEB = 'WEB',
  ACADEMIC_PORTAL = 'ACADEMIC_PORTAL',
  GOVERNMENT_PORTAL = 'GOVERNMENT_PORTAL',
  INVITATION = 'INVITATION',
}

export enum AccountStatus {
  PENDING_VERIFICATION = 'PENDING_VERIFICATION',
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED',
  LOCKED = 'LOCKED',
  DEACTIVATED = 'DEACTIVATED',
  UNDER_REVIEW = 'UNDER_REVIEW',
  BANNED = 'BANNED',
}

export enum SecurityLevel {
  STANDARD = 'STANDARD',
  ELEVATED = 'ELEVATED',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export enum MfaType {
  TOTP = 'TOTP',
  SMS = 'SMS',
  EMAIL = 'EMAIL',
  WEBAUTHN = 'WEBAUTHN',
  NONE = 'NONE',
}

export enum RoleCode {
  PLATFORM_ADMIN = 'PLATFORM_ADMIN',
  SECURITY_ANALYST = 'SECURITY_ANALYST',
  COMPLIANCE_OFFICER = 'COMPLIANCE_OFFICER',
  YEMENI_AUDITOR = 'YEMENI_AUDITOR',
  INSTITUTION_OWNER = 'INSTITUTION_OWNER',
  INSTITUTION_ADMIN = 'INSTITUTION_ADMIN',
  INSTITUTION_SECURITY = 'INSTITUTION_SECURITY',
  INSTITUTION_VIEWER = 'INSTITUTION_VIEWER',
  YEMENI_RESEARCHER = 'YEMENI_RESEARCHER',
  ACADEMIC_RESEARCHER = 'ACADEMIC_RESEARCHER',
  YEMENI_COMPLIANCE_MANAGER = 'YEMENI_COMPLIANCE_MANAGER',
  YEMENI_BANKING_OFFICER = 'YEMENI_BANKING_OFFICER',
}

export enum PermissionCategory {
  USER_MANAGEMENT = 'USER_MANAGEMENT',
  REPORT_MANAGEMENT = 'REPORT_MANAGEMENT',
  INSTITUTION_MANAGEMENT = 'INSTITUTION_MANAGEMENT',
  BOUNTY_MANAGEMENT = 'BOUNTY_MANAGEMENT',
  SECURITY_MANAGEMENT = 'SECURITY_MANAGEMENT',
  COMPLIANCE_MANAGEMENT = 'COMPLIANCE_MANAGEMENT',
  SYSTEM_MANAGEMENT = 'SYSTEM_MANAGEMENT',
  YEMENI_COMPLIANCE = 'YEMENI_COMPLIANCE',
}

export enum RiskLevel {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
  INFO = 'INFO',
}

export enum ScopeType {
  GLOBAL = 'GLOBAL',
  INSTITUTION = 'INSTITUTION',
  PROGRAM = 'PROGRAM',
}

export enum DeviceType {
  DESKTOP = 'DESKTOP',
  MOBILE = 'MOBILE',
  TABLET = 'TABLET',
  CLI = 'CLI',
  UNKNOWN = 'UNKNOWN',
}

export enum InstitutionType {
  GOVERNMENT = 'GOVERNMENT',
  MILITARY = 'MILITARY',
  EDUCATION = 'EDUCATION',
  HEALTHCARE = 'HEALTHCARE',
  FINANCIAL = 'FINANCIAL',
  TELECOM = 'TELECOM',
  ENERGY = 'ENERGY',
  TRANSPORTATION = 'TRANSPORTATION',
  CRITICAL_INFRASTRUCTURE = 'CRITICAL_INFRASTRUCTURE',
  PRIVATE_CORPORATION = 'PRIVATE_CORPORATION',
  NGO = 'NGO',
  OTHER = 'OTHER',
}

export enum InstitutionStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
  ARCHIVED = 'ARCHIVED',
}

export enum MembershipType {
  OWNER = 'OWNER',
  ADMIN = 'ADMIN',
  SECURITY_TEAM = 'SECURITY_TEAM',
  REVIEWER = 'REVIEWER',
  MEMBER = 'MEMBER',
  VIEWER = 'VIEWER',
}

export enum MembershipStatus {
  PENDING = 'PENDING',
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED',
  REMOVED = 'REMOVED',
  INVITED = 'INVITED',
}

export enum ProgramStatus {
  DRAFT = 'DRAFT',
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  CLOSED = 'CLOSED',
  ARCHIVED = 'ARCHIVED',
}

export enum ProgramVisibility {
  PUBLIC = 'PUBLIC',
  PRIVATE = 'PRIVATE',
  YEMENI_ONLY = 'YEMENI_ONLY',
  ACADEMIC_ONLY = 'ACADEMIC_ONLY',
  INVITE_ONLY = 'INVITE_ONLY',
}

export enum PaymentMethod {
  BANK_TRANSFER_YEMEN = 'BANK_TRANSFER_YEMEN',
  WESTERN_UNION = 'WESTERN_UNION',
  CRYPTO = 'CRYPTO',
  YEMENI_MOBILE_WALLET = 'YEMENI_MOBILE_WALLET',
  BANK_TRANSFER_INTERNATIONAL = 'BANK_TRANSFER_INTERNATIONAL',
  OTHER = 'OTHER',
}

export enum AssetType {
  WEB = 'WEB',
  MOBILE = 'MOBILE',
  API = 'API',
  NETWORK = 'NETWORK',
  HARDWARE = 'HARDWARE',
  SOCIAL = 'SOCIAL',
  CLOUD = 'CLOUD',
  IOT = 'IOT',
  PHYSICAL = 'PHYSICAL',
  OTHER = 'OTHER',
}

export enum ReportStatus {
  NEW = 'NEW',
  TRIAGED = 'TRIAGED',
  ACCEPTED = 'ACCEPTED',
  IN_PROGRESS = 'IN_PROGRESS',
  RESOLVED = 'RESOLVED',
  CLOSED = 'CLOSED',
  DUPLICATE = 'DUPLICATE',
  NOT_APPLICABLE = 'NOT_APPLICABLE',
  INFORMATIVE = 'INFORMATIVE',
  OUT_OF_SCOPE = 'OUT_OF_SCOPE',
  DISPUTED = 'DISPUTED',
  RETRACTED = 'RETRACTED',
}

export enum TriagePriority {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
}

export enum CustomSeverity {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
  INFORMATIONAL = 'INFORMATIONAL',
}

export enum DisclosureStatus {
  PRIVATE = 'PRIVATE',
  DISCLOSED = 'DISCLOSED',
  PLANNED_DISCLOSURE = 'PLANNED_DISCLOSURE',
  NEVER_DISCLOSE = 'NEVER_DISCLOSE',
  COORDINATED = 'COORDINATED',
}

export enum SensitivityLevel {
  NORMAL = 'NORMAL',
  CONFIDENTIAL = 'CONFIDENTIAL',
  SECRET = 'SECRET',
  TOP_SECRET = 'TOP_SECRET',
}

export enum CommentType {
  PUBLIC = 'PUBLIC',
  INTERNAL = 'INTERNAL',
  ADMIN_ONLY = 'ADMIN_ONLY',
  SYSTEM = 'SYSTEM',
}

export enum ModerationStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  EDITED = 'EDITED',
}

export enum BountyStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  PAID = 'PAID',
  CANCELLED = 'CANCELLED',
  DISPUTED = 'DISPUTED',
  ON_HOLD = 'ON_HOLD',
  ESCALATED = 'ESCALATED',
}

export enum PaymentStatus {
  DRAFT = 'DRAFT',
  PENDING_APPROVAL = 'PENDING_APPROVAL',
  YEMENI_COMPLIANCE_CHECK = 'YEMENI_COMPLIANCE_CHECK',
  APPROVED = 'APPROVED',
  PROCESSING = 'PROCESSING',
  WAITING_YEMENI_BANK = 'WAITING_YEMENI_BANK',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  UNDER_INVESTIGATION = 'UNDER_INVESTIGATION',
}

export enum EventCategory {
  AUTHENTICATION = 'AUTHENTICATION',
  AUTHORIZATION = 'AUTHORIZATION',
  DATA_ACCESS = 'DATA_ACCESS',
  SYSTEM = 'SYSTEM',
  NETWORK = 'NETWORK',
  APPLICATION = 'APPLICATION',
  COMPLIANCE = 'COMPLIANCE',
}

export enum EventSeverity {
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

export enum AnomalyRuleType {
  THRESHOLD = 'THRESHOLD',
  PATTERN = 'PATTERN',
  MACHINE_LEARNING = 'MACHINE_LEARNING',
  COMPOSITE = 'COMPOSITE',
  YEMENI_COMPLIANCE = 'YEMENI_COMPLIANCE',
}

export enum NotificationPriority {
  LOW = 'LOW',
  NORMAL = 'NORMAL',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

export enum NotificationChannel {
  IN_APP = 'IN_APP',
  EMAIL = 'EMAIL',
  SMS = 'SMS',
  TELEGRAM = 'TELEGRAM',
  WEBHOOK = 'WEBHOOK',
}

export enum ComplianceRecordType {
  GDPR_REQUEST = 'GDPR_REQUEST',
  DATA_RETENTION = 'DATA_RETENTION',
  AUDIT_TRAIL = 'AUDIT_TRAIL',
  INCIDENT_REPORT = 'INCIDENT_REPORT',
  POLICY_ACKNOWLEDGMENT = 'POLICY_ACKNOWLEDGMENT',
  YEMENI_REGULATORY = 'YEMENI_REGULATORY',
}

export enum RetentionAction {
  ARCHIVE = 'ARCHIVE',
  ANONYMIZE = 'ANONYMIZE',
  DELETE = 'DELETE',
  ENCRYPT = 'ENCRYPT',
}

export enum DataType {
  STRING = 'STRING',
  NUMBER = 'NUMBER',
  BOOLEAN = 'BOOLEAN',
  ARRAY = 'ARRAY',
  OBJECT = 'OBJECT',
  JSON = 'JSON',
}

export enum Environment {
  DEVELOPMENT = 'DEVELOPMENT',
  STAGING = 'STAGING',
  PRODUCTION = 'PRODUCTION',
  ALL = 'ALL',
}

export enum BackupFrequency {
  HOURLY = 'HOURLY',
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
  VERIFYING = 'VERIFYING',
  RESTORING = 'RESTORING',
}

// ----------------------------------------------------------------------
// Security Configuration DTOs
// ----------------------------------------------------------------------

export class SecurityConfigurationCreateDto {
  @IsString()
  @MaxLength(100)
  configKey: string;

  @IsObject()
  configValue: any;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  configGroup?: string = 'security';

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  yemeniRegulationReference?: string;

  @IsBoolean()
  @IsOptional()
  requiresMinistryApproval?: boolean = false;

  @IsEnum(AccessLevel)
  @IsOptional()
  accessLevel?: AccessLevel = AccessLevel.SYSTEM;

  @IsInt()
  @Min(1)
  @IsOptional()
  version?: number = 1;

  @IsObject()
  @IsOptional()
  previousValue?: any;

  @IsString()
  @IsOptional()
  changeJustification?: string;

  @IsString()
  @IsOptional()
  changedBy?: string;

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  effectiveFrom?: Date;

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  effectiveUntil?: Date;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean = true;
}

export class SecurityConfigurationUpdateDto {
  @IsString()
  @MaxLength(100)
  @IsOptional()
  configKey?: string;

  @IsObject()
  @IsOptional()
  configValue?: any;

  @IsString()
  @MaxLength(50)
  @IsOptional()
  configGroup?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  yemeniRegulationReference?: string;

  @IsBoolean()
  @IsOptional()
  requiresMinistryApproval?: boolean;

  @IsEnum(AccessLevel)
  @IsOptional()
  accessLevel?: AccessLevel;

  @IsInt()
  @Min(1)
  @IsOptional()
  version?: number;

  @IsObject()
  @IsOptional()
  previousValue?: any;

  @IsString()
  @IsOptional()
  changeJustification?: string;

  @IsString()
  @IsOptional()
  changedBy?: string;

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  effectiveFrom?: Date;

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  effectiveUntil?: Date;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class SecurityConfigurationResponseDto {
  @Expose()
  id: string;

  @Expose()
  configKey: string;

  @Expose()
  configValue: any;

  @Expose()
  configGroup: string;

  @Expose()
  description?: string;

  @Expose()
  yemeniRegulationReference?: string;

  @Expose()
  requiresMinistryApproval: boolean;

  @Expose()
  accessLevel: string;

  @Expose()
  version: number;

  @Expose()
  previousValue?: any;

  @Expose()
  changeJustification?: string;

  @Expose()
  changedBy?: string;

  @Expose()
  effectiveFrom: Date;

  @Expose()
  effectiveUntil?: Date;

  @Expose()
  isActive: boolean;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}

// ----------------------------------------------------------------------
// Encryption Key Reference DTOs
// ----------------------------------------------------------------------

export class EncryptionKeyReferenceCreateDto {
  @IsString()
  @MaxLength(256)
  kmsKeyId: string;

  @IsString()
  @MaxLength(100)
  keyAlias: string;

  @IsString()
  @IsOptional()
  keyDescription?: string;

  @IsObject()
  @IsOptional()
  keySpec?: any = {
    algorithm: 'AES-256-GCM',
    key_size: 256,
    origin: 'KMS',
    yemeni_approved: true,
  };

  @IsEnum(KeyState)
  @IsOptional()
  keyState?: KeyState = KeyState.ACTIVE;

  @IsInt()
  @Min(1)
  @IsOptional()
  rotationIntervalDays?: number = 90;

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  activatedAt?: Date;

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  lastRotatedAt?: Date;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  encryptedTables?: string[] = [];

  @IsString()
  @MaxLength(100)
  @IsOptional()
  yemeniCertificateId?: string;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  certifiedBy?: string;

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  certificationExpiry?: Date;
}

export class EncryptionKeyReferenceUpdateDto {
  @IsString()
  @MaxLength(256)
  @IsOptional()
  kmsKeyId?: string;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  keyAlias?: string;

  @IsString()
  @IsOptional()
  keyDescription?: string;

  @IsObject()
  @IsOptional()
  keySpec?: any;

  @IsEnum(KeyState)
  @IsOptional()
  keyState?: KeyState;

  @IsInt()
  @Min(1)
  @IsOptional()
  rotationIntervalDays?: number;

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  activatedAt?: Date;

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  lastRotatedAt?: Date;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  encryptedTables?: string[];

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  lastUsedAt?: Date;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  yemeniCertificateId?: string;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  certifiedBy?: string;

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  certificationExpiry?: Date;
}

export class EncryptionKeyReferenceResponseDto {
  @Expose()
  id: string;

  @Expose()
  kmsKeyId: string;

  @Expose()
  keyAlias: string;

  @Expose()
  keyDescription?: string;

  @Expose()
  keySpec: any;

  @Expose()
  keyState: string;

  @Expose()
  rotationIntervalDays: number;

  @Expose()
  createdAt: Date;

  @Expose()
  activatedAt?: Date;

  @Expose()
  lastRotatedAt?: Date;

  @Expose()
  nextRotationAt: Date;

  @Expose()
  encryptedTables?: string[];

  @Expose()
  lastUsedAt?: Date;

  @Expose()
  yemeniCertificateId?: string;

  @Expose()
  certifiedBy?: string;

  @Expose()
  certificationExpiry?: Date;

  @Expose()
  updatedAt: Date;
}

// ----------------------------------------------------------------------
// Yemeni University DTOs
// ----------------------------------------------------------------------

export class YemeniUniversityCreateDto {
  @IsString()
  @MaxLength(20)
  id: string;

  @IsString()
  @MaxLength(200)
  name: string;

  @IsString()
  @MaxLength(200)
  nameArabic: string;

  @IsString()
  @MaxLength(50)
  governorate: string;

  @IsString()
  @MaxLength(50)
  city: string;

  @IsEnum(UniversityType)
  @IsOptional()
  universityType?: UniversityType = UniversityType.PUBLIC;

  @IsEnum(AccreditationStatus)
  @IsOptional()
  accreditationStatus?: AccreditationStatus = AccreditationStatus.ACCREDITED;

  @IsBoolean()
  @IsOptional()
  hasSecurityDepartment?: boolean = false;

  @IsBoolean()
  @IsOptional()
  hasBugBountyProgram?: boolean = false;

  @IsEmail()
  @IsOptional()
  @MaxLength(255)
  securityContactEmail?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  officialEmailDomain?: string;

  @IsUrl()
  @IsOptional()
  @MaxLength(500)
  website?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  phone?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean = true;
}

export class YemeniUniversityUpdateDto {
  @IsString()
  @MaxLength(200)
  @IsOptional()
  name?: string;

  @IsString()
  @MaxLength(200)
  @IsOptional()
  nameArabic?: string;

  @IsString()
  @MaxLength(50)
  @IsOptional()
  governorate?: string;

  @IsString()
  @MaxLength(50)
  @IsOptional()
  city?: string;

  @IsEnum(UniversityType)
  @IsOptional()
  universityType?: UniversityType;

  @IsEnum(AccreditationStatus)
  @IsOptional()
  accreditationStatus?: AccreditationStatus;

  @IsBoolean()
  @IsOptional()
  hasSecurityDepartment?: boolean;

  @IsBoolean()
  @IsOptional()
  hasBugBountyProgram?: boolean;

  @IsEmail()
  @IsOptional()
  @MaxLength(255)
  securityContactEmail?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  officialEmailDomain?: string;

  @IsUrl()
  @IsOptional()
  @MaxLength(500)
  website?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  phone?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class YemeniUniversityResponseDto {
  @Expose()
  id: string;

  @Expose()
  name: string;

  @Expose()
  nameArabic: string;

  @Expose()
  governorate: string;

  @Expose()
  city: string;

  @Expose()
  universityType: string;

  @Expose()
  accreditationStatus: string;

  @Expose()
  hasSecurityDepartment: boolean;

  @Expose()
  hasBugBountyProgram: boolean;

  @Expose()
  securityContactEmail?: string;

  @Expose()
  officialEmailDomain?: string;

  @Expose()
  website?: string;

  @Expose()
  phone?: string;

  @Expose()
  isActive: boolean;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}

// ----------------------------------------------------------------------
// Yemeni Bank DTOs
// ----------------------------------------------------------------------

export class YemeniBankCreateDto {
  @IsString()
  @MaxLength(10)
  bankCode: string;

  @IsString()
  @MaxLength(100)
  name: string;

  @IsString()
  @MaxLength(100)
  nameArabic: string;

  @IsString()
  @IsOptional()
  @MaxLength(11)
  swiftCode?: string;

  @IsBoolean()
  @IsOptional()
  centralBankLicensed?: boolean = true;

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  licenseExpiry?: Date;

  @IsBoolean()
  @IsOptional()
  supportsInternationalTransfers?: boolean = false;

  @IsBoolean()
  @IsOptional()
  hasMobileWallet?: boolean = false;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  mobileWalletName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  headquartersCity?: string;

  @IsUrl()
  @IsOptional()
  @MaxLength(500)
  website?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  customerService?: string;

  @IsBoolean()
  @IsOptional()
  amlCompliant?: boolean = true;

  @IsBoolean()
  @IsOptional()
  kycRequired?: boolean = true;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean = true;
}

export class YemeniBankUpdateDto {
  @IsString()
  @MaxLength(100)
  @IsOptional()
  name?: string;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  nameArabic?: string;

  @IsString()
  @MaxLength(11)
  @IsOptional()
  swiftCode?: string;

  @IsBoolean()
  @IsOptional()
  centralBankLicensed?: boolean;

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  licenseExpiry?: Date;

  @IsBoolean()
  @IsOptional()
  supportsInternationalTransfers?: boolean;

  @IsBoolean()
  @IsOptional()
  hasMobileWallet?: boolean;

  @IsString()
  @MaxLength(50)
  @IsOptional()
  mobileWalletName?: string;

  @IsString()
  @MaxLength(50)
  @IsOptional()
  headquartersCity?: string;

  @IsUrl()
  @MaxLength(500)
  @IsOptional()
  website?: string;

  @IsString()
  @MaxLength(20)
  @IsOptional()
  customerService?: string;

  @IsBoolean()
  @IsOptional()
  amlCompliant?: boolean;

  @IsBoolean()
  @IsOptional()
  kycRequired?: boolean;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class YemeniBankResponseDto {
  @Expose()
  bankCode: string;

  @Expose()
  name: string;

  @Expose()
  nameArabic: string;

  @Expose()
  swiftCode?: string;

  @Expose()
  centralBankLicensed: boolean;

  @Expose()
  licenseExpiry?: Date;

  @Expose()
  supportsInternationalTransfers: boolean;

  @Expose()
  hasMobileWallet: boolean;

  @Expose()
  mobileWalletName?: string;

  @Expose()
  headquartersCity?: string;

  @Expose()
  website?: string;

  @Expose()
  customerService?: string;

  @Expose()
  amlCompliant: boolean;

  @Expose()
  kycRequired: boolean;

  @Expose()
  isActive: boolean;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}

// ----------------------------------------------------------------------
// Yemeni Holiday DTOs
// ----------------------------------------------------------------------

export class YemeniHolidayCreateDto {
  @IsString()
  @MaxLength(100)
  holidayName: string;

  @IsString()
  @MaxLength(100)
  holidayNameArabic: string;

  @IsDate()
  @Type(() => Date)
  holidayDate: Date;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  hijriDate?: string;

  @IsInt()
  @Min(2000)
  @Max(2100)
  gregorianYear: number;

  @IsEnum(HolidayType)
  holidayType: HolidayType;

  @IsEnum(HolidaySubtype)
  @IsOptional()
  holidaySubtype?: HolidaySubtype;

  @IsInt()
  @Min(1)
  @Max(10)
  @IsOptional()
  durationDays?: number = 1;

  @IsBoolean()
  @IsOptional()
  isRecurring?: boolean = true;

  @IsBoolean()
  @IsOptional()
  affectsBanking?: boolean = true;

  @IsBoolean()
  @IsOptional()
  affectsGovernment?: boolean = true;

  @IsBoolean()
  @IsOptional()
  affectsBusiness?: boolean = true;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  governorates?: string[];

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  cities?: string[];

  @IsInt()
  @Min(0)
  @Max(30)
  @IsOptional()
  expectedDelayDays?: number = 2;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  alternativeWorkingDays?: string[];
}

export class YemeniHolidayUpdateDto {
  @IsString()
  @MaxLength(100)
  @IsOptional()
  holidayName?: string;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  holidayNameArabic?: string;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  holidayDate?: Date;

  @IsString()
  @MaxLength(20)
  @IsOptional()
  hijriDate?: string;

  @IsInt()
  @Min(2000)
  @Max(2100)
  @IsOptional()
  gregorianYear?: number;

  @IsEnum(HolidayType)
  @IsOptional()
  holidayType?: HolidayType;

  @IsEnum(HolidaySubtype)
  @IsOptional()
  holidaySubtype?: HolidaySubtype;

  @IsInt()
  @Min(1)
  @Max(10)
  @IsOptional()
  durationDays?: number;

  @IsBoolean()
  @IsOptional()
  isRecurring?: boolean;

  @IsBoolean()
  @IsOptional()
  affectsBanking?: boolean;

  @IsBoolean()
  @IsOptional()
  affectsGovernment?: boolean;

  @IsBoolean()
  @IsOptional()
  affectsBusiness?: boolean;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  governorates?: string[];

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  cities?: string[];

  @IsInt()
  @Min(0)
  @Max(30)
  @IsOptional()
  expectedDelayDays?: number;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  alternativeWorkingDays?: string[];
}

export class YemeniHolidayResponseDto {
  @Expose()
  id: string;

  @Expose()
  holidayName: string;

  @Expose()
  holidayNameArabic: string;

  @Expose()
  holidayDate: Date;

  @Expose()
  hijriDate?: string;

  @Expose()
  gregorianYear: number;

  @Expose()
  holidayType: string;

  @Expose()
  holidaySubtype?: string;

  @Expose()
  durationDays: number;

  @Expose()
  isRecurring: boolean;

  @Expose()
  affectsBanking: boolean;

  @Expose()
  affectsGovernment: boolean;

  @Expose()
  affectsBusiness: boolean;

  @Expose()
  governorates?: string[];

  @Expose()
  cities?: string[];

  @Expose()
  expectedDelayDays: number;

  @Expose()
  alternativeWorkingDays?: string[];

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}

// ----------------------------------------------------------------------
// Yemeni Academic Verification DTOs
// ----------------------------------------------------------------------

export class YemeniAcademicVerificationCreateDto {
  @IsUUID()
  userId: string;

  @IsString()
  @MaxLength(20)
  universityId: string;

  @IsString()
  @MaxLength(64)
  studentIdHash: string;

  @IsEnum(StudentIdType)
  @IsOptional()
  studentIdType?: StudentIdType = StudentIdType.UNIVERSITY_ID;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  academicProgram?: string;

  @IsInt()
  @Min(1900)
  @Max(2100)
  @IsOptional()
  enrollmentYear?: number;

  @IsInt()
  @Min(1900)
  @Max(2100)
  @IsOptional()
  expectedGraduationYear?: number;

  @IsEnum(VerificationMethod)
  @IsOptional()
  verificationMethod?: VerificationMethod = VerificationMethod.EMAIL_DOMAIN;

  @IsEnum(VerificationStatus)
  @IsOptional()
  verificationStatus?: VerificationStatus = VerificationStatus.PENDING;

  @IsString()
  @IsOptional()
  @MaxLength(64)
  verificationTokenHash?: string;

  @IsEmail()
  @IsOptional()
  @MaxLength(255)
  officialEmail?: string;

  @IsBoolean()
  @IsOptional()
  emailDomainVerified?: boolean = false;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  ministryReferenceId?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  universityContactName?: string;

  @IsEmail()
  @IsOptional()
  @MaxLength(255)
  universityContactEmail?: string;

  @IsArray()
  @IsOptional()
  documentReferences?: any[] = [];

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  verificationExpiresAt?: Date;

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  lastVerifiedAt?: Date;

  @IsUUID()
  @IsOptional()
  verifiedByUserId?: string;

  @IsString()
  @IsOptional()
  verificationNotes?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean = true;
}

export class YemeniAcademicVerificationUpdateDto {
  @IsUUID()
  @IsOptional()
  userId?: string;

  @IsString()
  @MaxLength(20)
  @IsOptional()
  universityId?: string;

  @IsString()
  @MaxLength(64)
  @IsOptional()
  studentIdHash?: string;

  @IsEnum(StudentIdType)
  @IsOptional()
  studentIdType?: StudentIdType;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  academicProgram?: string;

  @IsInt()
  @Min(1900)
  @Max(2100)
  @IsOptional()
  enrollmentYear?: number;

  @IsInt()
  @Min(1900)
  @Max(2100)
  @IsOptional()
  expectedGraduationYear?: number;

  @IsEnum(VerificationMethod)
  @IsOptional()
  verificationMethod?: VerificationMethod;

  @IsEnum(VerificationStatus)
  @IsOptional()
  verificationStatus?: VerificationStatus;

  @IsString()
  @MaxLength(64)
  @IsOptional()
  verificationTokenHash?: string;

  @IsEmail()
  @MaxLength(255)
  @IsOptional()
  officialEmail?: string;

  @IsBoolean()
  @IsOptional()
  emailDomainVerified?: boolean;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  ministryReferenceId?: string;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  universityContactName?: string;

  @IsEmail()
  @MaxLength(255)
  @IsOptional()
  universityContactEmail?: string;

  @IsArray()
  @IsOptional()
  documentReferences?: any[];

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  verificationExpiresAt?: Date;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  lastVerifiedAt?: Date;

  @IsUUID()
  @IsOptional()
  verifiedByUserId?: string;

  @IsString()
  @IsOptional()
  verificationNotes?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class YemeniAcademicVerificationResponseDto {
  @Expose()
  id: string;

  @Expose()
  userId: string;

  @Expose()
  universityId: string;

  @Expose()
  studentIdHash: string;

  @Expose()
  studentIdType: string;

  @Expose()
  academicProgram?: string;

  @Expose()
  enrollmentYear?: number;

  @Expose()
  expectedGraduationYear?: number;

  @Expose()
  verificationMethod: string;

  @Expose()
  verificationStatus: string;

  @Expose()
  verificationTokenHash?: string;

  @Expose()
  officialEmail?: string;

  @Expose()
  emailDomainVerified: boolean;

  @Expose()
  ministryReferenceId?: string;

  @Expose()
  universityContactName?: string;

  @Expose()
  universityContactEmail?: string;

  @Expose()
  documentReferences: any[];

  @Expose()
  verificationRequestedAt: Date;

  @Expose()
  verificationCompletedAt?: Date;

  @Expose()
  verificationExpiresAt?: Date;

  @Expose()
  lastVerifiedAt?: Date;

  @Expose()
  verifiedByUserId?: string;

  @Expose()
  verificationNotes?: string;

  @Expose()
  isActive: boolean;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}

// ----------------------------------------------------------------------
// Yemeni Banking Compliance DTOs
// ----------------------------------------------------------------------

export class YemeniBankingComplianceCreateDto {
  @IsUUID()
  userId: string;

  @IsString()
  @MaxLength(10)
  bankCode: string;

  @IsEnum(AccountType)
  @IsOptional()
  accountType?: AccountType = AccountType.SAVINGS;

  @IsString()
  @MaxLength(64)
  accountNumberHash: string;

  @IsString()
  @IsOptional()
  @MaxLength(64)
  accountHolderNameHash?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  branchCity?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  branchCode?: string;

  @IsString()
  @MaxLength(64)
  nationalIdHash: string;

  @IsEnum(NationalIdType)
  @IsOptional()
  nationalIdType?: NationalIdType = NationalIdType.YEMENI_NATIONAL_ID;

  @IsBoolean()
  @IsOptional()
  centralBankRegistered?: boolean = false;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  centralBankReference?: string;

  @IsBoolean()
  @IsOptional()
  taxRegistered?: boolean = false;

  @IsString()
  @IsOptional()
  @MaxLength(64)
  taxNumberHash?: string;

  @IsUrl()
  @IsOptional()
  taxCertificateUrl?: string;

  @IsBoolean()
  @IsOptional()
  amlCheckPassed?: boolean = false;

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  amlCheckDate?: Date;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  amlCheckReference?: string;

  @IsBoolean()
  @IsOptional()
  kycCompleted?: boolean = false;

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  kycCompletedAt?: Date;

  @IsEnum(KYCLevel)
  @IsOptional()
  kycLevel?: KYCLevel = KYCLevel.BASIC;

  @IsBoolean()
  @IsOptional()
  sanctionsCheckPassed?: boolean = false;

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  sanctionsCheckDate?: Date;

  @IsNumber()
  @Min(0)
  @IsOptional()
  monthlyPaymentLimitUsd?: number = 5000.0;

  @IsNumber()
  @Min(0)
  @IsOptional()
  singleTransactionLimitUsd?: number = 1000.0;

  @IsNumber()
  @Min(0)
  @IsOptional()
  annualPaymentLimitUsd?: number = 50000.0;

  @IsEnum(ComplianceStatus)
  @IsOptional()
  complianceStatus?: ComplianceStatus = ComplianceStatus.PENDING;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean = true;

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  activatedAt?: Date;

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  deactivatedAt?: Date;

  @IsUUID()
  @IsOptional()
  complianceOfficerId?: string;

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  lastComplianceReview?: Date;

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  nextComplianceReview?: Date;

  @IsString()
  @IsOptional()
  complianceNotes?: string;

  @IsString()
  @IsOptional()
  rejectionReason?: string;
}

export class YemeniBankingComplianceUpdateDto {
  @IsUUID()
  @IsOptional()
  userId?: string;

  @IsString()
  @MaxLength(10)
  @IsOptional()
  bankCode?: string;

  @IsEnum(AccountType)
  @IsOptional()
  accountType?: AccountType;

  @IsString()
  @MaxLength(64)
  @IsOptional()
  accountNumberHash?: string;

  @IsString()
  @MaxLength(64)
  @IsOptional()
  accountHolderNameHash?: string;

  @IsString()
  @MaxLength(50)
  @IsOptional()
  branchCity?: string;

  @IsString()
  @MaxLength(20)
  @IsOptional()
  branchCode?: string;

  @IsString()
  @MaxLength(64)
  @IsOptional()
  nationalIdHash?: string;

  @IsEnum(NationalIdType)
  @IsOptional()
  nationalIdType?: NationalIdType;

  @IsBoolean()
  @IsOptional()
  centralBankRegistered?: boolean;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  centralBankReference?: string;

  @IsBoolean()
  @IsOptional()
  taxRegistered?: boolean;

  @IsString()
  @MaxLength(64)
  @IsOptional()
  taxNumberHash?: string;

  @IsUrl()
  @IsOptional()
  taxCertificateUrl?: string;

  @IsBoolean()
  @IsOptional()
  amlCheckPassed?: boolean;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  amlCheckDate?: Date;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  amlCheckReference?: string;

  @IsBoolean()
  @IsOptional()
  kycCompleted?: boolean;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  kycCompletedAt?: Date;

  @IsEnum(KYCLevel)
  @IsOptional()
  kycLevel?: KYCLevel;

  @IsBoolean()
  @IsOptional()
  sanctionsCheckPassed?: boolean;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  sanctionsCheckDate?: Date;

  @IsNumber()
  @Min(0)
  @IsOptional()
  monthlyPaymentLimitUsd?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  singleTransactionLimitUsd?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  annualPaymentLimitUsd?: number;

  @IsEnum(ComplianceStatus)
  @IsOptional()
  complianceStatus?: ComplianceStatus;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  activatedAt?: Date;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  deactivatedAt?: Date;

  @IsUUID()
  @IsOptional()
  complianceOfficerId?: string;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  lastComplianceReview?: Date;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  nextComplianceReview?: Date;

  @IsString()
  @IsOptional()
  complianceNotes?: string;

  @IsString()
  @IsOptional()
  rejectionReason?: string;
}

export class YemeniBankingComplianceResponseDto {
  @Expose()
  id: string;

  @Expose()
  userId: string;

  @Expose()
  bankCode: string;

  @Expose()
  accountType: string;

  @Expose()
  accountNumberHash: string;

  @Expose()
  accountHolderNameHash?: string;

  @Expose()
  branchCity?: string;

  @Expose()
  branchCode?: string;

  @Expose()
  nationalIdHash: string;

  @Expose()
  nationalIdType: string;

  @Expose()
  centralBankRegistered: boolean;

  @Expose()
  centralBankReference?: string;

  @Expose()
  taxRegistered: boolean;

  @Expose()
  taxNumberHash?: string;

  @Expose()
  taxCertificateUrl?: string;

  @Expose()
  amlCheckPassed: boolean;

  @Expose()
  amlCheckDate?: Date;

  @Expose()
  amlCheckReference?: string;

  @Expose()
  kycCompleted: boolean;

  @Expose()
  kycCompletedAt?: Date;

  @Expose()
  kycLevel: string;

  @Expose()
  sanctionsCheckPassed: boolean;

  @Expose()
  sanctionsCheckDate?: Date;

  @Expose()
  monthlyPaymentLimitUsd: number;

  @Expose()
  singleTransactionLimitUsd: number;

  @Expose()
  annualPaymentLimitUsd: number;

  @Expose()
  complianceStatus: string;

  @Expose()
  isActive: boolean;

  @Expose()
  activatedAt?: Date;

  @Expose()
  deactivatedAt?: Date;

  @Expose()
  complianceOfficerId?: string;

  @Expose()
  lastComplianceReview?: Date;

  @Expose()
  nextComplianceReview?: Date;

  @Expose()
  complianceNotes?: string;

  @Expose()
  rejectionReason?: string;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}

// ----------------------------------------------------------------------
// Yemeni Regulatory Report DTOs
// ----------------------------------------------------------------------

export class YemeniRegulatoryReportCreateDto {
  @IsEnum(ReportType)
  reportType: ReportType;

  @IsDate()
  @Type(() => Date)
  reportingPeriodStart: Date;

  @IsDate()
  @Type(() => Date)
  reportingPeriodEnd: Date;

  @IsInt()
  @Min(2000)
  @Max(2100)
  reportYear: number;

  @IsInt()
  @Min(1)
  @Max(12)
  @IsOptional()
  reportMonth?: number;

  @IsInt()
  @Min(1)
  @Max(4)
  @IsOptional()
  reportQuarter?: number;

  @IsObject()
  reportData: any;

  @IsString()
  @MaxLength(64)
  reportHash: string;

  @IsEnum(ReportFormat)
  @IsOptional()
  reportFormat?: ReportFormat = ReportFormat.JSON;

  @IsString()
  @MaxLength(100)
  targetAuthority: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  authorityDepartment?: string;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  authorityContact?: string;

  @IsEnum(SubmissionStatus)
  @IsOptional()
  submissionStatus?: SubmissionStatus = SubmissionStatus.DRAFT;

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  submittedAt?: Date;

  @IsEnum(SubmissionMethod)
  @IsOptional()
  submissionMethod?: SubmissionMethod;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  authorityReferenceId?: string;

  @IsString()
  @IsOptional()
  submissionConfirmation?: string;

  @IsBoolean()
  @IsOptional()
  isResubmission?: boolean = false;

  @IsUUID()
  @IsOptional()
  originalReportId?: string;

  @IsString()
  @IsOptional()
  resubmissionReason?: string;

  @IsUUID()
  generatedByUserId: string;

  @IsUUID()
  @IsOptional()
  reviewedByUserId?: string;

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  reviewedAt?: Date;

  @IsUUID()
  @IsOptional()
  submittedByUserId?: string;

  @IsInt()
  @Min(1)
  @Max(10)
  @IsOptional()
  retentionPeriodYears?: number = 7;

  @IsEnum(ArchivalStatus)
  @IsOptional()
  archivalStatus?: ArchivalStatus = ArchivalStatus.LIVE;
}

export class YemeniRegulatoryReportUpdateDto {
  @IsEnum(ReportType)
  @IsOptional()
  reportType?: ReportType;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  reportingPeriodStart?: Date;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  reportingPeriodEnd?: Date;

  @IsInt()
  @Min(2000)
  @Max(2100)
  @IsOptional()
  reportYear?: number;

  @IsInt()
  @Min(1)
  @Max(12)
  @IsOptional()
  reportMonth?: number;

  @IsInt()
  @Min(1)
  @Max(4)
  @IsOptional()
  reportQuarter?: number;

  @IsObject()
  @IsOptional()
  reportData?: any;

  @IsString()
  @MaxLength(64)
  @IsOptional()
  reportHash?: string;

  @IsEnum(ReportFormat)
  @IsOptional()
  reportFormat?: ReportFormat;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  targetAuthority?: string;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  authorityDepartment?: string;

  @IsString()
  @MaxLength(255)
  @IsOptional()
  authorityContact?: string;

  @IsEnum(SubmissionStatus)
  @IsOptional()
  submissionStatus?: SubmissionStatus;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  submittedAt?: Date;

  @IsEnum(SubmissionMethod)
  @IsOptional()
  submissionMethod?: SubmissionMethod;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  authorityReferenceId?: string;

  @IsString()
  @IsOptional()
  submissionConfirmation?: string;

  @IsBoolean()
  @IsOptional()
  isResubmission?: boolean;

  @IsUUID()
  @IsOptional()
  originalReportId?: string;

  @IsString()
  @IsOptional()
  resubmissionReason?: string;

  @IsUUID()
  @IsOptional()
  generatedByUserId?: string;

  @IsUUID()
  @IsOptional()
  reviewedByUserId?: string;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  reviewedAt?: Date;

  @IsUUID()
  @IsOptional()
  submittedByUserId?: string;

  @IsInt()
  @Min(1)
  @Max(10)
  @IsOptional()
  retentionPeriodYears?: number;

  @IsEnum(ArchivalStatus)
  @IsOptional()
  archivalStatus?: ArchivalStatus;
}

export class YemeniRegulatoryReportResponseDto {
  @Expose()
  id: string;

  @Expose()
  reportType: string;

  @Expose()
  reportingPeriodStart: Date;

  @Expose()
  reportingPeriodEnd: Date;

  @Expose()
  reportYear: number;

  @Expose()
  reportMonth?: number;

  @Expose()
  reportQuarter?: number;

  @Expose()
  reportData: any;

  @Expose()
  reportHash: string;

  @Expose()
  reportFormat: string;

  @Expose()
  targetAuthority: string;

  @Expose()
  authorityDepartment?: string;

  @Expose()
  authorityContact?: string;

  @Expose()
  submissionStatus: string;

  @Expose()
  submittedAt?: Date;

  @Expose()
  submissionMethod?: string;

  @Expose()
  authorityReferenceId?: string;

  @Expose()
  submissionConfirmation?: string;

  @Expose()
  isResubmission: boolean;

  @Expose()
  originalReportId?: string;

  @Expose()
  resubmissionReason?: string;

  @Expose()
  generatedByUserId: string;

  @Expose()
  generatedAt: Date;

  @Expose()
  reviewedByUserId?: string;

  @Expose()
  reviewedAt?: Date;

  @Expose()
  submittedByUserId?: string;

  @Expose()
  retentionPeriodYears: number;

  @Expose()
  archivalStatus: string;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}

// ----------------------------------------------------------------------
// User DTOs (Core)
// ----------------------------------------------------------------------

export class UserCreateDto {
  @IsString()
  @MinLength(3)
  @MaxLength(50)
  @Matches(/^[a-zA-Z][a-zA-Z0-9_.-]{2,49}$/, {
    message: 'Invalid username format',
  })
  username: string;

  @IsEmail()
  @MaxLength(255)
  email: string;

  @IsStrongPassword({
    minLength: 12,
    minLowercase: 1,
    minUppercase: 1,
    minNumbers: 1,
    minSymbols: 1,
  })
  password: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  fullNameHash?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  dateOfBirthHash?: string;

  @IsOptional()
  @IsString()
  @MaxLength(3)
  phoneCountryCode?: string = '967';

  @IsOptional()
  @IsString()
  @MaxLength(64)
  phoneNumberHash?: string;

  @IsOptional()
  @IsBoolean()
  phoneVerified?: boolean = false;

  @IsOptional()
  @IsISO31661Alpha2()
  countryCode?: string = 'YE';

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
  @MaxLength(50)
  timezone?: string = 'Asia/Aden';

  @IsOptional()
  @IsEnum(PreferredLanguage)
  preferredLanguage?: PreferredLanguage = PreferredLanguage.AR_YE;

  @IsOptional()
  @IsBoolean()
  isYemeniStudent?: boolean = false;

  @IsOptional()
  @IsBoolean()
  isYemeniAcademic?: boolean = false;

  @IsOptional()
  @IsBoolean()
  isYemeniProfessional?: boolean = false;

  @IsOptional()
  @IsUrl()
  profileImageUrl?: string;

  @IsOptional()
  @IsString()
  biography?: string;

  @IsOptional()
  @IsString()
  biographyArabic?: string;

  @IsOptional()
  @IsUrl()
  websiteUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  githubUsername?: string;

  @IsOptional()
  @IsUrl()
  linkedinUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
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
  @Max(100)
  yearsOfExperience?: number;

  @IsOptional()
  @IsBoolean()
  acceptedYemeniTerms?: boolean = false;

  @IsOptional()
  @IsInt()
  @Min(1)
  yemeniTermsVersion?: number = 1;

  @IsOptional()
  @IsBoolean()
  dataLocalizationConsent?: boolean = false;

  @IsOptional()
  @IsEnum(RegistrationMethod)
  registrationMethod?: RegistrationMethod = RegistrationMethod.WEB;

  @IsOptional()
  @IsIP()
  registrationIp?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2)
  registrationCountry?: string;

  @IsOptional()
  @IsString()
  registrationUserAgent?: string;

  @IsOptional()
  @IsUUID()
  invitedByUserId?: string;
}

export class UserUpdateDto {
  @IsOptional()
  @IsEmail()
  @MaxLength(255)
  email?: string;

  @IsOptional()
  @IsStrongPassword({
    minLength: 12,
    minLowercase: 1,
    minUppercase: 1,
    minNumbers: 1,
    minSymbols: 1,
  })
  password?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  fullNameHash?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  dateOfBirthHash?: string;

  @IsOptional()
  @IsString()
  @MaxLength(3)
  phoneCountryCode?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  phoneNumberHash?: string;

  @IsOptional()
  @IsBoolean()
  phoneVerified?: boolean;

  @IsOptional()
  @IsISO31661Alpha2()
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
  @IsString()
  @MaxLength(50)
  timezone?: string;

  @IsOptional()
  @IsEnum(PreferredLanguage)
  preferredLanguage?: PreferredLanguage;

  @IsOptional()
  @IsBoolean()
  isYemeniStudent?: boolean;

  @IsOptional()
  @IsBoolean()
  isYemeniAcademic?: boolean;

  @IsOptional()
  @IsBoolean()
  isYemeniProfessional?: boolean;

  @IsOptional()
  @IsUrl()
  profileImageUrl?: string;

  @IsOptional()
  @IsString()
  biography?: string;

  @IsOptional()
  @IsString()
  biographyArabic?: string;

  @IsOptional()
  @IsUrl()
  websiteUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  githubUsername?: string;

  @IsOptional()
  @IsUrl()
  linkedinUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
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
  @Max(100)
  yearsOfExperience?: number;

  @IsOptional()
  @IsBoolean()
  acceptedYemeniTerms?: boolean;

  @IsOptional()
  @IsInt()
  @Min(1)
  yemeniTermsVersion?: number;

  @IsOptional()
  @IsBoolean()
  dataLocalizationConsent?: boolean;

  @IsOptional()
  @IsIP()
  registrationIp?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2)
  registrationCountry?: string;

  @IsOptional()
  @IsString()
  registrationUserAgent?: string;
}

export class UserResponseDto {
  @Expose()
  id: string;

  @Expose()
  username: string;

  @Expose()
  email: string;

  @Expose()
  mfaEnabled: boolean;

  @Expose()
  mfaType: string;

  @Expose()
  yemeniVerificationLevel: string;

  @Expose()
  yemeniVerified: boolean;

  @Expose()
  yemeniVerifiedAt?: Date;

  @Expose()
  phoneVerified: boolean;

  @Expose()
  countryCode: string;

  @Expose()
  governorate?: string;

  @Expose()
  city?: string;

  @Expose()
  timezone: string;

  @Expose()
  preferredLanguage: string;

  @Expose()
  isYemeniStudent: boolean;

  @Expose()
  isYemeniAcademic: boolean;

  @Expose()
  isYemeniProfessional: boolean;

  @Expose()
  profileImageUrl?: string;

  @Expose()
  biography?: string;

  @Expose()
  biographyArabic?: string;

  @Expose()
  websiteUrl?: string;

  @Expose()
  githubUsername?: string;

  @Expose()
  linkedinUrl?: string;

  @Expose()
  twitterUsername?: string;

  @Expose()
  areasOfExpertise?: string[];

  @Expose()
  certifications?: string[];

  @Expose()
  toolsUsed?: string[];

  @Expose()
  yearsOfExperience?: number;

  @Expose()
  accountStatus: string;

  @Expose()
  securityLevel: string;

  @Expose()
  riskScore: number;

  @Expose()
  lastLoginAt?: Date;

  @Expose()
  reputationScore: number;

  @Expose()
  totalBountyEarned: number;

  @Expose()
  reportsSubmitted: number;

  @Expose()
  reportsAccepted: number;

  @Expose()
  reportsAwarded: number;

  @Expose()
  yemeniReportsSubmitted: number;

  @Expose()
  yemeniReportsAccepted: number;

  @Expose()
  yemeniInstitutionsHelped: number;

  @Expose()
  yemeniBountyEarned: number;

  @Expose()
  createdAt: Date;

  @Expose()
  lastSeenAt?: Date;

  @Exclude()
  passwordHash?: string;

  @Exclude()
  previousPasswordsHash?: string[];

  @Exclude()
  mfaSecretHash?: string;

  @Exclude()
  mfaBackupCodesHash?: string[];

  @Exclude()
  webauthnCredentials?: any;

  @Exclude()
  fullNameHash?: string;

  @Exclude()
  dateOfBirthHash?: string;

  @Exclude()
  phoneNumberHash?: string;

  @Exclude()
  invitationTokenHash?: string;
}

// ----------------------------------------------------------------------
// Authentication specific DTOs
// ----------------------------------------------------------------------

export class LoginDto {
  @IsString()
  @IsNotEmpty()
  usernameOrEmail: string;

  @IsString()
  @IsNotEmpty()
  password: string;

  @IsOptional()
  @IsString()
  mfaCode?: string;

  @IsOptional()
  @IsString()
  deviceId?: string;

  @IsOptional()
  @IsObject()
  deviceFingerprint?: any;
}

export class RegisterDto {
  @IsString()
  @MinLength(3)
  @MaxLength(50)
  @Matches(/^[a-zA-Z][a-zA-Z0-9_.-]{2,49}$/, {
    message: 'Invalid username format',
  })
  username: string;

  @IsEmail()
  @MaxLength(255)
  email: string;

  @IsStrongPassword({
    minLength: 12,
    minLowercase: 1,
    minUppercase: 1,
    minNumbers: 1,
    minSymbols: 1,
  })
  password: string;

  @IsString()
  @IsNotEmpty()
  passwordConfirmation: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  fullNameHash?: string;

  @IsOptional()
  @IsString()
  @MaxLength(3)
  phoneCountryCode?: string = '967';

  @IsOptional()
  @IsString()
  @MaxLength(64)
  phoneNumberHash?: string;

  @IsOptional()
  @IsISO31661Alpha2()
  countryCode?: string = 'YE';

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
  acceptedYemeniTerms?: boolean = false;

  @IsOptional()
  @IsBoolean()
  dataLocalizationConsent?: boolean = false;

  @IsOptional()
  @IsIP()
  registrationIp?: string;

  @IsOptional()
  @IsString()
  registrationUserAgent?: string;
}

export class RefreshTokenDto {
  @IsString()
  @IsNotEmpty()
  refreshToken: string;
}

export class LogoutDto {
  @IsString()
  @IsNotEmpty()
  sessionId: string;
}

export class ForgotPasswordDto {
  @IsEmail()
  email: string;
}

export class ResetPasswordDto {
  @IsString()
  @IsNotEmpty()
  token: string;

  @IsStrongPassword({
    minLength: 12,
    minLowercase: 1,
    minUppercase: 1,
    minNumbers: 1,
    minSymbols: 1,
  })
  newPassword: string;

  @IsString()
  @IsNotEmpty()
  newPasswordConfirmation: string;
}

export class VerifyEmailDto {
  @IsString()
  @IsNotEmpty()
  token: string;
}

export class EnableMfaDto {
  @IsEnum(MfaType)
  mfaType: MfaType;

  @IsOptional()
  @IsString()
  phoneNumber?: string; // if SMS
}

export class VerifyMfaDto {
  @IsString()
  @IsNotEmpty()
  code: string;
}

export class MfaBackupCodesDto {
  @Expose()
  codes: string[];
}

// ----------------------------------------------------------------------
// System Role DTOs
// ----------------------------------------------------------------------

export class SystemRoleCreateDto {
  @IsEnum(RoleCode)
  roleCode: RoleCode;

  @IsString()
  @MaxLength(100)
  roleName: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  roleNameArabic?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  descriptionArabic?: string;

  @IsOptional()
  @IsBoolean()
  isSystemRole?: boolean = false;

  @IsOptional()
  @IsBoolean()
  isDefaultRole?: boolean = false;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1000)
  precedenceLevel?: number = 100;

  @IsOptional()
  @IsBoolean()
  requiresYemeniVerification?: boolean = false;

  @IsOptional()
  @IsEnum(UserVerificationLevel)
  verificationLevelRequired?: UserVerificationLevel =
    UserVerificationLevel.NONE;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  deprecatedAt?: Date;
}

export class SystemRoleUpdateDto {
  @IsEnum(RoleCode)
  @IsOptional()
  roleCode?: RoleCode;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  roleName?: string;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  roleNameArabic?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  descriptionArabic?: string;

  @IsBoolean()
  @IsOptional()
  isSystemRole?: boolean;

  @IsBoolean()
  @IsOptional()
  isDefaultRole?: boolean;

  @IsInt()
  @Min(0)
  @Max(1000)
  @IsOptional()
  precedenceLevel?: number;

  @IsBoolean()
  @IsOptional()
  requiresYemeniVerification?: boolean;

  @IsEnum(UserVerificationLevel)
  @IsOptional()
  verificationLevelRequired?: UserVerificationLevel;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  deprecatedAt?: Date;
}

export class SystemRoleResponseDto {
  @Expose()
  id: string;

  @Expose()
  roleCode: string;

  @Expose()
  roleName: string;

  @Expose()
  roleNameArabic?: string;

  @Expose()
  description?: string;

  @Expose()
  descriptionArabic?: string;

  @Expose()
  isSystemRole: boolean;

  @Expose()
  isDefaultRole: boolean;

  @Expose()
  precedenceLevel: number;

  @Expose()
  requiresYemeniVerification: boolean;

  @Expose()
  verificationLevelRequired: string;

  @Expose()
  isActive: boolean;

  @Expose()
  deprecatedAt?: Date;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}

// ----------------------------------------------------------------------
// Permission DTOs
// ----------------------------------------------------------------------

export class PermissionCreateDto {
  @IsString()
  @MaxLength(100)
  @Matches(/^[a-z_]+:[a-z_]+$/, {
    message: 'Permission code must be in format "category:action"',
  })
  permissionCode: string;

  @IsString()
  @MaxLength(200)
  permissionName: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  permissionNameArabic?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  descriptionArabic?: string;

  @IsEnum(PermissionCategory)
  permissionCategory: PermissionCategory;

  @IsEnum(RiskLevel)
  @IsOptional()
  riskLevel?: RiskLevel = RiskLevel.MEDIUM;

  @IsOptional()
  @IsBoolean()
  requiresYemeniApproval?: boolean = false;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  yemeniRegulationReference?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  deprecatedAt?: Date;
}

export class PermissionUpdateDto {
  @IsString()
  @MaxLength(100)
  @IsOptional()
  permissionCode?: string;

  @IsString()
  @MaxLength(200)
  @IsOptional()
  permissionName?: string;

  @IsString()
  @MaxLength(200)
  @IsOptional()
  permissionNameArabic?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  descriptionArabic?: string;

  @IsEnum(PermissionCategory)
  @IsOptional()
  permissionCategory?: PermissionCategory;

  @IsEnum(RiskLevel)
  @IsOptional()
  riskLevel?: RiskLevel;

  @IsBoolean()
  @IsOptional()
  requiresYemeniApproval?: boolean;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  yemeniRegulationReference?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  deprecatedAt?: Date;
}

export class PermissionResponseDto {
  @Expose()
  id: string;

  @Expose()
  permissionCode: string;

  @Expose()
  permissionName: string;

  @Expose()
  permissionNameArabic?: string;

  @Expose()
  description?: string;

  @Expose()
  descriptionArabic?: string;

  @Expose()
  permissionCategory: string;

  @Expose()
  riskLevel: string;

  @Expose()
  requiresYemeniApproval: boolean;

  @Expose()
  yemeniRegulationReference?: string;

  @Expose()
  isActive: boolean;

  @Expose()
  deprecatedAt?: Date;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}

// ----------------------------------------------------------------------
// Role Permission Assignment DTOs
// ----------------------------------------------------------------------

export class RolePermissionAssignDto {
  @IsUUID()
  roleId: string;

  @IsUUID()
  permissionId: string;

  @IsOptional()
  @IsUUID()
  grantedByUserId?: string;

  @IsOptional()
  @IsString()
  grantReason?: string;

  @IsEnum(ScopeType)
  @IsOptional()
  scopeType?: ScopeType = ScopeType.GLOBAL;

  @IsOptional()
  @IsUUID()
  scopeId?: string;

  @IsOptional()
  @IsBoolean()
  isInherited?: boolean = false;

  @IsOptional()
  @IsUUID()
  inheritedFromRoleId?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  expiresAt?: Date;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;
}

export class RolePermissionResponseDto {
  @Expose()
  roleId: string;

  @Expose()
  permissionId: string;

  @Expose()
  grantedAt: Date;

  @Expose()
  grantedByUserId?: string;

  @Expose()
  grantReason?: string;

  @Expose()
  scopeType: string;

  @Expose()
  scopeId?: string;

  @Expose()
  isInherited: boolean;

  @Expose()
  inheritedFromRoleId?: string;

  @Expose()
  expiresAt?: Date;

  @Expose()
  isActive: boolean;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}

// ----------------------------------------------------------------------
// User Role Assignment DTOs
// ----------------------------------------------------------------------

export class UserRoleAssignDto {
  @IsUUID()
  userId: string;

  @IsUUID()
  roleId: string;

  @IsOptional()
  @IsUUID()
  assignedByUserId?: string;

  @IsOptional()
  @IsString()
  assignmentReason?: string;

  @IsEnum(ScopeType)
  @IsOptional()
  scopeType?: ScopeType = ScopeType.GLOBAL;

  @IsOptional()
  @IsUUID()
  scopeId?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  expiresAt?: Date;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;

  @IsOptional()
  @IsBoolean()
  requiresApproval?: boolean = false;

  @IsOptional()
  @IsUUID()
  approvedByUserId?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  approvedAt?: Date;

  @IsOptional()
  @IsString()
  approvalNotes?: string;

  @IsOptional()
  @IsBoolean()
  yemeniApprovalRequired?: boolean = false;

  @IsOptional()
  @IsUUID()
  yemeniApprovedByUserId?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  yemeniApprovedAt?: Date;
}

export class UserRoleResponseDto {
  @Expose()
  id: string;

  @Expose()
  userId: string;

  @Expose()
  roleId: string;

  @Expose()
  assignedAt: Date;

  @Expose()
  assignedByUserId?: string;

  @Expose()
  assignmentReason?: string;

  @Expose()
  scopeType: string;

  @Expose()
  scopeId?: string;

  @Expose()
  expiresAt?: Date;

  @Expose()
  isActive: boolean;

  @Expose()
  requiresApproval: boolean;

  @Expose()
  approvedByUserId?: string;

  @Expose()
  approvedAt?: Date;

  @Expose()
  approvalNotes?: string;

  @Expose()
  yemeniApprovalRequired: boolean;

  @Expose()
  yemeniApprovedByUserId?: string;

  @Expose()
  yemeniApprovedAt?: Date;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}

// ----------------------------------------------------------------------
// User Permission Override DTOs
// ----------------------------------------------------------------------

export class UserPermissionAssignDto {
  @IsUUID()
  userId: string;

  @IsUUID()
  permissionId: string;

  @IsOptional()
  @IsUUID()
  grantedByUserId?: string;

  @IsOptional()
  @IsString()
  grantReason?: string;

  @IsEnum(ScopeType)
  @IsOptional()
  scopeType?: ScopeType = ScopeType.GLOBAL;

  @IsOptional()
  @IsUUID()
  scopeId?: string;

  @IsOptional()
  @IsBoolean()
  isAllow?: boolean = true;

  @IsOptional()
  @IsBoolean()
  isDeny?: boolean = false;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1000)
  precedence?: number = 100;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  expiresAt?: Date;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;

  @IsOptional()
  @IsBoolean()
  requiresApproval?: boolean = false;

  @IsOptional()
  @IsUUID()
  approvedByUserId?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  approvedAt?: Date;
}

export class UserPermissionResponseDto {
  @Expose()
  id: string;

  @Expose()
  userId: string;

  @Expose()
  permissionId: string;

  @Expose()
  grantedAt: Date;

  @Expose()
  grantedByUserId?: string;

  @Expose()
  grantReason?: string;

  @Expose()
  scopeType: string;

  @Expose()
  scopeId?: string;

  @Expose()
  isAllow: boolean;

  @Expose()
  isDeny: boolean;

  @Expose()
  precedence: number;

  @Expose()
  expiresAt?: Date;

  @Expose()
  isActive: boolean;

  @Expose()
  requiresApproval: boolean;

  @Expose()
  approvedByUserId?: string;

  @Expose()
  approvedAt?: Date;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}

// ----------------------------------------------------------------------
// User Session DTOs
// ----------------------------------------------------------------------

export class UserSessionResponseDto {
  @Expose()
  id: string;

  @Expose()
  userId: string;

  @Expose()
  deviceId: string;

  @Expose()
  deviceName?: string;

  @Expose()
  deviceType?: string;

  @Expose()
  deviceOs?: string;

  @Expose()
  deviceBrowser?: string;

  @Expose()
  ipAddress: string;

  @Expose()
  ipCountry?: string;

  @Expose()
  ipRegion?: string;

  @Expose()
  ipCity?: string;

  @Expose()
  userAgent: string;

  @Expose()
  issuedAt: Date;

  @Expose()
  accessTokenExpiresAt: Date;

  @Expose()
  refreshTokenExpiresAt: Date;

  @Expose()
  lastActivityAt: Date;

  @Expose()
  isRevoked: boolean;

  @Expose()
  revokedAt?: Date;

  @Expose()
  revocationReason?: string;

  @Expose()
  rotationCount: number;

  @Expose()
  riskScore: number;

  @Expose()
  isSuspicious: boolean;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;

  @Exclude()
  sessionTokenHash?: string;

  @Exclude()
  refreshTokenHash?: string;

  @Exclude()
  deviceFingerprint?: any;
}

// ----------------------------------------------------------------------
// Session Activity DTOs
// ----------------------------------------------------------------------

export class SessionActivityResponseDto {
  @Expose()
  id: string;

  @Expose()
  sessionId: string;

  @Expose()
  userId: string;

  @Expose()
  activityType: string;

  @Expose()
  endpoint?: string;

  @Expose()
  httpMethod?: string;

  @Expose()
  resourceType?: string;

  @Expose()
  resourceId?: string;

  @Expose()
  requestId?: string;

  @Expose()
  requestSizeBytes?: number;

  @Expose()
  responseStatus?: number;

  @Expose()
  responseSizeBytes?: number;

  @Expose()
  responseTimeMs?: number;

  @Expose()
  ipAddress?: string;

  @Expose()
  countryCode?: string;

  @Expose()
  errorCode?: string;

  @Expose()
  errorMessage?: string;

  @Expose()
  occurredAt: Date;

  @Expose()
  createdAt: Date;
}

// ----------------------------------------------------------------------
// Institution DTOs
// ----------------------------------------------------------------------

export class InstitutionCreateDto {
  @IsString()
  @MaxLength(200)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  nameArabic?: string;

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
  description?: string;

  @IsOptional()
  @IsString()
  descriptionArabic?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  contactEmailHash?: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(255)
  securityEmail?: string;

  @IsOptional()
  @IsUrl()
  @MaxLength(500)
  websiteUrl?: string;

  @IsOptional()
  @IsISO31661Alpha2()
  countryCode?: string = 'YE';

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
  address?: string;

  @IsOptional()
  @IsString()
  addressArabic?: string;

  @IsEnum(InstitutionType)
  institutionType: InstitutionType;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  sector?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  subSector?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  yemeniRegistrationNumber?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  yemeniTaxNumber?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  yemeniMinistryAffiliation?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  verificationStatus?: string = 'PENDING';

  @IsOptional()
  @IsObject()
  verificationData?: any;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  verifiedAt?: Date;

  @IsOptional()
  @IsUUID()
  verifiedByUserId?: string;

  @IsOptional()
  @IsString()
  verificationNotes?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  securityMaturityLevel?: string = 'BASIC';

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  complianceFrameworks?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  securityCertifications?: string[];

  @IsOptional()
  @IsBoolean()
  hasBountyProgram?: boolean = false;

  @IsOptional()
  @IsNumber()
  @Min(0)
  minBountyAmount?: number = 50.0;

  @IsOptional()
  @IsNumber()
  @Min(0)
  maxBountyAmount?: number = 10000.0;

  @IsOptional()
  @IsString()
  @MaxLength(3)
  bountyCurrency?: string = 'USD';

  @IsOptional()
  @IsArray()
  @IsEnum(PaymentMethod, { each: true })
  acceptedPaymentMethods?: PaymentMethod[] = [
    PaymentMethod.BANK_TRANSFER_YEMEN,
  ];

  @IsOptional()
  @IsInt()
  @Min(0)
  paymentTermsDays?: number = 30;

  @IsOptional()
  @IsBoolean()
  autoPaymentEnabled?: boolean = false;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  yemeniBankCode?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  yemeniBankAccountHash?: string;

  @IsOptional()
  @IsEnum(InstitutionStatus)
  status?: InstitutionStatus = InstitutionStatus.ACTIVE;

  @IsOptional()
  @IsUUID()
  createdByUserId?: string;
}

export class InstitutionUpdateDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  nameArabic?: string;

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
  description?: string;

  @IsOptional()
  @IsString()
  descriptionArabic?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  contactEmailHash?: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(255)
  securityEmail?: string;

  @IsOptional()
  @IsUrl()
  @MaxLength(500)
  websiteUrl?: string;

  @IsOptional()
  @IsISO31661Alpha2()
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
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  addressArabic?: string;

  @IsOptional()
  @IsEnum(InstitutionType)
  institutionType?: InstitutionType;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  sector?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  subSector?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  yemeniRegistrationNumber?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  yemeniTaxNumber?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  yemeniMinistryAffiliation?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  verificationStatus?: string;

  @IsOptional()
  @IsObject()
  verificationData?: any;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  verifiedAt?: Date;

  @IsOptional()
  @IsUUID()
  verifiedByUserId?: string;

  @IsOptional()
  @IsString()
  verificationNotes?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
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
  @IsBoolean()
  hasBountyProgram?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  minBountyAmount?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  maxBountyAmount?: number;

  @IsOptional()
  @IsString()
  @MaxLength(3)
  bountyCurrency?: string;

  @IsOptional()
  @IsArray()
  @IsEnum(PaymentMethod, { each: true })
  acceptedPaymentMethods?: PaymentMethod[];

  @IsOptional()
  @IsInt()
  @Min(0)
  paymentTermsDays?: number;

  @IsOptional()
  @IsBoolean()
  autoPaymentEnabled?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  yemeniBankCode?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  yemeniBankAccountHash?: string;

  @IsOptional()
  @IsEnum(InstitutionStatus)
  status?: InstitutionStatus;

  @IsOptional()
  @IsUUID()
  lastModifiedByUserId?: string;
}

export class InstitutionResponseDto {
  @Expose()
  id: string;

  @Expose()
  name: string;

  @Expose()
  nameArabic?: string;

  @Expose()
  legalName?: string;

  @Expose()
  legalNameArabic?: string;

  @Expose()
  description?: string;

  @Expose()
  descriptionArabic?: string;

  @Expose()
  securityEmail?: string;

  @Expose()
  websiteUrl?: string;

  @Expose()
  countryCode: string;

  @Expose()
  governorate?: string;

  @Expose()
  city?: string;

  @Expose()
  address?: string;

  @Expose()
  addressArabic?: string;

  @Expose()
  institutionType: string;

  @Expose()
  sector?: string;

  @Expose()
  subSector?: string;

  @Expose()
  yemeniRegistrationNumber?: string;

  @Expose()
  yemeniTaxNumber?: string;

  @Expose()
  yemeniMinistryAffiliation?: string;

  @Expose()
  verificationStatus: string;

  @Expose()
  verifiedAt?: Date;

  @Expose()
  verifiedByUserId?: string;

  @Expose()
  securityMaturityLevel: string;

  @Expose()
  complianceFrameworks?: string[];

  @Expose()
  securityCertifications?: string[];

  @Expose()
  hasBountyProgram: boolean;

  @Expose()
  minBountyAmount: number;

  @Expose()
  maxBountyAmount: number;

  @Expose()
  bountyCurrency: string;

  @Expose()
  acceptedPaymentMethods: string[];

  @Expose()
  paymentTermsDays: number;

  @Expose()
  autoPaymentEnabled: boolean;

  @Expose()
  yemeniBankCode?: string;

  @Expose()
  status: string;

  @Expose()
  totalPrograms: number;

  @Expose()
  totalReports: number;

  @Expose()
  totalBountiesPaid: number;

  @Expose()
  totalYemeniResearchers: number;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;

  @Expose()
  createdByUserId?: string;

  @Exclude()
  contactEmailHash?: string;

  @Exclude()
  yemeniBankAccountHash?: string;
}

// ----------------------------------------------------------------------
// Institution Member DTOs
// ----------------------------------------------------------------------

export class InstitutionMemberCreateDto {
  @IsUUID()
  institutionId: string;

  @IsUUID()
  userId: string;

  @IsEnum(MembershipType)
  @IsOptional()
  membershipType?: MembershipType = MembershipType.MEMBER;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  titleArabic?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  department?: string;

  @IsOptional()
  @IsBoolean()
  canManagePrograms?: boolean = false;

  @IsOptional()
  @IsBoolean()
  canManageMembers?: boolean = false;

  @IsOptional()
  @IsBoolean()
  canViewReports?: boolean = true;

  @IsOptional()
  @IsBoolean()
  canTriageReports?: boolean = false;

  @IsOptional()
  @IsBoolean()
  canPayBounties?: boolean = false;

  @IsOptional()
  @IsBoolean()
  canManageSettings?: boolean = false;

  @IsOptional()
  @IsBoolean()
  requiresYemeniApproval?: boolean = false;

  @IsOptional()
  @IsBoolean()
  yemeniApproved?: boolean = false;

  @IsOptional()
  @IsUUID()
  yemeniApprovedByUserId?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  yemeniApprovedAt?: Date;

  @IsEnum(MembershipStatus)
  @IsOptional()
  membershipStatus?: MembershipStatus = MembershipStatus.PENDING;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  invitationTokenHash?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  invitationSentAt?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  invitationAcceptedAt?: Date;

  @IsOptional()
  @IsUUID()
  invitedByUserId?: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(255)
  invitationEmail?: string;
}

export class InstitutionMemberUpdateDto {
  @IsEnum(MembershipType)
  @IsOptional()
  membershipType?: MembershipType;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  title?: string;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  titleArabic?: string;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  department?: string;

  @IsBoolean()
  @IsOptional()
  canManagePrograms?: boolean;

  @IsBoolean()
  @IsOptional()
  canManageMembers?: boolean;

  @IsBoolean()
  @IsOptional()
  canViewReports?: boolean;

  @IsBoolean()
  @IsOptional()
  canTriageReports?: boolean;

  @IsBoolean()
  @IsOptional()
  canPayBounties?: boolean;

  @IsBoolean()
  @IsOptional()
  canManageSettings?: boolean;

  @IsBoolean()
  @IsOptional()
  requiresYemeniApproval?: boolean;

  @IsBoolean()
  @IsOptional()
  yemeniApproved?: boolean;

  @IsUUID()
  @IsOptional()
  yemeniApprovedByUserId?: string;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  yemeniApprovedAt?: Date;

  @IsEnum(MembershipStatus)
  @IsOptional()
  membershipStatus?: MembershipStatus;

  @IsString()
  @MaxLength(255)
  @IsOptional()
  invitationTokenHash?: string;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  invitationSentAt?: Date;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  invitationAcceptedAt?: Date;

  @IsUUID()
  @IsOptional()
  invitedByUserId?: string;

  @IsEmail()
  @MaxLength(255)
  @IsOptional()
  invitationEmail?: string;
}

export class InstitutionMemberResponseDto {
  @Expose()
  id: string;

  @Expose()
  institutionId: string;

  @Expose()
  userId: string;

  @Expose()
  membershipType: string;

  @Expose()
  title?: string;

  @Expose()
  titleArabic?: string;

  @Expose()
  department?: string;

  @Expose()
  canManagePrograms: boolean;

  @Expose()
  canManageMembers: boolean;

  @Expose()
  canViewReports: boolean;

  @Expose()
  canTriageReports: boolean;

  @Expose()
  canPayBounties: boolean;

  @Expose()
  canManageSettings: boolean;

  @Expose()
  requiresYemeniApproval: boolean;

  @Expose()
  yemeniApproved: boolean;

  @Expose()
  yemeniApprovedByUserId?: string;

  @Expose()
  yemeniApprovedAt?: Date;

  @Expose()
  membershipStatus: string;

  @Expose()
  invitationSentAt?: Date;

  @Expose()
  invitationAcceptedAt?: Date;

  @Expose()
  invitedByUserId?: string;

  @Expose()
  invitationEmail?: string;

  @Expose()
  joinedAt: Date;

  @Expose()
  removedAt?: Date;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}

// ----------------------------------------------------------------------
// Bounty Program DTOs
// ----------------------------------------------------------------------

export class BountyProgramCreateDto {
  @IsUUID()
  institutionId: string;

  @IsString()
  @MaxLength(200)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  nameArabic?: string;

  @IsString()
  @MaxLength(200)
  @Matches(/^[a-z0-9-]+$/, {
    message: 'Slug must contain only lowercase letters, numbers, and hyphens',
  })
  slug: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  descriptionArabic?: string;

  @IsOptional()
  @IsString()
  shortDescription?: string;

  @IsOptional()
  @IsString()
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
  @IsInt()
  @Min(1)
  scopeVersion?: number = 1;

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
  safeHarborPolicy?: boolean = true;

  @IsOptional()
  @IsBoolean()
  yemeniLawsCompliant?: boolean = true;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  applicableYemeniLaws?: string[] = ['Cybercrime Law No. 12/2011'];

  @IsOptional()
  @IsBoolean()
  requiresYemeniResidency?: boolean = false;

  @IsOptional()
  @IsBoolean()
  yemeniMinistryApproval?: boolean = false;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  ministryApprovalReference?: string;

  @IsOptional()
  @IsObject()
  bountyTable?: any;

  @IsOptional()
  @IsString()
  @MaxLength(3)
  currency?: string = 'USD';

  @IsOptional()
  @IsBoolean()
  acceptYemeniRial?: boolean = true;

  @IsOptional()
  @IsNumber()
  @Min(0)
  rialExchangeRate?: number;

  @IsOptional()
  @IsArray()
  @IsEnum(PaymentMethod, { each: true })
  acceptedPaymentMethods?: PaymentMethod[] = [
    PaymentMethod.BANK_TRANSFER_YEMEN,
    PaymentMethod.WESTERN_UNION,
    PaymentMethod.CRYPTO,
    PaymentMethod.YEMENI_MOBILE_WALLET,
  ];

  @IsOptional()
  @IsBoolean()
  requireYemeniBankAccount?: boolean = true;

  @IsOptional()
  @IsBoolean()
  requireTaxDocument?: boolean = false;

  @IsOptional()
  @IsNumber()
  @Min(0)
  taxDocumentThresholdUsd?: number = 1000.0;

  @IsOptional()
  @IsBoolean()
  allowAnonymousReports?: boolean = false;

  @IsOptional()
  @IsBoolean()
  requirePgpEncryption?: boolean = false;

  @IsOptional()
  @IsBoolean()
  requireVpn?: boolean = false;

  @IsOptional()
  @IsBoolean()
  require2faForResearchers?: boolean = true;

  @IsOptional()
  @IsBoolean()
  autoTriageEnabled?: boolean = false;

  @IsOptional()
  @IsEnum(ProgramStatus)
  programStatus?: ProgramStatus = ProgramStatus.DRAFT;

  @IsOptional()
  @IsEnum(ProgramVisibility)
  visibility?: ProgramVisibility = ProgramVisibility.PRIVATE;

  @IsOptional()
  @IsBoolean()
  targetYemeniStudents?: boolean = false;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  targetYemeniUniversities?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  yemeniGovernorateTarget?: string[];

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  startDate?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  endDate?: Date;

  @IsOptional()
  @IsBoolean()
  excludeYemeniHolidays?: boolean = true;

  @IsOptional()
  @IsInt()
  @Min(0)
  holidayGracePeriodDays?: number = 7;

  @IsOptional()
  @IsUUID()
  createdByUserId?: string;
}

export class BountyProgramUpdateDto {
  @IsUUID()
  @IsOptional()
  institutionId?: string;

  @IsString()
  @MaxLength(200)
  @IsOptional()
  name?: string;

  @IsString()
  @MaxLength(200)
  @IsOptional()
  nameArabic?: string;

  @IsString()
  @MaxLength(200)
  @IsOptional()
  slug?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  descriptionArabic?: string;

  @IsString()
  @IsOptional()
  shortDescription?: string;

  @IsString()
  @IsOptional()
  shortDescriptionArabic?: string;

  @IsString()
  @IsOptional()
  scopeDocument?: string;

  @IsString()
  @IsOptional()
  scopeDocumentArabic?: string;

  @IsObject()
  @IsOptional()
  inScopeAssets?: any;

  @IsObject()
  @IsOptional()
  outOfScopeAssets?: any;

  @IsInt()
  @Min(1)
  @IsOptional()
  scopeVersion?: number;

  @IsString()
  @IsOptional()
  rulesOfEngagement?: string;

  @IsString()
  @IsOptional()
  rulesOfEngagementArabic?: string;

  @IsString()
  @IsOptional()
  testingGuidelines?: string;

  @IsString()
  @IsOptional()
  testingGuidelinesArabic?: string;

  @IsString()
  @IsOptional()
  prohibitedActions?: string;

  @IsString()
  @IsOptional()
  prohibitedActionsArabic?: string;

  @IsString()
  @IsOptional()
  legalTerms?: string;

  @IsString()
  @IsOptional()
  legalTermsArabic?: string;

  @IsBoolean()
  @IsOptional()
  safeHarborPolicy?: boolean;

  @IsBoolean()
  @IsOptional()
  yemeniLawsCompliant?: boolean;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  applicableYemeniLaws?: string[];

  @IsBoolean()
  @IsOptional()
  requiresYemeniResidency?: boolean;

  @IsBoolean()
  @IsOptional()
  yemeniMinistryApproval?: boolean;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  ministryApprovalReference?: string;

  @IsObject()
  @IsOptional()
  bountyTable?: any;

  @IsString()
  @MaxLength(3)
  @IsOptional()
  currency?: string;

  @IsBoolean()
  @IsOptional()
  acceptYemeniRial?: boolean;

  @IsNumber()
  @Min(0)
  @IsOptional()
  rialExchangeRate?: number;

  @IsArray()
  @IsEnum(PaymentMethod, { each: true })
  @IsOptional()
  acceptedPaymentMethods?: PaymentMethod[];

  @IsBoolean()
  @IsOptional()
  requireYemeniBankAccount?: boolean;

  @IsBoolean()
  @IsOptional()
  requireTaxDocument?: boolean;

  @IsNumber()
  @Min(0)
  @IsOptional()
  taxDocumentThresholdUsd?: number;

  @IsBoolean()
  @IsOptional()
  allowAnonymousReports?: boolean;

  @IsBoolean()
  @IsOptional()
  requirePgpEncryption?: boolean;

  @IsBoolean()
  @IsOptional()
  requireVpn?: boolean;

  @IsBoolean()
  @IsOptional()
  require2faForResearchers?: boolean;

  @IsBoolean()
  @IsOptional()
  autoTriageEnabled?: boolean;

  @IsEnum(ProgramStatus)
  @IsOptional()
  programStatus?: ProgramStatus;

  @IsEnum(ProgramVisibility)
  @IsOptional()
  visibility?: ProgramVisibility;

  @IsBoolean()
  @IsOptional()
  targetYemeniStudents?: boolean;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  targetYemeniUniversities?: string[];

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  yemeniGovernorateTarget?: string[];

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  startDate?: Date;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  endDate?: Date;

  @IsBoolean()
  @IsOptional()
  excludeYemeniHolidays?: boolean;

  @IsInt()
  @Min(0)
  @IsOptional()
  holidayGracePeriodDays?: number;

  @IsUUID()
  @IsOptional()
  lastModifiedByUserId?: string;
}

export class BountyProgramResponseDto {
  @Expose()
  id: string;

  @Expose()
  institutionId: string;

  @Expose()
  name: string;

  @Expose()
  nameArabic?: string;

  @Expose()
  slug: string;

  @Expose()
  description?: string;

  @Expose()
  descriptionArabic?: string;

  @Expose()
  shortDescription?: string;

  @Expose()
  shortDescriptionArabic?: string;

  @Expose()
  scopeDocument?: string;

  @Expose()
  scopeDocumentArabic?: string;

  @Expose()
  inScopeAssets?: any;

  @Expose()
  outOfScopeAssets?: any;

  @Expose()
  scopeVersion: number;

  @Expose()
  rulesOfEngagement?: string;

  @Expose()
  rulesOfEngagementArabic?: string;

  @Expose()
  testingGuidelines?: string;

  @Expose()
  testingGuidelinesArabic?: string;

  @Expose()
  prohibitedActions?: string;

  @Expose()
  prohibitedActionsArabic?: string;

  @Expose()
  legalTerms?: string;

  @Expose()
  legalTermsArabic?: string;

  @Expose()
  safeHarborPolicy: boolean;

  @Expose()
  yemeniLawsCompliant: boolean;

  @Expose()
  applicableYemeniLaws: string[];

  @Expose()
  requiresYemeniResidency: boolean;

  @Expose()
  yemeniMinistryApproval: boolean;

  @Expose()
  ministryApprovalReference?: string;

  @Expose()
  bountyTable?: any;

  @Expose()
  currency: string;

  @Expose()
  acceptYemeniRial: boolean;

  @Expose()
  rialExchangeRate?: number;

  @Expose()
  acceptedPaymentMethods: string[];

  @Expose()
  requireYemeniBankAccount: boolean;

  @Expose()
  requireTaxDocument: boolean;

  @Expose()
  taxDocumentThresholdUsd: number;

  @Expose()
  allowAnonymousReports: boolean;

  @Expose()
  requirePgpEncryption: boolean;

  @Expose()
  requireVpn: boolean;

  @Expose()
  require2faForResearchers: boolean;

  @Expose()
  autoTriageEnabled: boolean;

  @Expose()
  programStatus: string;

  @Expose()
  visibility: string;

  @Expose()
  targetYemeniStudents: boolean;

  @Expose()
  targetYemeniUniversities?: string[];

  @Expose()
  yemeniGovernorateTarget?: string[];

  @Expose()
  startDate?: Date;

  @Expose()
  endDate?: Date;

  @Expose()
  excludeYemeniHolidays: boolean;

  @Expose()
  holidayGracePeriodDays: number;

  @Expose()
  totalReports: number;

  @Expose()
  totalBountiesPaid: number;

  @Expose()
  averageSeverity?: string;

  @Expose()
  acceptanceRate: number;

  @Expose()
  averageTimeToTriage?: number;

  @Expose()
  averageTimeToResolution?: number;

  @Expose()
  totalYemeniResearchers: number;

  @Expose()
  totalYemeniBountiesPaid: number;

  @Expose()
  yemeniAcceptanceRate: number;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;

  @Expose()
  createdByUserId?: string;

  @Expose()
  lastModifiedByUserId?: string;
}

// ----------------------------------------------------------------------
// Program Access DTOs
// ----------------------------------------------------------------------

export class ProgramAccessCreateDto {
  @IsUUID()
  programId: string;

  @IsOptional()
  @IsUUID()
  userId?: string;

  @IsOptional()
  @IsUUID()
  groupId?: string;

  @IsOptional()
  @IsUUID()
  institutionId?: string;

  @IsString()
  @IsIn(['VIEW', 'SUBMIT', 'REVIEW', 'MANAGE', 'OWNER'])
  accessType: string;

  @IsOptional()
  @IsBoolean()
  requiresYemeniApproval?: boolean = false;

  @IsOptional()
  @IsBoolean()
  yemeniApproved?: boolean = false;

  @IsOptional()
  @IsUUID()
  yemeniApprovedByUserId?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  yemeniApprovedAt?: Date;

  @IsOptional()
  @IsUUID()
  grantedByUserId?: string;

  @IsOptional()
  @IsString()
  grantReason?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  expiresAt?: Date;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;
}

export class ProgramAccessUpdateDto {
  @IsString()
  @IsIn(['VIEW', 'SUBMIT', 'REVIEW', 'MANAGE', 'OWNER'])
  @IsOptional()
  accessType?: string;

  @IsBoolean()
  @IsOptional()
  requiresYemeniApproval?: boolean;

  @IsBoolean()
  @IsOptional()
  yemeniApproved?: boolean;

  @IsUUID()
  @IsOptional()
  yemeniApprovedByUserId?: string;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  yemeniApprovedAt?: Date;

  @IsUUID()
  @IsOptional()
  grantedByUserId?: string;

  @IsString()
  @IsOptional()
  grantReason?: string;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  expiresAt?: Date;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class ProgramAccessResponseDto {
  @Expose()
  id: string;

  @Expose()
  programId: string;

  @Expose()
  userId?: string;

  @Expose()
  groupId?: string;

  @Expose()
  institutionId?: string;

  @Expose()
  accessType: string;

  @Expose()
  requiresYemeniApproval: boolean;

  @Expose()
  yemeniApproved: boolean;

  @Expose()
  yemeniApprovedByUserId?: string;

  @Expose()
  yemeniApprovedAt?: Date;

  @Expose()
  grantedAt: Date;

  @Expose()
  grantedByUserId?: string;

  @Expose()
  grantReason?: string;

  @Expose()
  expiresAt?: Date;

  @Expose()
  isActive: boolean;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}

// ----------------------------------------------------------------------
// Vulnerability Report DTOs
// ----------------------------------------------------------------------

export class VulnerabilityReportCreateDto {
  @IsUUID()
  reporterId: string;

  @IsOptional()
  @IsBoolean()
  isAnonymous?: boolean = false;

  @IsOptional()
  @IsBoolean()
  allowContact?: boolean = true;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  reportSource?: string = 'WEB';

  @IsUUID()
  institutionId: string;

  @IsOptional()
  @IsUUID()
  programId?: string;

  @IsEnum(AssetType)
  assetType: AssetType;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  assetName?: string;

  @IsOptional()
  @IsUrl()
  @MaxLength(1000)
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
  assetTechnology?: string[];

  @IsString()
  @MaxLength(500)
  title: string;

  @IsString()
  @MaxLength(100)
  vulnerabilityType: string;

  @IsOptional()
  @IsInt()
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
  @IsString()
  @MaxLength(20)
  cvssSeverity?: string;

  @IsOptional()
  @IsEnum(CustomSeverity)
  customSeverity?: CustomSeverity = CustomSeverity.MEDIUM;

  @IsOptional()
  @IsString()
  severityOverrideReason?: string;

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
  stepsToReproduce: string;

  @IsOptional()
  @IsString()
  pocDescription?: string;

  @IsOptional()
  @IsArray()
  @IsUrl({}, { each: true })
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
  referencesUrl?: string[];

  @IsOptional()
  @IsEnum(ReportStatus)
  status?: ReportStatus = ReportStatus.NEW;

  @IsOptional()
  @IsUUID()
  assignedToUserId?: string;

  @IsOptional()
  @IsEnum(TriagePriority)
  triagePriority?: TriagePriority = TriagePriority.MEDIUM;

  @IsOptional()
  @IsEnum(DisclosureStatus)
  disclosureStatus?: DisclosureStatus = DisclosureStatus.PRIVATE;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  plannedDisclosureDate?: Date;

  @IsOptional()
  @IsString()
  disclosureNotes?: string;

  @IsOptional()
  @IsBoolean()
  isSensitive?: boolean = false;

  @IsOptional()
  @IsEnum(SensitivityLevel)
  sensitivityLevel?: SensitivityLevel = SensitivityLevel.NORMAL;

  @IsOptional()
  @IsString()
  classificationReason?: string;

  @IsOptional()
  @IsBoolean()
  containsYemeniData?: boolean = false;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  yemeniDataTypes?: string[];

  @IsOptional()
  @IsBoolean()
  requiresYemeniApproval?: boolean = false;

  @IsOptional()
  @IsUUID()
  duplicateOfReportId?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  validationScore?: number = 0;
}

export class VulnerabilityReportUpdateDto {
  @IsOptional()
  @IsBoolean()
  allowContact?: boolean;

  @IsOptional()
  @IsUUID()
  programId?: string;

  @IsOptional()
  @IsEnum(AssetType)
  assetType?: AssetType;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  assetName?: string;

  @IsOptional()
  @IsUrl()
  @MaxLength(1000)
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
  assetTechnology?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(500)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  vulnerabilityType?: string;

  @IsOptional()
  @IsInt()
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
  @IsString()
  @MaxLength(20)
  cvssSeverity?: string;

  @IsOptional()
  @IsEnum(CustomSeverity)
  customSeverity?: CustomSeverity;

  @IsOptional()
  @IsString()
  severityOverrideReason?: string;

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

  @IsOptional()
  @IsString()
  stepsToReproduce?: string;

  @IsOptional()
  @IsString()
  pocDescription?: string;

  @IsOptional()
  @IsArray()
  @IsUrl({}, { each: true })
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
  referencesUrl?: string[];

  @IsOptional()
  @IsEnum(ReportStatus)
  status?: ReportStatus;

  @IsOptional()
  @IsUUID()
  assignedToUserId?: string;

  @IsOptional()
  @IsUUID()
  triagedByUserId?: string;

  @IsOptional()
  @IsEnum(TriagePriority)
  triagePriority?: TriagePriority;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  triagedAt?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  resolvedAt?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  closedAt?: Date;

  @IsOptional()
  @IsEnum(DisclosureStatus)
  disclosureStatus?: DisclosureStatus;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  plannedDisclosureDate?: Date;

  @IsOptional()
  @IsString()
  disclosureNotes?: string;

  @IsOptional()
  @IsBoolean()
  isSensitive?: boolean;

  @IsOptional()
  @IsEnum(SensitivityLevel)
  sensitivityLevel?: SensitivityLevel;

  @IsOptional()
  @IsString()
  classificationReason?: string;

  @IsOptional()
  @IsBoolean()
  containsYemeniData?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  yemeniDataTypes?: string[];

  @IsOptional()
  @IsBoolean()
  requiresYemeniApproval?: boolean;

  @IsOptional()
  @IsBoolean()
  yemeniApproved?: boolean;

  @IsOptional()
  @IsUUID()
  yemeniApprovedByUserId?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  yemeniApprovedAt?: Date;

  @IsOptional()
  @IsUUID()
  duplicateOfReportId?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  validationScore?: number;

  @IsOptional()
  @IsBoolean()
  isValidated?: boolean;

  @IsOptional()
  @IsUUID()
  validatedByUserId?: string;

  @IsOptional()
  @IsUUID()
  lastModifiedByUserId?: string;
}

export class VulnerabilityReportResponseDto {
  @Expose()
  id: string;

  @Expose()
  reportId: string;

  @Expose()
  internalId?: string;

  @Expose()
  reporterId: string;

  @Expose()
  isAnonymous: boolean;

  @Expose()
  allowContact: boolean;

  @Expose()
  reportSource: string;

  @Expose()
  institutionId: string;

  @Expose()
  programId?: string;

  @Expose()
  assetType: string;

  @Expose()
  assetName?: string;

  @Expose()
  assetUrl?: string;

  @Expose()
  assetIp?: string;

  @Expose()
  assetDomain?: string;

  @Expose()
  assetTechnology?: string[];

  @Expose()
  title: string;

  @Expose()
  vulnerabilityType: string;

  @Expose()
  cweId?: number;

  @Expose()
  cvssVector?: string;

  @Expose()
  cvssScore?: number;

  @Expose()
  cvssSeverity?: string;

  @Expose()
  customSeverity: string;

  @Expose()
  severityOverrideReason?: string;

  @Expose()
  impactDescription?: string;

  @Expose()
  attackScenario?: string;

  @Expose()
  businessImpact?: string;

  @Expose()
  technicalImpact?: string;

  @Expose()
  affectedUsersCount?: string;

  @Expose()
  stepsToReproduce: string;

  @Expose()
  pocDescription?: string;

  @Expose()
  screenshotsUrls?: string[];

  @Expose()
  videoUrl?: string;

  @Expose()
  suggestedFix?: string;

  @Expose()
  referencesUrl?: string[];

  @Expose()
  status: string;

  @Expose()
  assignedToUserId?: string;

  @Expose()
  triagedByUserId?: string;

  @Expose()
  triagePriority: string;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;

  @Expose()
  triagedAt?: Date;

  @Expose()
  resolvedAt?: Date;

  @Expose()
  closedAt?: Date;

  @Expose()
  disclosureStatus: string;

  @Expose()
  plannedDisclosureDate?: Date;

  @Expose()
  disclosureNotes?: string;

  @Expose()
  viewCount: number;

  @Expose()
  commentCount: number;

  @Expose()
  attachmentCount: number;

  @Expose()
  lastViewedAt?: Date;

  @Expose()
  isSensitive: boolean;

  @Expose()
  sensitivityLevel: string;

  @Expose()
  classificationReason?: string;

  @Expose()
  containsYemeniData: boolean;

  @Expose()
  yemeniDataTypes?: string[];

  @Expose()
  requiresYemeniApproval: boolean;

  @Expose()
  yemeniApproved: boolean;

  @Expose()
  yemeniApprovedByUserId?: string;

  @Expose()
  yemeniApprovedAt?: Date;

  @Expose()
  duplicateOfReportId?: string;

  @Expose()
  duplicateCount: number;

  @Expose()
  validationScore: number;

  @Expose()
  isValidated: boolean;

  @Expose()
  validatedByUserId?: string;

  @Expose()
  lastModifiedByUserId?: string;
}

// ----------------------------------------------------------------------
// Report Comment DTOs
// ----------------------------------------------------------------------

export class ReportCommentCreateDto {
  @IsUUID()
  reportId: string;

  @IsUUID()
  userId: string;

  @IsOptional()
  @IsUUID()
  parentCommentId?: string;

  @IsString()
  @MinLength(1)
  @MaxLength(10000)
  content: string;

  @IsOptional()
  @IsString()
  contentHtml?: string;

  @IsEnum(CommentType)
  @IsOptional()
  commentType?: CommentType = CommentType.PUBLIC;

  @IsOptional()
  @IsBoolean()
  isMarkdown?: boolean = true;

  @IsOptional()
  @IsObject()
  attachments?: any;

  @IsOptional()
  @IsArray()
  // @IsUUID({ each: true })
  mentionedUsers?: string[];

  @IsOptional()
  @IsArray()
  // @IsUUID({ each: true })
  mentionedTeams?: string[];

  @IsOptional()
  @IsEnum(ModerationStatus)
  moderationStatus?: ModerationStatus = ModerationStatus.APPROVED;

  @IsOptional()
  @IsUUID()
  moderatedByUserId?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  moderatedAt?: Date;

  @IsOptional()
  @IsString()
  moderationReason?: string;

  @IsOptional()
  @IsBoolean()
  containsYemeniData?: boolean = false;

  @IsOptional()
  @IsBoolean()
  requiresYemeniReview?: boolean = false;

  @IsOptional()
  @IsBoolean()
  yemeniReviewed?: boolean = false;
}

export class ReportCommentUpdateDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(10000)
  content?: string;

  @IsOptional()
  @IsString()
  contentHtml?: string;

  @IsOptional()
  @IsEnum(CommentType)
  commentType?: CommentType;

  @IsOptional()
  @IsBoolean()
  isMarkdown?: boolean;

  @IsOptional()
  @IsObject()
  attachments?: any;

  @IsOptional()
  @IsArray()
  // @IsUUID({ each: true })
  mentionedUsers?: string[];

  @IsOptional()
  @IsArray()
  // @IsUUID({ each: true })
  mentionedTeams?: string[];

  @IsOptional()
  @IsEnum(ModerationStatus)
  moderationStatus?: ModerationStatus;

  @IsOptional()
  @IsUUID()
  moderatedByUserId?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  moderatedAt?: Date;

  @IsOptional()
  @IsString()
  moderationReason?: string;

  @IsOptional()
  @IsBoolean()
  containsYemeniData?: boolean;

  @IsOptional()
  @IsBoolean()
  requiresYemeniReview?: boolean;

  @IsOptional()
  @IsBoolean()
  yemeniReviewed?: boolean;

  @IsOptional()
  @IsString()
  editReason?: string;
}

export class ReportCommentResponseDto {
  @Expose()
  id: string;

  @Expose()
  reportId: string;

  @Expose()
  userId: string;

  @Expose()
  parentCommentId?: string;

  @Expose()
  content: string;

  @Expose()
  contentHtml?: string;

  @Expose()
  commentType: string;

  @Expose()
  isMarkdown: boolean;

  @Expose()
  attachments?: any;

  @Expose()
  mentionedUsers?: string[];

  @Expose()
  mentionedTeams?: string[];

  @Expose()
  moderationStatus: string;

  @Expose()
  moderatedByUserId?: string;

  @Expose()
  moderatedAt?: Date;

  @Expose()
  moderationReason?: string;

  @Expose()
  edited: boolean;

  @Expose()
  editHistory?: any;

  @Expose()
  editReason?: string;

  @Expose()
  lastEditedAt?: Date;

  @Expose()
  reactions: any;

  @Expose()
  containsYemeniData: boolean;

  @Expose()
  requiresYemeniReview: boolean;

  @Expose()
  yemeniReviewed: boolean;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}

// ----------------------------------------------------------------------
// Report Attachment DTOs
// ----------------------------------------------------------------------

export class ReportAttachmentCreateDto {
  @IsUUID()
  reportId: string;

  @IsOptional()
  @IsUUID()
  commentId?: string;

  @IsString()
  @MaxLength(500)
  fileName: string;

  @IsString()
  @MaxLength(500)
  originalName: string;

  @IsInt()
  @Min(1)
  @Max(104857600) // 100MB
  fileSizeBytes: number;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  mimeType?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  fileExtension?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  storageProvider?: string = 'S3';

  @IsOptional()
  @IsString()
  @MaxLength(255)
  storageBucket?: string;

  @IsString()
  @MaxLength(500)
  storageKey: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  storageRegion?: string;

  @IsOptional()
  @IsUrl()
  storageUrl?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  storageUrlExpiresAt?: Date;

  @IsString()
  @MaxLength(64)
  hashSha256: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  hashMd5?: string;

  @IsOptional()
  @IsBoolean()
  isMalwareScanned?: boolean = false;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  malwareScanResult?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  malwareScanDate?: Date;

  @IsOptional()
  @IsObject()
  virusTotalReport?: any;

  @IsOptional()
  @IsBoolean()
  containsPii?: boolean = false;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  piiTypes?: string[];

  @IsOptional()
  @IsBoolean()
  containsSecrets?: boolean = false;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  secretTypes?: string[];

  @IsOptional()
  @IsBoolean()
  containsYemeniData?: boolean = false;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  yemeniDataTypes?: string[];

  @IsOptional()
  @IsBoolean()
  requiresYemeniApproval?: boolean = false;

  @IsOptional()
  @IsString()
  @IsIn(['PRIVATE', 'INTERNAL', 'PUBLIC'])
  accessLevel?: string = 'PRIVATE';

  @IsUUID()
  uploadedByUserId: string;

  @IsOptional()
  @IsString()
  description?: string;
}

export class ReportAttachmentUpdateDto {
  @IsOptional()
  @IsUUID()
  commentId?: string;

  @IsOptional()
  @IsBoolean()
  isMalwareScanned?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  malwareScanResult?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  malwareScanDate?: Date;

  @IsOptional()
  @IsObject()
  virusTotalReport?: any;

  @IsOptional()
  @IsBoolean()
  containsPii?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  piiTypes?: string[];

  @IsOptional()
  @IsBoolean()
  containsSecrets?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  secretTypes?: string[];

  @IsOptional()
  @IsBoolean()
  containsYemeniData?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  yemeniDataTypes?: string[];

  @IsOptional()
  @IsBoolean()
  requiresYemeniApproval?: boolean;

  @IsOptional()
  @IsString()
  @IsIn(['PRIVATE', 'INTERNAL', 'PUBLIC'])
  accessLevel?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  isDeleted?: boolean;
}

export class ReportAttachmentResponseDto {
  @Expose()
  id: string;

  @Expose()
  reportId: string;

  @Expose()
  commentId?: string;

  @Expose()
  fileName: string;

  @Expose()
  originalName: string;

  @Expose()
  fileSizeBytes: number;

  @Expose()
  mimeType?: string;

  @Expose()
  fileExtension?: string;

  @Expose()
  storageProvider: string;

  @Expose()
  storageBucket?: string;

  @Expose()
  storageKey: string;

  @Expose()
  storageRegion?: string;

  @Expose()
  storageUrl?: string;

  @Expose()
  storageUrlExpiresAt?: Date;

  @Expose()
  hashSha256: string;

  @Expose()
  hashMd5?: string;

  @Expose()
  isMalwareScanned: boolean;

  @Expose()
  malwareScanResult?: string;

  @Expose()
  malwareScanDate?: Date;

  @Expose()
  virusTotalReport?: any;

  @Expose()
  containsPii: boolean;

  @Expose()
  piiTypes?: string[];

  @Expose()
  containsSecrets: boolean;

  @Expose()
  secretTypes?: string[];

  @Expose()
  containsYemeniData: boolean;

  @Expose()
  yemeniDataTypes?: string[];

  @Expose()
  requiresYemeniApproval: boolean;

  @Expose()
  accessLevel: string;

  @Expose()
  uploadedByUserId: string;

  @Expose()
  uploadedAt: Date;

  @Expose()
  description?: string;

  @Expose()
  isDeleted: boolean;

  @Expose()
  deletedAt?: Date;
}

// ----------------------------------------------------------------------
// Bounty DTOs
// ----------------------------------------------------------------------

export class BountyCreateDto {
  @IsUUID()
  reportId: string;

  @IsNumber()
  @Min(0)
  baseAmount: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  bonusAmount?: number = 0.0;

  @IsOptional()
  @IsString()
  @MaxLength(3)
  currency?: string = 'USD';

  @IsOptional()
  @IsNumber()
  @Min(0)
  yemeniRialAmount?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  exchangeRate?: number;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  exchangeRateDate?: Date;

  @IsOptional()
  @IsEnum(BountyStatus)
  bountyStatus?: BountyStatus = BountyStatus.PENDING;

  @IsOptional()
  @IsUUID()
  approvedByUserId?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  approvedAt?: Date;

  @IsOptional()
  @IsString()
  approvalNotes?: string;

  @IsOptional()
  @IsBoolean()
  yemeniComplianceApproved?: boolean = false;

  @IsOptional()
  @IsUUID()
  yemeniComplianceOfficerId?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  yemeniComplianceApprovedAt?: Date;

  @IsOptional()
  @IsString()
  yemeniComplianceNotes?: string;

  @IsOptional()
  @IsUUID()
  rejectedByUserId?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  rejectedAt?: Date;

  @IsOptional()
  @IsString()
  rejectionReason?: string;

  @IsOptional()
  @IsEnum(PaymentMethod)
  paymentMethod?: PaymentMethod;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  paymentReference?: string;

  @IsOptional()
  @IsUUID()
  paidByUserId?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  paidAt?: Date;

  @IsOptional()
  @IsUrl()
  paymentProofUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  transactionId?: string;
}

export class BountyUpdateDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  baseAmount?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  bonusAmount?: number;

  @IsOptional()
  @IsString()
  @MaxLength(3)
  currency?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  yemeniRialAmount?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  exchangeRate?: number;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  exchangeRateDate?: Date;

  @IsOptional()
  @IsEnum(BountyStatus)
  bountyStatus?: BountyStatus;

  @IsOptional()
  @IsUUID()
  approvedByUserId?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  approvedAt?: Date;

  @IsOptional()
  @IsString()
  approvalNotes?: string;

  @IsOptional()
  @IsBoolean()
  yemeniComplianceApproved?: boolean;

  @IsOptional()
  @IsUUID()
  yemeniComplianceOfficerId?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  yemeniComplianceApprovedAt?: Date;

  @IsOptional()
  @IsString()
  yemeniComplianceNotes?: string;

  @IsOptional()
  @IsUUID()
  rejectedByUserId?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  rejectedAt?: Date;

  @IsOptional()
  @IsString()
  rejectionReason?: string;

  @IsOptional()
  @IsEnum(PaymentMethod)
  paymentMethod?: PaymentMethod;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  paymentReference?: string;

  @IsOptional()
  @IsUUID()
  paidByUserId?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  paidAt?: Date;

  @IsOptional()
  @IsUrl()
  paymentProofUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  transactionId?: string;
}

export class BountyResponseDto {
  @Expose()
  id: string;

  @Expose()
  reportId: string;

  @Expose()
  baseAmount: number;

  @Expose()
  bonusAmount: number;

  @Expose()
  totalAmount: number;

  @Expose()
  currency: string;

  @Expose()
  yemeniRialAmount?: number;

  @Expose()
  exchangeRate?: number;

  @Expose()
  exchangeRateDate?: Date;

  @Expose()
  bountyStatus: string;

  @Expose()
  approvedByUserId?: string;

  @Expose()
  approvedAt?: Date;

  @Expose()
  approvalNotes?: string;

  @Expose()
  yemeniComplianceApproved: boolean;

  @Expose()
  yemeniComplianceOfficerId?: string;

  @Expose()
  yemeniComplianceApprovedAt?: Date;

  @Expose()
  yemeniComplianceNotes?: string;

  @Expose()
  rejectedByUserId?: string;

  @Expose()
  rejectedAt?: Date;

  @Expose()
  rejectionReason?: string;

  @Expose()
  paymentMethod?: string;

  @Expose()
  paymentReference?: string;

  @Expose()
  paidByUserId?: string;

  @Expose()
  paidAt?: Date;

  @Expose()
  paymentProofUrl?: string;

  @Expose()
  transactionId?: string;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}

// ----------------------------------------------------------------------
// Bounty Payment DTOs
// ----------------------------------------------------------------------

export class BountyPaymentCreateDto {
  @IsUUID()
  bountyId: string;

  @IsUUID()
  hackerId: string;

  @IsUUID()
  institutionId: string;

  @IsNumber()
  @Min(0)
  requestedAmount: number;

  @IsOptional()
  @IsString()
  @MaxLength(3)
  requestedCurrency?: string = 'USD';

  @IsOptional()
  @IsNumber()
  @Min(0)
  approvedAmount?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  paidAmount?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  exchangeRate?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  yemeniRialAmount?: number;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  exchangeRateDate?: Date;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  exchangeRateProvider?: string;

  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  paymentProvider?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  yemeniBankTransactionRef?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  yemeniCentralBankRef?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  westernUnionMtcnHash?: string;

  @IsOptional()
  @IsBoolean()
  yemeniTaxDeducted?: boolean = false;

  @IsOptional()
  @IsNumber()
  @Min(0)
  taxAmount?: number = 0.0;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  taxPercentage?: number = 0.0;

  @IsOptional()
  @IsUrl()
  taxCertificateUrl?: string;

  @IsOptional()
  @IsBoolean()
  centralBankApprovalObtained?: boolean = false;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  centralBankApprovalRef?: string;

  @IsOptional()
  @IsBoolean()
  reportedToYemeniAuthorities?: boolean = false;

  @IsOptional()
  @IsUUID()
  regulatoryReportId?: string;

  @IsOptional()
  @IsBoolean()
  yemeniSanctionsCheckPassed?: boolean;

  @IsOptional()
  @IsBoolean()
  yemeniPepCheckPassed?: boolean;

  @IsOptional()
  @IsBoolean()
  yemeniAmlCheckPassed?: boolean;

  @IsOptional()
  @IsEnum(PaymentStatus)
  paymentStatus?: PaymentStatus = PaymentStatus.DRAFT;

  @IsOptional()
  @IsString()
  yemeniHoldReason?: string;

  @IsOptional()
  @IsString()
  yemeniComplianceNotes?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  yemeniComplianceCheckAt?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  processedAt?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  completedAt?: Date;

  @IsOptional()
  @IsInt()
  @Min(0)
  yemeniBusinessDaysTaken?: number;

  @IsOptional()
  @IsString()
  internalNotes?: string;

  @IsOptional()
  @IsString()
  hackerNotes?: string;

  @IsOptional()
  @IsUUID()
  yemeniComplianceOfficerId?: string;

  @IsOptional()
  @IsUUID()
  yemeniAuditorId?: string;
}

export class BountyPaymentUpdateDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  requestedAmount?: number;

  @IsOptional()
  @IsString()
  @MaxLength(3)
  requestedCurrency?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  approvedAmount?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  paidAmount?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  exchangeRate?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  yemeniRialAmount?: number;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  exchangeRateDate?: Date;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  exchangeRateProvider?: string;

  @IsOptional()
  @IsEnum(PaymentMethod)
  paymentMethod?: PaymentMethod;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  paymentProvider?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  yemeniBankTransactionRef?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  yemeniCentralBankRef?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  westernUnionMtcnHash?: string;

  @IsOptional()
  @IsBoolean()
  yemeniTaxDeducted?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  taxAmount?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  taxPercentage?: number;

  @IsOptional()
  @IsUrl()
  taxCertificateUrl?: string;

  @IsOptional()
  @IsBoolean()
  centralBankApprovalObtained?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  centralBankApprovalRef?: string;

  @IsOptional()
  @IsBoolean()
  reportedToYemeniAuthorities?: boolean;

  @IsOptional()
  @IsUUID()
  regulatoryReportId?: string;

  @IsOptional()
  @IsBoolean()
  yemeniSanctionsCheckPassed?: boolean;

  @IsOptional()
  @IsBoolean()
  yemeniPepCheckPassed?: boolean;

  @IsOptional()
  @IsBoolean()
  yemeniAmlCheckPassed?: boolean;

  @IsOptional()
  @IsEnum(PaymentStatus)
  paymentStatus?: PaymentStatus;

  @IsOptional()
  @IsString()
  yemeniHoldReason?: string;

  @IsOptional()
  @IsString()
  yemeniComplianceNotes?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  yemeniComplianceCheckAt?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  approvedAt?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  processedAt?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  completedAt?: Date;

  @IsOptional()
  @IsInt()
  @Min(0)
  yemeniBusinessDaysTaken?: number;

  @IsOptional()
  @IsString()
  internalNotes?: string;

  @IsOptional()
  @IsString()
  hackerNotes?: string;

  @IsOptional()
  @IsUUID()
  yemeniComplianceOfficerId?: string;

  @IsOptional()
  @IsUUID()
  yemeniAuditorId?: string;
}

export class BountyPaymentResponseDto {
  @Expose()
  id: string;

  @Expose()
  bountyId: string;

  @Expose()
  hackerId: string;

  @Expose()
  institutionId: string;

  @Expose()
  requestedAmount: number;

  @Expose()
  requestedCurrency: string;

  @Expose()
  approvedAmount?: number;

  @Expose()
  paidAmount?: number;

  @Expose()
  exchangeRate?: number;

  @Expose()
  yemeniRialAmount?: number;

  @Expose()
  exchangeRateDate?: Date;

  @Expose()
  exchangeRateProvider?: string;

  @Expose()
  paymentMethod: string;

  @Expose()
  paymentProvider?: string;

  @Expose()
  yemeniBankTransactionRef?: string;

  @Expose()
  yemeniCentralBankRef?: string;

  @Expose()
  yemeniTaxDeducted: boolean;

  @Expose()
  taxAmount: number;

  @Expose()
  taxPercentage: number;

  @Expose()
  taxCertificateUrl?: string;

  @Expose()
  centralBankApprovalObtained: boolean;

  @Expose()
  centralBankApprovalRef?: string;

  @Expose()
  reportedToYemeniAuthorities: boolean;

  @Expose()
  regulatoryReportId?: string;

  @Expose()
  yemeniSanctionsCheckPassed?: boolean;

  @Expose()
  yemeniPepCheckPassed?: boolean;

  @Expose()
  yemeniAmlCheckPassed?: boolean;

  @Expose()
  paymentStatus: string;

  @Expose()
  yemeniHoldReason?: string;

  @Expose()
  yemeniComplianceNotes?: string;

  @Expose()
  requestedAt: Date;

  @Expose()
  yemeniComplianceCheckAt?: Date;

  @Expose()
  approvedAt?: Date;

  @Expose()
  processedAt?: Date;

  @Expose()
  completedAt?: Date;

  @Expose()
  yemeniBusinessDaysTaken?: number;

  @Expose()
  internalNotes?: string;

  @Expose()
  hackerNotes?: string;

  @Expose()
  yemeniComplianceOfficerId?: string;

  @Expose()
  yemeniAuditorId?: string;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}

// ----------------------------------------------------------------------
// Security Event DTOs
// ----------------------------------------------------------------------

export class SecurityEventCreateDto {
  @IsString()
  @MaxLength(100)
  eventType: string;

  @IsEnum(EventCategory)
  eventCategory: EventCategory;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  eventSubtype?: string;

  @IsEnum(EventSeverity)
  @IsOptional()
  severity?: EventSeverity = EventSeverity.MEDIUM;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  confidenceScore?: number = 1.0;

  @IsOptional()
  @IsIP()
  sourceIp?: string;

  @IsOptional()
  @IsISO31661Alpha2()
  sourceCountry?: string;

  @IsOptional()
  @IsString()
  sourceUserAgent?: string;

  @IsOptional()
  @IsUUID()
  userId?: string;

  @IsOptional()
  @IsUUID()
  sessionId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  affectedResource?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  affectedEndpoint?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  affectedEntityType?: string;

  @IsOptional()
  @IsUUID()
  affectedEntityId?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsObject()
  rawEvent?: any;

  @IsOptional()
  @IsObject()
  normalizedEvent?: any;

  @IsOptional()
  @IsObject()
  indicatorsOfCompromise?: any;

  @IsOptional()
  @IsBoolean()
  involvesYemeniData?: boolean = false;

  @IsOptional()
  @IsBoolean()
  requiresYemeniReporting?: boolean = false;

  @IsOptional()
  @IsBoolean()
  yemeniReportSubmitted?: boolean = false;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  actionTaken?: string;

  @IsOptional()
  @IsBoolean()
  automatedResponse?: boolean = false;

  @IsOptional()
  @IsObject()
  responseDetails?: any;

  @IsOptional()
  @IsEnum(SecurityEventStatus)
  status?: SecurityEventStatus = SecurityEventStatus.OPEN;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  resolvedAt?: Date;

  @IsOptional()
  @IsUUID()
  resolvedByUserId?: string;

  @IsOptional()
  @IsString()
  resolutionNotes?: string;

  @IsOptional()
  @IsBoolean()
  alertSent?: boolean = false;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  alertSentAt?: Date;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  alertChannels?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  alertRecipients?: string[];
}

export class SecurityEventUpdateDto {
  @IsOptional()
  @IsEnum(EventSeverity)
  severity?: EventSeverity;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  confidenceScore?: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  affectedResource?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  affectedEndpoint?: string;

  @IsOptional()
  @IsUUID()
  userId?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsObject()
  rawEvent?: any;

  @IsOptional()
  @IsObject()
  normalizedEvent?: any;

  @IsOptional()
  @IsObject()
  indicatorsOfCompromise?: any;

  @IsOptional()
  @IsBoolean()
  involvesYemeniData?: boolean;

  @IsOptional()
  @IsBoolean()
  requiresYemeniReporting?: boolean;

  @IsOptional()
  @IsBoolean()
  yemeniReportSubmitted?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  actionTaken?: string;

  @IsOptional()
  @IsBoolean()
  automatedResponse?: boolean;

  @IsOptional()
  @IsObject()
  responseDetails?: any;

  @IsOptional()
  @IsEnum(SecurityEventStatus)
  status?: SecurityEventStatus;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  resolvedAt?: Date;

  @IsOptional()
  @IsUUID()
  resolvedByUserId?: string;

  @IsOptional()
  @IsString()
  resolutionNotes?: string;

  @IsOptional()
  @IsBoolean()
  alertSent?: boolean;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  alertSentAt?: Date;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  alertChannels?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  alertRecipients?: string[];
}

export class SecurityEventResponseDto {
  @Expose()
  id: string;

  @Expose()
  eventType: string;

  @Expose()
  eventCategory: string;

  @Expose()
  eventSubtype?: string;

  @Expose()
  severity: string;

  @Expose()
  confidenceScore: number;

  @Expose()
  sourceIp?: string;

  @Expose()
  sourceCountry?: string;

  @Expose()
  sourceUserAgent?: string;

  @Expose()
  userId?: string;

  @Expose()
  sessionId?: string;

  @Expose()
  affectedResource?: string;

  @Expose()
  affectedEndpoint?: string;

  @Expose()
  affectedEntityType?: string;

  @Expose()
  affectedEntityId?: string;

  @Expose()
  description?: string;

  @Expose()
  rawEvent?: any;

  @Expose()
  normalizedEvent?: any;

  @Expose()
  indicatorsOfCompromise?: any;

  @Expose()
  involvesYemeniData: boolean;

  @Expose()
  requiresYemeniReporting: boolean;

  @Expose()
  yemeniReportSubmitted: boolean;

  @Expose()
  actionTaken?: string;

  @Expose()
  automatedResponse: boolean;

  @Expose()
  responseDetails?: any;

  @Expose()
  status: string;

  @Expose()
  resolvedAt?: Date;

  @Expose()
  resolvedByUserId?: string;

  @Expose()
  resolutionNotes?: string;

  @Expose()
  alertSent: boolean;

  @Expose()
  alertSentAt?: Date;

  @Expose()
  alertChannels?: string[];

  @Expose()
  alertRecipients?: string[];

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}

// ----------------------------------------------------------------------
// Notification Template DTOs
// ----------------------------------------------------------------------

export class NotificationTemplateCreateDto {
  @IsString()
  @MaxLength(100)
  templateKey: string;

  @IsString()
  @MaxLength(200)
  templateName: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  templateNameArabic?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  descriptionArabic?: string;

  @IsOptional()
  @IsString()
  subjectTemplate?: string;

  @IsOptional()
  @IsString()
  subjectTemplateArabic?: string;

  @IsString()
  bodyTemplate: string;

  @IsOptional()
  @IsString()
  bodyTemplateArabic?: string;

  @IsOptional()
  @IsString()
  bodyHtmlTemplate?: string;

  @IsOptional()
  @IsString()
  bodyHtmlTemplateArabic?: string;

  @IsOptional()
  @IsArray()
  @IsEnum(NotificationChannel, { each: true })
  channels?: NotificationChannel[] = [NotificationChannel.IN_APP];

  @IsOptional()
  @IsString()
  @MaxLength(50)
  category?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  subcategory?: string;

  @IsOptional()
  @IsBoolean()
  forYemeniUsersOnly?: boolean = false;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  yemeniGovernorates?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  yemeniInstitutionTypes?: string[];

  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;

  @IsOptional()
  @IsInt()
  @Min(1)
  version?: number = 1;
}

export class NotificationTemplateUpdateDto {
  @IsString()
  @MaxLength(200)
  @IsOptional()
  templateName?: string;

  @IsString()
  @MaxLength(200)
  @IsOptional()
  templateNameArabic?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  descriptionArabic?: string;

  @IsString()
  @IsOptional()
  subjectTemplate?: string;

  @IsString()
  @IsOptional()
  subjectTemplateArabic?: string;

  @IsString()
  @IsOptional()
  bodyTemplate?: string;

  @IsString()
  @IsOptional()
  bodyTemplateArabic?: string;

  @IsString()
  @IsOptional()
  bodyHtmlTemplate?: string;

  @IsString()
  @IsOptional()
  bodyHtmlTemplateArabic?: string;

  @IsArray()
  @IsEnum(NotificationChannel, { each: true })
  @IsOptional()
  channels?: NotificationChannel[];

  @IsString()
  @MaxLength(50)
  @IsOptional()
  category?: string;

  @IsString()
  @MaxLength(50)
  @IsOptional()
  subcategory?: string;

  @IsBoolean()
  @IsOptional()
  forYemeniUsersOnly?: boolean;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  yemeniGovernorates?: string[];

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  yemeniInstitutionTypes?: string[];

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsInt()
  @Min(1)
  @IsOptional()
  version?: number;
}

export class NotificationTemplateResponseDto {
  @Expose()
  id: string;

  @Expose()
  templateKey: string;

  @Expose()
  templateName: string;

  @Expose()
  templateNameArabic?: string;

  @Expose()
  description?: string;

  @Expose()
  descriptionArabic?: string;

  @Expose()
  subjectTemplate?: string;

  @Expose()
  subjectTemplateArabic?: string;

  @Expose()
  bodyTemplate: string;

  @Expose()
  bodyTemplateArabic?: string;

  @Expose()
  bodyHtmlTemplate?: string;

  @Expose()
  bodyHtmlTemplateArabic?: string;

  @Expose()
  channels: string[];

  @Expose()
  category?: string;

  @Expose()
  subcategory?: string;

  @Expose()
  forYemeniUsersOnly: boolean;

  @Expose()
  yemeniGovernorates?: string[];

  @Expose()
  yemeniInstitutionTypes?: string[];

  @Expose()
  isActive: boolean;

  @Expose()
  version: number;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}

// ----------------------------------------------------------------------
// Notification DTOs
// ----------------------------------------------------------------------

export class NotificationCreateDto {
  @IsUUID()
  userId: string;

  @IsString()
  @MaxLength(100)
  templateKey: string;

  @IsString()
  @MaxLength(500)
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  titleArabic?: string;

  @IsString()
  message: string;

  @IsOptional()
  @IsString()
  messageArabic?: string;

  @IsOptional()
  @IsString()
  messageHtml?: string;

  @IsOptional()
  @IsString()
  messageHtmlArabic?: string;

  @IsOptional()
  @IsObject()
  data?: any;

  @IsOptional()
  @IsArray()
  @IsEnum(NotificationChannel, { each: true })
  channelsSent?: NotificationChannel[] = [];

  @IsOptional()
  @IsObject()
  channelStatus?: any = {};

  @IsOptional()
  @IsBoolean()
  isRead?: boolean = false;

  @IsOptional()
  @IsBoolean()
  isArchived?: boolean = false;

  @IsOptional()
  @IsBoolean()
  isActionable?: boolean = false;

  @IsOptional()
  @IsUrl()
  @MaxLength(500)
  actionUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  actionLabel?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  actionLabelArabic?: string;

  @IsEnum(NotificationPriority)
  @IsOptional()
  priority?: NotificationPriority = NotificationPriority.NORMAL;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  deliveredAt?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  readAt?: Date;

  @IsOptional()
  @IsBoolean()
  requiresYemeniApproval?: boolean = false;

  @IsOptional()
  @IsBoolean()
  yemeniApproved?: boolean = false;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  expiresAt?: Date;
}

export class NotificationUpdateDto {
  @IsOptional()
  @IsBoolean()
  isRead?: boolean;

  @IsOptional()
  @IsBoolean()
  isArchived?: boolean;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  readAt?: Date;

  @IsOptional()
  @IsObject()
  channelStatus?: any;
}

export class NotificationResponseDto {
  @Expose()
  id: string;

  @Expose()
  userId: string;

  @Expose()
  templateKey: string;

  @Expose()
  title: string;

  @Expose()
  titleArabic?: string;

  @Expose()
  message: string;

  @Expose()
  messageArabic?: string;

  @Expose()
  messageHtml?: string;

  @Expose()
  messageHtmlArabic?: string;

  @Expose()
  data?: any;

  @Expose()
  channelsSent: string[];

  @Expose()
  channelStatus: any;

  @Expose()
  isRead: boolean;

  @Expose()
  isArchived: boolean;

  @Expose()
  isActionable: boolean;

  @Expose()
  actionUrl?: string;

  @Expose()
  actionLabel?: string;

  @Expose()
  actionLabelArabic?: string;

  @Expose()
  priority: string;

  @Expose()
  sentAt: Date;

  @Expose()
  deliveredAt?: Date;

  @Expose()
  readAt?: Date;

  @Expose()
  requiresYemeniApproval: boolean;

  @Expose()
  yemeniApproved: boolean;

  @Expose()
  expiresAt?: Date;

  @Expose()
  createdAt: Date;
}

// ----------------------------------------------------------------------
// User Notification Settings DTOs
// ----------------------------------------------------------------------

export class UserNotificationSettingsUpdateDto {
  @IsOptional()
  @IsBoolean()
  emailEnabled?: boolean;

  @IsOptional()
  @IsBoolean()
  smsEnabled?: boolean;

  @IsOptional()
  @IsBoolean()
  telegramEnabled?: boolean;

  @IsOptional()
  @IsBoolean()
  inAppEnabled?: boolean;

  @IsOptional()
  @IsBoolean()
  webhookEnabled?: boolean;

  @IsOptional()
  @IsObject()
  categories?: any;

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
  quietHoursEnabled?: boolean;

  @IsOptional()
  @IsBoolean()
  pauseOnYemeniHolidays?: boolean;

  @IsOptional()
  @IsInt()
  @Min(1)
  maxDailyEmails?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  maxDailySms?: number;
}

export class UserNotificationSettingsResponseDto {
  @Expose()
  userId: string;

  @Expose()
  emailEnabled: boolean;

  @Expose()
  smsEnabled: boolean;

  @Expose()
  telegramEnabled: boolean;

  @Expose()
  inAppEnabled: boolean;

  @Expose()
  webhookEnabled: boolean;

  @Expose()
  categories: any;

  @Expose()
  quietHoursStart: string;

  @Expose()
  quietHoursEnd: string;

  @Expose()
  quietHoursEnabled: boolean;

  @Expose()
  pauseOnYemeniHolidays: boolean;

  @Expose()
  maxDailyEmails: number;

  @Expose()
  maxDailySms: number;

  @Expose()
  updatedAt: Date;
}

// ----------------------------------------------------------------------
// Compliance Record DTOs
// ----------------------------------------------------------------------

export class ComplianceRecordCreateDto {
  @IsEnum(ComplianceRecordType)
  recordType: ComplianceRecordType;

  @IsString()
  @MaxLength(100)
  referenceId: string;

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
  @IsDate()
  @Type(() => Date)
  yemeniDeadline?: Date;

  @IsOptional()
  @IsObject()
  requestData?: any;

  @IsOptional()
  @IsObject()
  responseData?: any;

  @IsOptional()
  @IsObject()
  metadata?: any;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  status?: string = 'PENDING';

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  processedAt?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  completedAt?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  dueDate?: Date;

  @IsOptional()
  @IsUUID()
  assignedToUserId?: string;

  @IsOptional()
  @IsUUID()
  completedByUserId?: string;

  @IsOptional()
  @IsUUID()
  yemeniComplianceOfficerId?: string;

  @IsUUID()
  createdByUserId: string;
}

export class ComplianceRecordUpdateDto {
  @IsOptional()
  @IsObject()
  requestData?: any;

  @IsOptional()
  @IsObject()
  responseData?: any;

  @IsOptional()
  @IsObject()
  metadata?: any;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  status?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  processedAt?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  completedAt?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  dueDate?: Date;

  @IsOptional()
  @IsUUID()
  assignedToUserId?: string;

  @IsOptional()
  @IsUUID()
  completedByUserId?: string;

  @IsOptional()
  @IsUUID()
  yemeniComplianceOfficerId?: string;
}

export class ComplianceRecordResponseDto {
  @Expose()
  id: string;

  @Expose()
  recordType: string;

  @Expose()
  referenceId: string;

  @Expose()
  userId?: string;

  @Expose()
  institutionId?: string;

  @Expose()
  yemeniRegulationReference?: string;

  @Expose()
  yemeniAuthority?: string;

  @Expose()
  yemeniDeadline?: Date;

  @Expose()
  requestData?: any;

  @Expose()
  responseData?: any;

  @Expose()
  metadata?: any;

  @Expose()
  status: string;

  @Expose()
  requestedAt: Date;

  @Expose()
  processedAt?: Date;

  @Expose()
  completedAt?: Date;

  @Expose()
  dueDate?: Date;

  @Expose()
  assignedToUserId?: string;

  @Expose()
  completedByUserId?: string;

  @Expose()
  yemeniComplianceOfficerId?: string;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;

  @Expose()
  createdByUserId: string;
}

// ----------------------------------------------------------------------
// Data Retention Policy DTOs
// ----------------------------------------------------------------------

export class DataRetentionPolicyCreateDto {
  @IsString()
  @MaxLength(200)
  policyName: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  policyNameArabic?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  descriptionArabic?: string;

  @IsString()
  @MaxLength(100)
  tableName: string;

  @IsString()
  retentionPeriod: string; // ISO 8601 duration format, e.g., P30D

  @IsEnum(RetentionAction)
  @IsOptional()
  retentionAction?: RetentionAction = RetentionAction.ARCHIVE;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  yemeniRegulationReference?: string;

  @IsOptional()
  @IsBoolean()
  yemeniRetentionRequired?: boolean = true;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  scheduleCron?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;

  @IsOptional()
  @IsUUID()
  createdByUserId?: string;
}

export class DataRetentionPolicyUpdateDto {
  @IsString()
  @MaxLength(200)
  @IsOptional()
  policyName?: string;

  @IsString()
  @MaxLength(200)
  @IsOptional()
  policyNameArabic?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  descriptionArabic?: string;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  tableName?: string;

  @IsString()
  @IsOptional()
  retentionPeriod?: string;

  @IsEnum(RetentionAction)
  @IsOptional()
  retentionAction?: RetentionAction;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  yemeniRegulationReference?: string;

  @IsBoolean()
  @IsOptional()
  yemeniRetentionRequired?: boolean;

  @IsString()
  @MaxLength(50)
  @IsOptional()
  scheduleCron?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class DataRetentionPolicyResponseDto {
  @Expose()
  id: string;

  @Expose()
  policyName: string;

  @Expose()
  policyNameArabic?: string;

  @Expose()
  description?: string;

  @Expose()
  descriptionArabic?: string;

  @Expose()
  tableName: string;

  @Expose()
  retentionPeriod: string;

  @Expose()
  retentionAction: string;

  @Expose()
  yemeniRegulationReference?: string;

  @Expose()
  yemeniRetentionRequired: boolean;

  @Expose()
  scheduleCron?: string;

  @Expose()
  lastExecutedAt?: Date;

  @Expose()
  nextExecutionAt?: Date;

  @Expose()
  recordsProcessed: number;

  @Expose()
  lastBatchSize?: number;

  @Expose()
  isActive: boolean;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;

  @Expose()
  createdByUserId?: string;
}

// ----------------------------------------------------------------------
// System Configuration DTOs
// ----------------------------------------------------------------------

export class SystemConfigurationCreateDto {
  @IsString()
  @MaxLength(100)
  configKey: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  configGroup?: string = 'GENERAL';

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  descriptionArabic?: string;

  @IsDefined()
  @IsObject()
  configValue: any;

  @IsEnum(DataType)
  @IsOptional()
  dataType?: DataType = DataType.STRING;

  @IsOptional()
  @IsBoolean()
  isEncrypted?: boolean = false;

  @IsOptional()
  @IsBoolean()
  isSensitive?: boolean = false;

  @IsOptional()
  @IsEnum(AccessLevel)
  accessLevel?: AccessLevel = AccessLevel.PUBLIC;

  @IsOptional()
  @IsObject()
  validationRules?: any;

  @IsOptional()
  @IsObject()
  allowedValues?: any;

  @IsOptional()
  @IsInt()
  @Min(1)
  version?: number = 1;

  @IsOptional()
  @IsObject()
  previousValue?: any;

  @IsOptional()
  @IsString()
  changeReason?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  yemeniRegulationReference?: string;

  @IsOptional()
  @IsBoolean()
  requiresYemeniApproval?: boolean = false;

  @IsOptional()
  @IsBoolean()
  yemeniApproved?: boolean = false;

  @IsEnum(Environment)
  @IsOptional()
  environment?: Environment = Environment.PRODUCTION;

  @IsOptional()
  @IsUUID()
  updatedByUserId?: string;
}

export class SystemConfigurationUpdateDto {
  @IsString()
  @MaxLength(100)
  @IsOptional()
  configKey?: string;

  @IsString()
  @MaxLength(50)
  @IsOptional()
  configGroup?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  descriptionArabic?: string;

  @IsObject()
  @IsOptional()
  configValue?: any;

  @IsEnum(DataType)
  @IsOptional()
  dataType?: DataType;

  @IsBoolean()
  @IsOptional()
  isEncrypted?: boolean;

  @IsBoolean()
  @IsOptional()
  isSensitive?: boolean;

  @IsEnum(AccessLevel)
  @IsOptional()
  accessLevel?: AccessLevel;

  @IsObject()
  @IsOptional()
  validationRules?: any;

  @IsObject()
  @IsOptional()
  allowedValues?: any;

  @IsInt()
  @Min(1)
  @IsOptional()
  version?: number;

  @IsObject()
  @IsOptional()
  previousValue?: any;

  @IsString()
  @IsOptional()
  changeReason?: string;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  yemeniRegulationReference?: string;

  @IsBoolean()
  @IsOptional()
  requiresYemeniApproval?: boolean;

  @IsBoolean()
  @IsOptional()
  yemeniApproved?: boolean;

  @IsEnum(Environment)
  @IsOptional()
  environment?: Environment;

  @IsUUID()
  @IsOptional()
  updatedByUserId?: string;
}

export class SystemConfigurationResponseDto {
  @Expose()
  id: string;

  @Expose()
  configKey: string;

  @Expose()
  configGroup: string;

  @Expose()
  description?: string;

  @Expose()
  descriptionArabic?: string;

  @Expose()
  configValue: any;

  @Expose()
  dataType: string;

  @Expose()
  isEncrypted: boolean;

  @Expose()
  isSensitive: boolean;

  @Expose()
  accessLevel: string;

  @Expose()
  validationRules?: any;

  @Expose()
  allowedValues?: any;

  @Expose()
  version: number;

  @Expose()
  previousValue?: any;

  @Expose()
  changeReason?: string;

  @Expose()
  yemeniRegulationReference?: string;

  @Expose()
  requiresYemeniApproval: boolean;

  @Expose()
  yemeniApproved: boolean;

  @Expose()
  environment: string;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;

  @Expose()
  updatedByUserId?: string;
}

// ----------------------------------------------------------------------
// Backup Schedule DTOs
// ----------------------------------------------------------------------

export class BackupScheduleCreateDto {
  @IsString()
  @MaxLength(100)
  scheduleName: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsEnum(BackupFrequency)
  frequency: BackupFrequency;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  cronExpression?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  retentionDays?: number = 30;

  @IsOptional()
  @IsInt()
  @Min(1)
  maxBackups?: number = 100;

  @IsEnum(BackupType)
  @IsOptional()
  backupType?: BackupType = BackupType.FULL;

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
  storageProvider?: string = 'S3';

  @IsOptional()
  @IsString()
  storagePath?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  encryptionKeyId?: string;

  @IsOptional()
  @IsBoolean()
  storeInYemen?: boolean = true;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  yemeniStorageProvider?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;

  @IsOptional()
  @IsUUID()
  createdByUserId?: string;
}

export class BackupScheduleUpdateDto {
  @IsString()
  @MaxLength(100)
  @IsOptional()
  scheduleName?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(BackupFrequency)
  @IsOptional()
  frequency?: BackupFrequency;

  @IsString()
  @MaxLength(50)
  @IsOptional()
  cronExpression?: string;

  @IsInt()
  @Min(1)
  @IsOptional()
  retentionDays?: number;

  @IsInt()
  @Min(1)
  @IsOptional()
  maxBackups?: number;

  @IsEnum(BackupType)
  @IsOptional()
  backupType?: BackupType;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tablesToBackup?: string[];

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  excludeTables?: string[];

  @IsString()
  @MaxLength(50)
  @IsOptional()
  storageProvider?: string;

  @IsString()
  @IsOptional()
  storagePath?: string;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  encryptionKeyId?: string;

  @IsBoolean()
  @IsOptional()
  storeInYemen?: boolean;

  @IsString()
  @MaxLength(50)
  @IsOptional()
  yemeniStorageProvider?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class BackupScheduleResponseDto {
  @Expose()
  id: string;

  @Expose()
  scheduleName: string;

  @Expose()
  description?: string;

  @Expose()
  frequency: string;

  @Expose()
  cronExpression?: string;

  @Expose()
  retentionDays: number;

  @Expose()
  maxBackups: number;

  @Expose()
  backupType: string;

  @Expose()
  tablesToBackup?: string[];

  @Expose()
  excludeTables?: string[];

  @Expose()
  storageProvider: string;

  @Expose()
  storagePath?: string;

  @Expose()
  encryptionKeyId?: string;

  @Expose()
  storeInYemen: boolean;

  @Expose()
  yemeniStorageProvider?: string;

  @Expose()
  isActive: boolean;

  @Expose()
  lastRunStatus?: string;

  @Expose()
  lastRunMessage?: string;

  @Expose()
  lastRunAt?: Date;

  @Expose()
  nextRunAt?: Date;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;

  @Expose()
  createdByUserId?: string;
}

// ----------------------------------------------------------------------
// Backup Record DTOs
// ----------------------------------------------------------------------

export class BackupRecordResponseDto {
  @Expose()
  id: string;

  @Expose()
  scheduleId?: string;

  @Expose()
  backupName: string;

  @Expose()
  backupType: string;

  @Expose()
  backupSizeBytes?: number;

  @Expose()
  backupFilePath: string;

  @Expose()
  checksumSha256?: string;

  @Expose()
  checksumMd5?: string;

  @Expose()
  isVerified: boolean;

  @Expose()
  storedInYemen: boolean;

  @Expose()
  yemeniVerified: boolean;

  @Expose()
  status: string;

  @Expose()
  startedAt: Date;

  @Expose()
  completedAt?: Date;

  @Expose()
  durationSeconds?: number;

  @Expose()
  restoredAt?: Date;

  @Expose()
  restoredByUserId?: string;

  @Expose()
  restoreNotes?: string;

  @Expose()
  createdAt: Date;
}

// ----------------------------------------------------------------------
// Schema Migration DTOs
// ----------------------------------------------------------------------

export class SchemaMigrationResponseDto {
  @Expose()
  id: string;

  @Expose()
  migrationName: string;

  @Expose()
  migrationHash: string;

  @Expose()
  version: string;

  @Expose()
  executedAt: Date;

  @Expose()
  executionTimeMs?: number;

  @Expose()
  executedByUserId?: string;

  @Expose()
  status: string;

  @Expose()
  errorMessage?: string;

  @Expose()
  rollbackSql?: string;

  @Expose()
  rolledBackAt?: Date;

  @Expose()
  rollbackReason?: string;

  @Expose()
  rolledBackByUserId?: string;

  @Expose()
  createdAt: Date;
}

// ----------------------------------------------------------------------
// Schema Version DTOs
// ----------------------------------------------------------------------

export class SchemaVersionResponseDto {
  @Expose()
  version: string;

  @Expose()
  description?: string;

  @Expose()
  descriptionArabic?: string;

  @Expose()
  releaseDate: Date;

  @Expose()
  isActive: boolean;

  @Expose()
  deprecatedAt?: Date;

  @Expose()
  deprecationReason?: string;

  @Expose()
  createdAt: Date;
}

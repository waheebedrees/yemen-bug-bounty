Based on your comprehensive database schema, I'll help you design clean, framework-agnostic interfaces and entities that will serve as the foundation for your Nest.js application and facilitate a future transition to C#. The approach follows Clean Architecture principles: the domain entities and interfaces are completely independent of any framework or infrastructure concerns.

Below is a structured design covering the core domain entities, value objects (enums), and service interfaces. These are written in TypeScript (for Nest.js) but carefully crafted to be easily translatable to C# later.

---

## 1. Domain Entities (Plain TypeScript Classes)

Create these classes in `src/domain/entities/`. They only contain properties and perhaps simple validation logic; no database or framework dependencies.

### 1.1 User Entity

```typescript
// src/domain/entities/user.entity.ts
export enum AccountStatus {
  PENDING_VERIFICATION = 'PENDING_VERIFICATION',
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED',
  LOCKED = 'LOCKED',
  DEACTIVATED = 'DEACTIVATED',
  UNDER_REVIEW = 'UNDER_REVIEW',
  BANNED = 'BANNED',
}

export enum YemeniVerificationLevel {
  NONE = 'NONE',
  BASIC = 'BASIC',
  ACADEMIC = 'ACADEMIC',
  FULL = 'FULL',
  GOVERNMENT = 'GOVERNMENT',
}

export enum SecurityLevel {
  STANDARD = 'STANDARD',
  ELEVATED = 'ELEVATED',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export enum PreferredLanguage {
  AR_YE = 'ar_YE',
  EN_US = 'en_US',
  AR = 'ar',
  EN = 'en',
}

export class User {
  constructor(
    public readonly id: string,
    public username: string,
    public email: string,
    public passwordHash: string,
    public passwordVersion: number,
    public passwordChangedAt: Date,
    public passwordExpiresAt: Date,
    public previousPasswordsHash: string[],

    // MFA
    public mfaEnabled: boolean,
    public mfaType: string, // 'TOTP' | 'SMS' | 'EMAIL' | 'WEBAUTHN' | 'NONE'
    public mfaSecretHash: string | null,
    public mfaBackupCodesHash: string[] | null,
    public webauthnCredentials: any[], // JSON array

    // Yemeni verification
    public yemeniVerificationLevel: YemeniVerificationLevel,
    public yemeniVerified: boolean,
    public yemeniVerifiedAt: Date | null,
    public yemeniVerifiedBy: string | null, // user ID

    // Personal info (hashed)
    public fullNameHash: string | null,
    public dateOfBirthHash: string | null,

    // Contact
    public phoneCountryCode: string,
    public phoneNumberHash: string | null,
    public phoneVerified: boolean,
    public phoneVerifiedAt: Date | null,

    // Location & localization
    public countryCode: string,
    public governorate: string | null,
    public city: string | null,
    public timezone: string,
    public preferredLanguage: PreferredLanguage,

    // Yemeni flags
    public isYemeniStudent: boolean,
    public isYemeniAcademic: boolean,
    public isYemeniProfessional: boolean,

    // Profile
    public profileImageUrl: string | null,
    public biography: string | null,
    public biographyArabic: string | null,
    public websiteUrl: string | null,
    public githubUsername: string | null,
    public linkedinUrl: string | null,
    public twitterUsername: string | null,
    public areasOfExpertise: string[],
    public certifications: string[],
    public toolsUsed: string[],
    public yearsOfExperience: number | null,

    // Compliance
    public acceptedYemeniTerms: boolean,
    public yemeniTermsVersion: number,
    public yemeniTermsAcceptedAt: Date | null,
    public dataLocalizationConsent: boolean,
    public consentGivenAt: Date | null,

    // Account status
    public accountStatus: AccountStatus,
    public accountStatusReason: string | null,
    public accountStatusChangedAt: Date,
    public securityLevel: SecurityLevel,
    public riskScore: number,
    public riskAssessmentDate: Date | null,

    // Login security
    public lastLoginAt: Date | null,
    public lastLoginIp: string | null,
    public lastLoginCountry: string | null,
    public lastLoginUserAgent: string | null,
    public failedLoginAttempts: number,
    public lastFailedLogin: Date | null,
    public accountLockedUntil: Date | null,

    // Statistics
    public yemeniReportsSubmitted: number,
    public yemeniReportsAccepted: number,
    public yemeniInstitutionsHelped: number,
    public yemeniBountyEarned: number,
    public reputationScore: number,
    public totalBountyEarned: number,
    public reportsSubmitted: number,
    public reportsAccepted: number,
    public reportsAwarded: number,
    public averageSeverityScore: number | null,

    // Registration metadata
    public registrationMethod: string,
    public registrationIp: string | null,
    public registrationCountry: string | null,
    public registrationUserAgent: string | null,
    public invitedByUserId: string | null,
    public invitationTokenHash: string | null,

    // Timestamps
    public readonly createdAt: Date,
    public updatedAt: Date,
    public lastSeenAt: Date | null,
    public deletedAt: Date | null,
  ) {}
}
```

### 1.2 Institution Entity

```typescript
// src/domain/entities/institution.entity.ts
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

export enum VerificationStatus {
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED',
  SUSPENDED = 'SUSPENDED',
  BANNED = 'BANNED',
}

export enum SecurityMaturityLevel {
  BASIC = 'BASIC',
  INTERMEDIATE = 'INTERMEDIATE',
  ADVANCED = 'ADVANCED',
  EXPERT = 'EXPERT',
}

export enum InstitutionStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
  ARCHIVED = 'ARCHIVED',
}

export class Institution {
  constructor(
    public readonly id: string,
    public name: string,
    public nameArabic: string | null,
    public legalName: string | null,
    public legalNameArabic: string | null,
    public description: string | null,
    public descriptionArabic: string | null,
    public contactEmailHash: string | null,
    public securityEmail: string | null,
    public websiteUrl: string | null,
    public countryCode: string,
    public governorate: string | null,
    public city: string | null,
    public address: string | null,
    public addressArabic: string | null,
    public institutionType: InstitutionType,
    public sector: string | null,
    public subSector: string | null,
    public yemeniRegistrationNumber: string | null,
    public yemeniTaxNumber: string | null,
    public yemeniMinistryAffiliation: string | null,
    public verificationStatus: VerificationStatus,
    public verificationData: any | null, // JSON
    public verifiedAt: Date | null,
    public verifiedByUserId: string | null,
    public verificationNotes: string | null,
    public securityMaturityLevel: SecurityMaturityLevel,
    public complianceFrameworks: string[],
    public securityCertifications: string[],
    public hasBountyProgram: boolean,
    public minBountyAmount: number,
    public maxBountyAmount: number,
    public bountyCurrency: string,
    public acceptedPaymentMethods: string[],
    public paymentTermsDays: number,
    public autoPaymentEnabled: boolean,
    public yemeniBankCode: string | null,
    public yemeniBankAccountHash: string | null,
    public status: InstitutionStatus,
    public totalPrograms: number,
    public totalReports: number,
    public totalBountiesPaid: number,
    public totalYemeniResearchers: number,
    public readonly createdAt: Date,
    public updatedAt: Date,
    public createdByUserId: string | null,
    public lastModifiedByUserId: string | null,
  ) {}
}
```

### 1.3 BountyProgram Entity

```typescript
// src/domain/entities/bounty-program.entity.ts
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

export class BountyProgram {
  constructor(
    public readonly id: string,
    public institutionId: string,
    public name: string,
    public nameArabic: string | null,
    public slug: string,
    public description: string | null,
    public descriptionArabic: string | null,
    public shortDescription: string | null,
    public shortDescriptionArabic: string | null,
    public scopeDocument: string | null,
    public scopeDocumentArabic: string | null,
    public inScopeAssets: any | null, // JSON
    public outOfScopeAssets: any | null, // JSON
    public scopeVersion: number,
    public rulesOfEngagement: string | null,
    public rulesOfEngagementArabic: string | null,
    public testingGuidelines: string | null,
    public testingGuidelinesArabic: string | null,
    public prohibitedActions: string | null,
    public prohibitedActionsArabic: string | null,
    public legalTerms: string | null,
    public legalTermsArabic: string | null,
    public safeHarborPolicy: boolean,
    public yemeniLawsCompliant: boolean,
    public applicableYemeniLaws: string[],
    public requiresYemeniResidency: boolean,
    public yemeniMinistryApproval: boolean,
    public ministryApprovalReference: string | null,
    public bountyTable: any | null, // JSON
    public currency: string,
    public acceptYemeniRial: boolean,
    public rialExchangeRate: number | null,
    public acceptedPaymentMethods: string[],
    public requireYemeniBankAccount: boolean,
    public requireTaxDocument: boolean,
    public taxDocumentThresholdUsd: number | null,
    public allowAnonymousReports: boolean,
    public requirePgpEncryption: boolean,
    public requireVpn: boolean,
    public require2faForResearchers: boolean,
    public autoTriageEnabled: boolean,
    public programStatus: ProgramStatus,
    public visibility: ProgramVisibility,
    public targetYemeniStudents: boolean,
    public targetYemeniUniversities: string[],
    public yemeniGovernorateTarget: string[],
    public startDate: Date | null,
    public endDate: Date | null,
    public excludeYemeniHolidays: boolean,
    public holidayGracePeriodDays: number,
    public totalReports: number,
    public totalBountiesPaid: number,
    public averageSeverity: string | null,
    public acceptanceRate: number,
    public averageTimeToTriage: number | null,
    public averageTimeToResolution: number | null,
    public totalYemeniResearchers: number,
    public totalYemeniBountiesPaid: number,
    public yemeniAcceptanceRate: number,
    public readonly createdAt: Date,
    public updatedAt: Date,
    public createdByUserId: string | null,
    public lastModifiedByUserId: string | null,
  ) {}
}
```

### 1.4 VulnerabilityReport Entity

```typescript
// src/domain/entities/vulnerability-report.entity.ts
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

export class VulnerabilityReport {
  constructor(
    public readonly id: string,
    public reportId: string,
    public internalId: string | null,
    public reporterId: string,
    public isAnonymous: boolean,
    public allowContact: boolean,
    public reportSource: string,
    public institutionId: string,
    public programId: string | null,
    public assetType: AssetType,
    public assetName: string | null,
    public assetUrl: string | null,
    public assetIp: string | null,
    public assetDomain: string | null,
    public assetTechnology: string[],
    public title: string,
    public vulnerabilityType: string,
    public cweId: number | null,
    public cvssVector: string | null,
    public cvssScore: number | null,
    public cvssSeverity: string | null,
    public customSeverity: CustomSeverity,
    public severityOverrideReason: string | null,
    public impactDescription: string | null,
    public attackScenario: string | null,
    public businessImpact: string | null,
    public technicalImpact: string | null,
    public affectedUsersCount: string | null,
    public stepsToReproduce: string,
    public pocDescription: string | null,
    public screenshotsUrls: string[],
    public videoUrl: string | null,
    public suggestedFix: string | null,
    public referencesUrl: string[],
    public status: ReportStatus,
    public assignedToUserId: string | null,
    public triagedByUserId: string | null,
    public triagePriority: string,
    public createdAt: Date,
    public updatedAt: Date,
    public triagedAt: Date | null,
    public resolvedAt: Date | null,
    public closedAt: Date | null,
    public disclosureStatus: DisclosureStatus,
    public plannedDisclosureDate: Date | null,
    public disclosureNotes: string | null,
    public viewCount: number,
    public commentCount: number,
    public attachmentCount: number,
    public lastViewedAt: Date | null,
    public isSensitive: boolean,
    public sensitivityLevel: SensitivityLevel,
    public classificationReason: string | null,
    public containsYemeniData: boolean,
    public yemeniDataTypes: string[],
    public requiresYemeniApproval: boolean,
    public yemeniApproved: boolean,
    public yemeniApprovedByUserId: string | null,
    public yemeniApprovedAt: Date | null,
    public duplicateOfReportId: string | null,
    public duplicateCount: number,
    public validationScore: number,
    public isValidated: boolean,
    public validatedByUserId: string | null,
    public lastModifiedByUserId: string | null,
  ) {}
}
```

### 1.5 Bounty Entity

```typescript
// src/domain/entities/bounty.entity.ts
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

export enum PaymentMethod {
  BANK_TRANSFER_YEMEN = 'BANK_TRANSFER_YEMEN',
  WESTERN_UNION = 'WESTERN_UNION',
  CRYPTO = 'CRYPTO',
  YEMENI_MOBILE_WALLET = 'YEMENI_MOBILE_WALLET',
  OTHER = 'OTHER',
}

export class Bounty {
  constructor(
    public readonly id: string,
    public reportId: string,
    public baseAmount: number,
    public bonusAmount: number,
    public totalAmount: number,
    public currency: string,
    public yemeniRialAmount: number | null,
    public exchangeRate: number | null,
    public exchangeRateDate: Date | null,
    public bountyStatus: BountyStatus,
    public approvedByUserId: string | null,
    public approvedAt: Date | null,
    public approvalNotes: string | null,
    public yemeniComplianceApproved: boolean,
    public yemeniComplianceOfficerId: string | null,
    public yemeniComplianceApprovedAt: Date | null,
    public yemeniComplianceNotes: string | null,
    public rejectedByUserId: string | null,
    public rejectedAt: Date | null,
    public rejectionReason: string | null,
    public paymentMethod: PaymentMethod | null,
    public paymentReference: string | null,
    public paidByUserId: string | null,
    public paidAt: Date | null,
    public paymentProofUrl: string | null,
    public transactionId: string | null,
    public readonly createdAt: Date,
    public updatedAt: Date,
  ) {}
}
```

### 1.6 BountyPayment Entity

```typescript
// src/domain/entities/bounty-payment.entity.ts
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

export class BountyPayment {
  constructor(
    public readonly id: string,
    public bountyId: string,
    public hackerId: string,
    public institutionId: string,
    public requestedAmount: number,
    public requestedCurrency: string,
    public approvedAmount: number | null,
    public paidAmount: number | null,
    public exchangeRate: number | null,
    public yemeniRialAmount: number | null,
    public exchangeRateDate: Date | null,
    public exchangeRateProvider: string | null,
    public paymentMethod: string,
    public paymentProvider: string | null,
    public yemeniBankTransactionRef: string | null,
    public yemeniCentralBankRef: string | null,
    public westernUnionMtcnHash: string | null,
    public yemeniTaxDeducted: boolean,
    public taxAmount: number,
    public taxPercentage: number,
    public taxCertificateUrl: string | null,
    public centralBankApprovalObtained: boolean,
    public centralBankApprovalRef: string | null,
    public reportedToYemeniAuthorities: boolean,
    public regulatoryReportId: string | null,
    public yemeniSanctionsCheckPassed: boolean | null,
    public yemeniPepCheckPassed: boolean | null,
    public yemeniAmlCheckPassed: boolean | null,
    public paymentStatus: PaymentStatus,
    public yemeniHoldReason: string | null,
    public yemeniComplianceNotes: string | null,
    public requestedAt: Date,
    public yemeniComplianceCheckAt: Date | null,
    public approvedAt: Date | null,
    public processedAt: Date | null,
    public completedAt: Date | null,
    public yemeniBusinessDaysTaken: number | null,
    public internalNotes: string | null,
    public hackerNotes: string | null,
    public yemeniComplianceOfficerId: string | null,
    public yemeniAuditorId: string | null,
    public readonly createdAt: Date,
    public updatedAt: Date,
  ) {}
}
```

### 1.7 YemeniAcademicVerification Entity

```typescript
// src/domain/entities/yemeni-academic-verification.entity.ts
export enum VerificationMethod {
  EMAIL_DOMAIN = 'EMAIL_DOMAIN',
  STUDENT_PORTAL = 'STUDENT_PORTAL',
  MANUAL = 'MANUAL',
  MINISTRY_DATABASE = 'MINISTRY_DATABASE',
  UNIVERSITY_SEAL = 'UNIVERSITY_SEAL',
}

export enum AcademicVerificationStatus {
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED',
  EXPIRED = 'EXPIRED',
  REVOKED = 'REVOKED',
}

export class YemeniAcademicVerification {
  constructor(
    public readonly id: string,
    public userId: string,
    public universityId: string,
    public studentIdHash: string,
    public studentIdType: string,
    public academicProgram: string | null,
    public enrollmentYear: number | null,
    public expectedGraduationYear: number | null,
    public verificationMethod: VerificationMethod,
    public verificationStatus: AcademicVerificationStatus,
    public verificationTokenHash: string | null,
    public officialEmail: string | null,
    public emailDomainVerified: boolean,
    public ministryReferenceId: string | null,
    public universityContactName: string | null,
    public universityContactEmail: string | null,
    public documentReferences: any[], // JSON array
    public verificationRequestedAt: Date,
    public verificationCompletedAt: Date | null,
    public verificationExpiresAt: Date | null,
    public lastVerifiedAt: Date | null,
    public verifiedByUserId: string | null,
    public verificationNotes: string | null,
    public isActive: boolean,
    public readonly createdAt: Date,
    public updatedAt: Date,
  ) {}
}
```

### 1.8 YemeniBankingCompliance Entity

```typescript
// src/domain/entities/yemeni-banking-compliance.entity.ts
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

export enum BankingComplianceStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  SUSPENDED = 'SUSPENDED',
  UNDER_REVIEW = 'UNDER_REVIEW',
}

export class YemeniBankingCompliance {
  constructor(
    public readonly id: string,
    public userId: string,
    public bankCode: string,
    public accountType: AccountType,
    public accountNumberHash: string,
    public accountHolderNameHash: string | null,
    public branchCity: string | null,
    public branchCode: string | null,
    public nationalIdHash: string,
    public nationalIdType: NationalIdType,
    public centralBankRegistered: boolean,
    public centralBankReference: string | null,
    public taxRegistered: boolean,
    public taxNumberHash: string | null,
    public taxCertificateUrl: string | null,
    public amlCheckPassed: boolean,
    public amlCheckDate: Date | null,
    public amlCheckReference: string | null,
    public kycCompleted: boolean,
    public kycCompletedAt: Date | null,
    public kycLevel: KYCLevel,
    public sanctionsCheckPassed: boolean,
    public sanctionsCheckDate: Date | null,
    public monthlyPaymentLimitUsd: number,
    public singleTransactionLimitUsd: number,
    public annualPaymentLimitUsd: number,
    public complianceStatus: BankingComplianceStatus,
    public isActive: boolean,
    public activatedAt: Date | null,
    public deactivatedAt: Date | null,
    public complianceOfficerId: string | null,
    public lastComplianceReview: Date | null,
    public nextComplianceReview: Date | null,
    public complianceNotes: string | null,
    public rejectionReason: string | null,
    public readonly createdAt: Date,
    public updatedAt: Date,
  ) {}
}
```

---

## 2. Domain Service Interfaces (Abstract Contracts)

Place these in `src/domain/interfaces/`. They define the operations that the application layer can perform, independent of any infrastructure.

### 2.1 IUserService

```typescript
// src/domain/interfaces/user-service.interface.ts
import { User } from '../entities/user.entity';

export interface CreateUserDto {
  username: string;
  email: string;
  password: string; // plain text, will be hashed by service
  phoneCountryCode?: string;
  phoneNumber?: string;
  countryCode: string;
  governorate?: string;
  city?: string;
  preferredLanguage?: string;
  // ... other optional fields
}

export interface UpdateUserDto {
  username?: string;
  email?: string;
  phoneCountryCode?: string;
  phoneNumber?: string;
  // ... other updatable fields
}

export interface IUserService {
  createUser(dto: CreateUserDto): Promise<User>;
  getUserById(id: string): Promise<User | null>;
  getUserByEmail(email: string): Promise<User | null>;
  getUserByUsername(username: string): Promise<User | null>;
  updateUser(id: string, dto: UpdateUserDto): Promise<User>;
  deleteUser(id: string): Promise<void>;
  suspendUser(id: string, reason: string): Promise<User>;
  activateUser(id: string): Promise<User>;
  verifyYemeniResearcher(id: string, verifiedBy: string, level: string): Promise<User>;
  changePassword(id: string, oldPassword: string, newPassword: string): Promise<void>;
  enableMFA(id: string, type: string, secret: string, backupCodes: string[]): Promise<void>;
  disableMFA(id: string): Promise<void>;
  recordLogin(id: string, ip: string, userAgent: string): Promise<void>;
  recordFailedLogin(id: string): Promise<void>;
  unlockAccount(id: string): Promise<void>;
}
```

### 2.2 IInstitutionService

```typescript
// src/domain/interfaces/institution-service.interface.ts
import { Institution } from '../entities/institution.entity';

export interface CreateInstitutionDto {
  name: string;
  nameArabic?: string;
  legalName?: string;
  legalNameArabic?: string;
  description?: string;
  descriptionArabic?: string;
  contactEmail?: string;
  securityEmail?: string;
  websiteUrl?: string;
  countryCode: string;
  governorate?: string;
  city?: string;
  address?: string;
  addressArabic?: string;
  institutionType: string;
  sector?: string;
  subSector?: string;
  yemeniRegistrationNumber?: string;
  yemeniTaxNumber?: string;
  yemeniMinistryAffiliation?: string;
  // ... other fields
}

export interface UpdateInstitutionDto {
  name?: string;
  nameArabic?: string;
  // ... all optional fields
}

export interface IInstitutionService {
  createInstitution(dto: CreateInstitutionDto, createdBy: string): Promise<Institution>;
  getInstitutionById(id: string): Promise<Institution | null>;
  getInstitutionsByType(type: string): Promise<Institution[]>;
  updateInstitution(id: string, dto: UpdateInstitutionDto, modifiedBy: string): Promise<Institution>;
  deleteInstitution(id: string): Promise<void>;
  verifyInstitution(id: string, verifiedBy: string, notes?: string): Promise<Institution>;
  suspendInstitution(id: string, reason: string): Promise<Institution>;
  addMember(institutionId: string, userId: string, membershipType: string, invitedBy: string): Promise<void>;
  removeMember(institutionId: string, userId: string): Promise<void>;
}
```

### 2.3 IBountyProgramService

```typescript
// src/domain/interfaces/bounty-program-service.interface.ts
import { BountyProgram } from '../entities/bounty-program.entity';

export interface CreateBountyProgramDto {
  institutionId: string;
  name: string;
  nameArabic?: string;
  slug?: string; // if not provided, generate from name
  description?: string;
  descriptionArabic?: string;
  shortDescription?: string;
  shortDescriptionArabic?: string;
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
  safeHarborPolicy?: boolean;
  yemeniLawsCompliant?: boolean;
  applicableYemeniLaws?: string[];
  requiresYemeniResidency?: boolean;
  yemeniMinistryApproval?: boolean;
  ministryApprovalReference?: string;
  bountyTable?: any;
  currency?: string;
  acceptYemeniRial?: boolean;
  rialExchangeRate?: number;
  acceptedPaymentMethods?: string[];
  requireYemeniBankAccount?: boolean;
  requireTaxDocument?: boolean;
  taxDocumentThresholdUsd?: number;
  allowAnonymousReports?: boolean;
  requirePgpEncryption?: boolean;
  requireVpn?: boolean;
  require2faForResearchers?: boolean;
  autoTriageEnabled?: boolean;
  visibility?: string;
  targetYemeniStudents?: boolean;
  targetYemeniUniversities?: string[];
  yemeniGovernorateTarget?: string[];
  startDate?: Date;
  endDate?: Date;
  excludeYemeniHolidays?: boolean;
  holidayGracePeriodDays?: number;
}

export interface UpdateBountyProgramDto {
  // all optional
  name?: string;
  // ...
}

export interface IBountyProgramService {
  createProgram(dto: CreateBountyProgramDto, createdBy: string): Promise<BountyProgram>;
  getProgramById(id: string): Promise<BountyProgram | null>;
  getProgramsByInstitution(institutionId: string): Promise<BountyProgram[]>;
  updateProgram(id: string, dto: UpdateBountyProgramDto, modifiedBy: string): Promise<BountyProgram>;
  deleteProgram(id: string): Promise<void>;
  publishProgram(id: string): Promise<BountyProgram>;
  pauseProgram(id: string): Promise<BountyProgram>;
  closeProgram(id: string): Promise<BountyProgram>;
  grantAccess(programId: string, userId: string, accessType: string, grantedBy: string): Promise<void>;
  revokeAccess(programId: string, userId: string): Promise<void>;
}
```

### 2.4 IReportService

```typescript
// src/domain/interfaces/report-service.interface.ts
import { VulnerabilityReport } from '../entities/vulnerability-report.entity';

export interface CreateReportDto {
  reporterId: string;
  isAnonymous?: boolean;
  allowContact?: boolean;
  reportSource?: string;
  institutionId: string;
  programId?: string;
  assetType: string;
  assetName?: string;
  assetUrl?: string;
  assetIp?: string;
  assetDomain?: string;
  assetTechnology?: string[];
  title: string;
  vulnerabilityType: string;
  cweId?: number;
  cvssVector?: string;
  cvssScore?: number;
  cvssSeverity?: string;
  customSeverity?: string;
  severityOverrideReason?: string;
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
  disclosureStatus?: string;
  plannedDisclosureDate?: Date;
  disclosureNotes?: string;
  isSensitive?: boolean;
  sensitivityLevel?: string;
  classificationReason?: string;
  containsYemeniData?: boolean;
  yemeniDataTypes?: string[];
  requiresYemeniApproval?: boolean;
}

export interface UpdateReportDto {
  // fields that can be updated by reporter or triager
  title?: string;
  description?: string;
  stepsToReproduce?: string;
  // ... etc.
}

export interface TriageReportDto {
  assignedTo?: string;
  triagePriority?: string;
  customSeverity?: string;
  severityOverrideReason?: string;
  status?: string;
  triageNotes?: string;
}

export interface IReportService {
  createReport(dto: CreateReportDto): Promise<VulnerabilityReport>;
  getReportById(id: string): Promise<VulnerabilityReport | null>;
  getReportsByReporter(reporterId: string): Promise<VulnerabilityReport[]>;
  getReportsByInstitution(institutionId: string): Promise<VulnerabilityReport[]>;
  getReportsByProgram(programId: string): Promise<VulnerabilityReport[]>;
  updateReport(id: string, dto: UpdateReportDto, userId: string): Promise<VulnerabilityReport>;
  triageReport(id: string, dto: TriageReportDto, triagedBy: string): Promise<VulnerabilityReport>;
  acceptReport(id: string, acceptedBy: string, notes?: string): Promise<VulnerabilityReport>;
  rejectReport(id: string, reason: string, rejectedBy: string): Promise<VulnerabilityReport>;
  markDuplicate(id: string, originalReportId: string, userId: string): Promise<VulnerabilityReport>;
  addComment(reportId: string, userId: string, content: string, isInternal?: boolean): Promise<void>;
  addAttachment(reportId: string, fileInfo: any, uploadedBy: string): Promise<void>;
}
```

### 2.5 IBountyService

```typescript
// src/domain/interfaces/bounty-service.interface.ts
import { Bounty } from '../entities/bounty.entity';

export interface CreateBountyDto {
  reportId: string;
  baseAmount: number;
  bonusAmount?: number;
  currency?: string;
  yemeniRialAmount?: number;
  exchangeRate?: number;
  exchangeRateDate?: Date;
  // optionally set by institution
}

export interface ApproveBountyDto {
  approvedBy: string;
  approvalNotes?: string;
  yemeniComplianceApproved?: boolean;
  yemeniComplianceOfficerId?: string;
  yemeniComplianceNotes?: string;
}

export interface RejectBountyDto {
  rejectedBy: string;
  rejectionReason: string;
}

export interface IBountyService {
  createBounty(dto: CreateBountyDto): Promise<Bounty>;
  getBountyById(id: string): Promise<Bounty | null>;
  getBountyByReportId(reportId: string): Promise<Bounty | null>;
  getBountiesByInstitution(institutionId: string): Promise<Bounty[]>;
  approveBounty(id: string, dto: ApproveBountyDto): Promise<Bounty>;
  rejectBounty(id: string, dto: RejectBountyDto): Promise<Bounty>;
  markAsPaid(id: string, paidBy: string, paymentMethod: string, paymentReference?: string): Promise<Bounty>;
  cancelBounty(id: string, cancelledBy: string, reason: string): Promise<Bounty>;
}
```

### 2.6 IBountyPaymentService

```typescript
// src/domain/interfaces/bounty-payment-service.interface.ts
import { BountyPayment } from '../entities/bounty-payment.entity';

export interface InitiateBountyPaymentDto {
  bountyId: string;
  paymentMethod: string;
  paymentProvider?: string;
  // Yemeni banking details might be taken from user's compliance record
  hackerNotes?: string;
}

export interface ProcessYemeniComplianceDto {
  complianceOfficerId: string;
  yemeniSanctionsCheckPassed: boolean;
  yemeniPepCheckPassed: boolean;
  yemeniAmlCheckPassed: boolean;
  centralBankApprovalObtained?: boolean;
  centralBankApprovalRef?: string;
  yemeniTaxDeducted?: boolean;
  taxAmount?: number;
  taxPercentage?: number;
  yemeniComplianceNotes?: string;
}

export interface IBountyPaymentService {
  initiatePayment(dto: InitiateBountyPaymentDto, requestedBy: string): Promise<BountyPayment>;
  getPaymentById(id: string): Promise<BountyPayment | null>;
  getPaymentsByHacker(hackerId: string): Promise<BountyPayment[]>;
  getPaymentsByInstitution(institutionId: string): Promise<BountyPayment[]>;
  processYemeniCompliance(id: string, dto: ProcessYemeniComplianceDto): Promise<BountyPayment>;
  approvePayment(id: string, approvedBy: string): Promise<BountyPayment>;
  markAsProcessing(id: string): Promise<BountyPayment>;
  markAsCompleted(id: string, paidAmount: number, transactionId?: string, paymentProof?: string): Promise<BountyPayment>;
  markAsFailed(id: string, reason: string): Promise<BountyPayment>;
  holdPayment(id: string, reason: string): Promise<BountyPayment>;
}
```

### 2.7 IYemeniComplianceService

```typescript
// src/domain/interfaces/yemeni-compliance-service.interface.ts
import { YemeniAcademicVerification } from '../entities/yemeni-academic-verification.entity';
import { YemeniBankingCompliance } from '../entities/yemeni-banking-compliance.entity';

export interface SubmitAcademicVerificationDto {
  userId: string;
  universityId: string;
  studentId: string; // plain, will be hashed
  studentIdType?: string;
  academicProgram?: string;
  enrollmentYear?: number;
  expectedGraduationYear?: number;
  verificationMethod: string;
  officialEmail?: string;
  documentReferences?: any[];
}

export interface VerifyAcademicDto {
  verifierId: string;
  verificationStatus: string;
  verificationNotes?: string;
  verificationCompletedAt?: Date;
  verificationExpiresAt?: Date;
}

export interface SubmitBankingComplianceDto {
  userId: string;
  bankCode: string;
  accountType: string;
  accountNumber: string; // plain, will be hashed
  accountHolderName: string; // plain, will be hashed
  branchCity?: string;
  branchCode?: string;
  nationalId: string; // plain, will be hashed
  nationalIdType: string;
  taxNumber?: string;
  taxCertificateUrl?: string;
}

export interface UpdateBankingComplianceDto {
  // fields that compliance officer can update
  centralBankRegistered?: boolean;
  centralBankReference?: string;
  amlCheckPassed?: boolean;
  amlCheckDate?: Date;
  amlCheckReference?: string;
  kycCompleted?: boolean;
  kycCompletedAt?: Date;
  kycLevel?: string;
  sanctionsCheckPassed?: boolean;
  sanctionsCheckDate?: Date;
  complianceStatus?: string;
  complianceNotes?: string;
}

export interface IYemeniComplianceService {
  // Academic verification
  submitAcademicVerification(dto: SubmitAcademicVerificationDto): Promise<YemeniAcademicVerification>;
  getAcademicVerification(userId: string): Promise<YemeniAcademicVerification | null>;
  verifyAcademic(id: string, dto: VerifyAcademicDto): Promise<YemeniAcademicVerification>;
  renewAcademicVerification(id: string): Promise<YemeniAcademicVerification>;

  // Banking compliance
  submitBankingCompliance(dto: SubmitBankingComplianceDto): Promise<YemeniBankingCompliance>;
  getBankingCompliance(userId: string): Promise<YemeniBankingCompliance | null>;
  updateBankingCompliance(id: string, dto: UpdateBankingComplianceDto, officerId: string): Promise<YemeniBankingCompliance>;
  approveBankingCompliance(id: string, officerId: string, notes?: string): Promise<YemeniBankingCompliance>;
  rejectBankingCompliance(id: string, officerId: string, reason: string): Promise<YemeniBankingCompliance>;

  // Eligibility checks
  isEligibleForPayment(userId: string): Promise<boolean>;
  getPaymentLimits(userId: string): Promise<{ monthly: number; single: number; annual: number }>;
}
```

---

## 3. Important Design Considerations for Future C# Migration

- **Use primitive types only**: All properties are `string`, `number`, `boolean`, `Date`, or arrays of these. Avoid using TypeScript-specific constructs like `readonly` in interfaces (though it's fine in classes). In C#, you'll use properties with `{ get; set; }` and `DateTime` for dates.
- **Async methods**: All service methods return `Promise<T>`, which translates to `Task<T>` in C#.
- **DTOs**: Use simple objects with optional fields. In C#, you might use records or classes with nullable reference types.
- **Enums**: Define string enums (like above). In C#, you'd create enums with the same values or use string constants.
- **Separation of concerns**: Keep domain entities free of any ORM annotations (like `@Entity()`). This makes them portable.
- **Repository pattern**: If you need data access interfaces, you can define them similarly. The service implementations will depend on repository interfaces, not concrete databases.

---

## 4. Next Steps in Nest.js

1. **Implement repositories** using TypeORM/Prisma that map to your PostgreSQL schema.
2. **Implement service classes** that implement the above interfaces, using the repositories.
3. **Create controllers** that handle HTTP requests, validate input, call the services, and return DTOs.
4. **Set up dependency injection** with Nest.js modules.

This architecture ensures that your core business logic is isolated from frameworks, making it easier to migrate to C# later by rewriting only the infrastructure layer (controllers, repositories, etc.) while reusing the domain entities and interfaces (or their C# equivalents).




--- 

Here is an expanded set of domain service interfaces covering the remaining functionality from your schema. These follow the same clean, framework-agnostic pattern and are designed to be easily translatable to C# later.

---

## 5. Additional Domain Service Interfaces

### 5.1 IReportCommentService

```typescript
// src/domain/interfaces/report-comment-service.interface.ts
import { ReportComment } from '../entities/report-comment.entity'; // you'll need to create this entity

export enum CommentType {
  PUBLIC = 'PUBLIC',
  INTERNAL = 'INTERNAL',
  ADMIN_ONLY = 'ADMIN_ONLY',
  SYSTEM = 'SYSTEM',
}

export enum CommentModerationStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  EDITED = 'EDITED',
}

export interface CreateCommentDto {
  reportId: string;
  userId: string;
  parentCommentId?: string;
  content: string;
  commentType?: CommentType;
  isMarkdown?: boolean;
  attachments?: any[];
  mentionedUsers?: string[];
  mentionedTeams?: string[];
}

export interface UpdateCommentDto {
  content?: string;
  editReason?: string;
}

export interface ModerateCommentDto {
  moderatorId: string;
  moderationStatus: CommentModerationStatus;
  moderationReason?: string;
}

export interface IReportCommentService {
  addComment(dto: CreateCommentDto): Promise<ReportComment>;
  getCommentById(id: string): Promise<ReportComment | null>;
  getCommentsByReport(reportId: string, includeInternal?: boolean): Promise<ReportComment[]>;
  updateComment(id: string, dto: UpdateCommentDto, userId: string): Promise<ReportComment>;
  deleteComment(id: string, userId: string): Promise<void>;
  moderateComment(id: string, dto: ModerateCommentDto): Promise<ReportComment>;
  addReaction(commentId: string, userId: string, reaction: string): Promise<void>;
  removeReaction(commentId: string, userId: string, reaction: string): Promise<void>;
}
```

### 5.2 IReportAttachmentService

```typescript
// src/domain/interfaces/report-attachment-service.interface.ts
import { ReportAttachment } from '../entities/report-attachment.entity';

export interface UploadAttachmentDto {
  reportId: string;
  commentId?: string;
  fileName: string;
  originalName: string;
  fileSizeBytes: number;
  mimeType: string;
  fileExtension: string;
  storageProvider: string;
  storageBucket: string;
  storageKey: string;
  storageRegion?: string;
  storageUrl?: string;
  storageUrlExpiresAt?: Date;
  hashSha256: string;
  hashMd5?: string;
  uploadedByUserId: string;
  description?: string;
  // Security scanning will be done asynchronously
}

export interface UpdateAttachmentDto {
  description?: string;
  accessLevel?: string;
}

export interface IReportAttachmentService {
  uploadAttachment(dto: UploadAttachmentDto): Promise<ReportAttachment>;
  getAttachmentById(id: string): Promise<ReportAttachment | null>;
  getAttachmentsByReport(reportId: string): Promise<ReportAttachment[]>;
  getAttachmentsByComment(commentId: string): Promise<ReportAttachment[]>;
  updateAttachment(id: string, dto: UpdateAttachmentDto, userId: string): Promise<ReportAttachment>;
  deleteAttachment(id: string, userId: string): Promise<void>;
  markAsScanned(id: string, scanResult: any): Promise<ReportAttachment>;
  markAsContainingPII(id: string, piiTypes: string[]): Promise<ReportAttachment>;
  markAsContainingSecrets(id: string, secretTypes: string[]): Promise<ReportAttachment>;
  generateSignedUrl(id: string, expiresInSeconds?: number): Promise<string>;
}
```

### 5.3 INotificationService

```typescript
// src/domain/interfaces/notification-service.interface.ts
import { Notification } from '../entities/notification.entity';
import { NotificationTemplate } from '../entities/notification-template.entity';

export interface SendNotificationDto {
  userId: string;
  templateKey: string;
  data: any; // template variables
  channels?: string[]; // override user preferences
  priority?: string;
  expiresAt?: Date;
  actionUrl?: string;
  actionLabel?: string;
  actionLabelArabic?: string;
}

export interface CreateNotificationDto {
  userId: string;
  title: string;
  titleArabic?: string;
  message: string;
  messageArabic?: string;
  messageHtml?: string;
  messageHtmlArabic?: string;
  data?: any;
  channels?: string[];
  priority?: string;
  expiresAt?: Date;
  actionUrl?: string;
  actionLabel?: string;
  actionLabelArabic?: string;
}

export interface INotificationService {
  // Template management
  getTemplate(key: string): Promise<NotificationTemplate | null>;
  createTemplate(template: Omit<NotificationTemplate, 'id' | 'createdAt' | 'updatedAt'>): Promise<NotificationTemplate>;
  updateTemplate(key: string, updates: Partial<NotificationTemplate>): Promise<NotificationTemplate>;

  // Sending
  sendNotification(dto: SendNotificationDto): Promise<Notification>;
  sendBulkNotifications(dtos: SendNotificationDto[]): Promise<Notification[]>;

  // Querying
  getNotificationById(id: string): Promise<Notification | null>;
  getUserNotifications(userId: string, includeRead?: boolean, limit?: number, offset?: number): Promise<Notification[]>;
  countUnread(userId: string): Promise<number>;

  // Management
  markAsRead(id: string, userId: string): Promise<void>;
  markAllAsRead(userId: string): Promise<void>;
  archiveNotification(id: string, userId: string): Promise<void>;
  deleteNotification(id: string, userId: string): Promise<void>;
}
```

### 5.4 IUserNotificationSettingsService

```typescript
// src/domain/interfaces/user-notification-settings-service.interface.ts
import { UserNotificationSettings } from '../entities/user-notification-settings.entity';

export interface UpdateNotificationSettingsDto {
  emailEnabled?: boolean;
  smsEnabled?: boolean;
  telegramEnabled?: boolean;
  inAppEnabled?: boolean;
  webhookEnabled?: boolean;
  categories?: Record<string, boolean>;
  quietHoursStart?: string; // HH:MM format
  quietHoursEnd?: string;
  quietHoursEnabled?: boolean;
  pauseOnYemeniHolidays?: boolean;
  maxDailyEmails?: number;
  maxDailySms?: number;
}

export interface IUserNotificationSettingsService {
  getSettings(userId: string): Promise<UserNotificationSettings>;
  updateSettings(userId: string, dto: UpdateNotificationSettingsDto): Promise<UserNotificationSettings>;
  resetToDefaults(userId: string): Promise<UserNotificationSettings>;
  shouldSend(userId: string, channel: string, category: string, currentTime?: Date): Promise<boolean>;
}
```

### 5.5 ISecurityEventService

```typescript
// src/domain/interfaces/security-event-service.interface.ts
import { SecurityEvent } from '../entities/security-event.entity';

export enum SecurityEventCategory {
  AUTHENTICATION = 'AUTHENTICATION',
  AUTHORIZATION = 'AUTHORIZATION',
  DATA_ACCESS = 'DATA_ACCESS',
  SYSTEM = 'SYSTEM',
  NETWORK = 'NETWORK',
  APPLICATION = 'APPLICATION',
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

export interface CreateSecurityEventDto {
  eventType: string;
  eventCategory: SecurityEventCategory;
  eventSubtype?: string;
  severity: SecurityEventSeverity;
  confidenceScore?: number;
  sourceIp?: string;
  sourceCountry?: string;
  sourceUserAgent?: string;
  userId?: string;
  sessionId?: string;
  affectedResource?: string;
  affectedEndpoint?: string;
  affectedEntityType?: string;
  affectedEntityId?: string;
  description: string;
  rawEvent?: any;
  normalizedEvent?: any;
  indicatorsOfCompromise?: any;
  involvesYemeniData?: boolean;
  requiresYemeniReporting?: boolean;
}

export interface UpdateSecurityEventDto {
  status?: SecurityEventStatus;
  actionTaken?: string;
  automatedResponse?: boolean;
  responseDetails?: any;
  resolvedBy?: string;
  resolutionNotes?: string;
  alertSent?: boolean;
  alertChannels?: string[];
  yemeniReportSubmitted?: boolean;
}

export interface ISecurityEventService {
  createEvent(dto: CreateSecurityEventDto): Promise<SecurityEvent>;
  getEventById(id: string): Promise<SecurityEvent | null>;
  getEvents(filters: {
    category?: SecurityEventCategory;
    severity?: SecurityEventSeverity;
    status?: SecurityEventStatus;
    userId?: string;
    startDate?: Date;
    endDate?: Date;
    involvesYemeniData?: boolean;
  }): Promise<SecurityEvent[]>;
  updateEvent(id: string, dto: UpdateSecurityEventDto, userId: string): Promise<SecurityEvent>;
  addNote(id: string, note: string, userId: string): Promise<SecurityEvent>;
  escalate(id: string, reason: string, userId: string): Promise<SecurityEvent>;
  triggerAlert(id: string, channels?: string[]): Promise<void>;
}
```

### 5.6 IAnomalyRuleService

```typescript
// src/domain/interfaces/anomaly-rule-service.interface.ts
import { AnomalyRule } from '../entities/anomaly-rule.entity';

export interface CreateAnomalyRuleDto {
  ruleName: string;
  ruleNameArabic?: string;
  ruleDescription?: string;
  ruleDescriptionArabic?: string;
  ruleType: string;
  conditions: any;
  timeWindow?: string; // ISO duration string
  appliesToYemeniOnly?: boolean;
  yemeniGovernorates?: string[];
  yemeniInstitutionTypes?: string[];
  actions: any;
  severity?: string;
  isSystemRule?: boolean;
  yemeniRegulationReference?: string;
  requiresYemeniApproval?: boolean;
}

export interface UpdateAnomalyRuleDto {
  ruleName?: string;
  ruleNameArabic?: string;
  ruleDescription?: string;
  ruleDescriptionArabic?: string;
  conditions?: any;
  timeWindow?: string | null;
  appliesToYemeniOnly?: boolean;
  yemeniGovernorates?: string[];
  yemeniInstitutionTypes?: string[];
  actions?: any;
  severity?: string;
  isActive?: boolean;
  yemeniRegulationReference?: string;
  requiresYemeniApproval?: boolean;
  yemeniApproved?: boolean;
}

export interface IAnomalyRuleService {
  createRule(dto: CreateAnomalyRuleDto, createdBy: string): Promise<AnomalyRule>;
  getRuleById(id: string): Promise<AnomalyRule | null>;
  getActiveRules(): Promise<AnomalyRule[]>;
  updateRule(id: string, dto: UpdateAnomalyRuleDto, updatedBy: string): Promise<AnomalyRule>;
  deleteRule(id: string): Promise<void>;
  activateRule(id: string): Promise<AnomalyRule>;
  deactivateRule(id: string): Promise<AnomalyRule>;
  recordTrigger(id: string, wasFalsePositive: boolean): Promise<void>;
  evaluateEvent(event: any): Promise<SecurityEvent[] | null>; // returns triggered events
}
```

### 5.7 IAuditLogService

```typescript
// src/domain/interfaces/audit-log-service.interface.ts
import { AuditLog } from '../entities/audit-log.entity';

export interface CreateAuditLogDto {
  action: string;
  actionType: string;
  entityType: string;
  entityId: string;
  userId?: string;
  userIp?: string;
  userAgent?: string;
  sessionId?: string;
  resourcePath?: string;
  httpMethod?: string;
  oldValuesHash?: string;
  newValuesHash?: string;
  diffHash?: string;
  requestId?: string;
  responseStatus?: number;
  responseTimeMs?: number;
  securityLevel?: string;
  requiresYemeniAudit?: boolean;
  yemeniAuditReference?: string;
}

export interface IAuditLogService {
  log(dto: CreateAuditLogDto): Promise<void>;
  getLogs(filters: {
    userId?: string;
    entityType?: string;
    entityId?: string;
    action?: string;
    startDate?: Date;
    endDate?: Date;
    requiresYemeniAudit?: boolean;
  }): Promise<AuditLog[]>;
  verifyChain(fromDate: Date, toDate: Date): Promise<boolean>; // verify integrity
  getTamperedLogs(): Promise<AuditLog[]>; // detect tampering
}
```

### 5.8 IComplianceRecordService

```typescript
// src/domain/interfaces/compliance-record-service.interface.ts
import { ComplianceRecord } from '../entities/compliance-record.entity';

export enum ComplianceRecordType {
  GDPR_REQUEST = 'GDPR_REQUEST',
  DATA_RETENTION = 'DATA_RETENTION',
  AUDIT_TRAIL = 'AUDIT_TRAIL',
  INCIDENT_REPORT = 'INCIDENT_REPORT',
  POLICY_ACKNOWLEDGMENT = 'POLICY_ACKNOWLEDGMENT',
  YEMENI_REGULATORY = 'YEMENI_REGULATORY',
}

export interface CreateComplianceRecordDto {
  recordType: ComplianceRecordType;
  referenceId: string;
  userId?: string;
  institutionId?: string;
  yemeniRegulationReference?: string;
  yemeniAuthority?: string;
  yemeniDeadline?: Date;
  requestData?: any;
  metadata?: any;
  dueDate?: Date;
  assignedToUserId?: string;
  createdByUserId: string;
}

export interface UpdateComplianceRecordDto {
  responseData?: any;
  status?: string;
  processedAt?: Date;
  completedAt?: Date;
  assignedToUserId?: string;
  completedByUserId?: string;
  yemeniComplianceOfficerId?: string;
}

export interface IComplianceRecordService {
  createRecord(dto: CreateComplianceRecordDto): Promise<ComplianceRecord>;
  getRecordById(id: string): Promise<ComplianceRecord | null>;
  getRecordByReference(referenceId: string): Promise<ComplianceRecord | null>;
  getRecordsByUser(userId: string): Promise<ComplianceRecord[]>;
  getRecordsByInstitution(institutionId: string): Promise<ComplianceRecord[]>;
  getPendingYemeniRecords(): Promise<ComplianceRecord[]>;
  updateRecord(id: string, dto: UpdateComplianceRecordDto, userId: string): Promise<ComplianceRecord>;
  fulfillRecord(id: string, responseData: any, completedBy: string): Promise<ComplianceRecord>;
  assignRecord(id: string, assigneeId: string, assignedBy: string): Promise<ComplianceRecord>;
  cancelRecord(id: string, reason: string, cancelledBy: string): Promise<ComplianceRecord>;
}
```

### 5.9 IRegulatoryReportService (Yemeni)

```typescript
// src/domain/interfaces/regulatory-report-service.interface.ts
import { YemeniRegulatoryReport } from '../entities/yemeni-regulatory-report.entity';

export enum ReportType {
  MONTHLY_TRANSACTIONS = 'MONTHLY_TRANSACTIONS',
  QUARTERLY_COMPLIANCE = 'QUARTERLY_COMPLIANCE',
  ANNUAL_AUDIT = 'ANNUAL_AUDIT',
  SUSPICIOUS_ACTIVITY = 'SUSPICIOUS_ACTIVITY',
  DATA_BREACH = 'DATA_BREACH',
  PAYMENT_DISCREPANCY = 'PAYMENT_DISCREPANCY',
  UPON_REQUEST = 'UPON_REQUEST',
}

export enum SubmissionStatus {
  DRAFT = 'DRAFT',
  READY = 'READY',
  SUBMITTED = 'SUBMITTED',
  ACKNOWLEDGED = 'ACKNOWLEDGED',
  REJECTED = 'REJECTED',
}

export interface GenerateRegulatoryReportDto {
  reportType: ReportType;
  reportingPeriodStart: Date;
  reportingPeriodEnd: Date;
  targetAuthority: string;
  authorityDepartment?: string;
  authorityContact?: string;
  generatedByUserId: string;
  isResubmission?: boolean;
  originalReportId?: string;
  resubmissionReason?: string;
}

export interface SubmitRegulatoryReportDto {
  reportId: string;
  submittedByUserId: string;
  submissionMethod: string;
  authorityReferenceId?: string;
  submissionConfirmation?: string;
}

export interface IRegulatoryReportService {
  generateReport(dto: GenerateRegulatoryReportDto): Promise<YemeniRegulatoryReport>;
  getReportById(id: string): Promise<YemeniRegulatoryReport | null>;
  getReportsByPeriod(type: ReportType, year: number, month?: number, quarter?: number): Promise<YemeniRegulatoryReport[]>;
  updateReportData(id: string, reportData: any, updatedBy: string): Promise<YemeniRegulatoryReport>;
  submitReport(dto: SubmitRegulatoryReportDto): Promise<YemeniRegulatoryReport>;
  acknowledgeReport(id: string, authorityReference: string): Promise<YemeniRegulatoryReport>;
  rejectReport(id: string, reason: string): Promise<YemeniRegulatoryReport>;
  archiveReport(id: string): Promise<YemeniRegulatoryReport>;
}
```

### 5.10 IInstitutionMemberService

```typescript
// src/domain/interfaces/institution-member-service.interface.ts
import { InstitutionMember } from '../entities/institution-member.entity';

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

export interface InviteMemberDto {
  institutionId: string;
  email: string; // to invite new user
  membershipType: MembershipType;
  title?: string;
  titleArabic?: string;
  department?: string;
  permissions?: {
    canManagePrograms?: boolean;
    canManageMembers?: boolean;
    canViewReports?: boolean;
    canTriageReports?: boolean;
    canPayBounties?: boolean;
    canManageSettings?: boolean;
  };
  invitedByUserId: string;
  requiresYemeniApproval?: boolean;
}

export interface AddExistingUserDto {
  institutionId: string;
  userId: string;
  membershipType: MembershipType;
  title?: string;
  titleArabic?: string;
  department?: string;
  permissions?: any;
  addedByUserId: string;
  requiresYemeniApproval?: boolean;
}

export interface UpdateMemberDto {
  membershipType?: MembershipType;
  title?: string;
  titleArabic?: string;
  department?: string;
  permissions?: any;
}

export interface IInstitutionMemberService {
  inviteMember(dto: InviteMemberDto): Promise<InstitutionMember>;
  acceptInvitation(token: string, userId: string): Promise<InstitutionMember>;
  addMember(dto: AddExistingUserDto): Promise<InstitutionMember>;
  getMemberById(id: string): Promise<InstitutionMember | null>;
  getMembersByInstitution(institutionId: string, status?: MembershipStatus): Promise<InstitutionMember[]>;
  getInstitutionsByUser(userId: string): Promise<InstitutionMember[]>;
  updateMember(id: string, dto: UpdateMemberDto, updatedBy: string): Promise<InstitutionMember>;
  suspendMember(id: string, reason: string, suspendedBy: string): Promise<InstitutionMember>;
  removeMember(id: string, removedBy: string): Promise<void>;
  approveYemeniMember(id: string, approvedBy: string): Promise<InstitutionMember>;
  transferOwnership(institutionId: string, newOwnerId: string, transferredBy: string): Promise<void>;
}
```

### 5.11 IRolePermissionService

```typescript
// src/domain/interfaces/role-permission-service.interface.ts
import { SystemRole } from '../entities/system-role.entity';
import { Permission } from '../entities/permission.entity';
import { RolePermission } from '../entities/role-permission.entity';
import { UserRole } from '../entities/user-role.entity';
import { UserPermission } from '../entities/user-permission.entity';

export interface CreateRoleDto {
  roleCode: string;
  roleName: string;
  roleNameArabic?: string;
  description?: string;
  descriptionArabic?: string;
  isSystemRole?: boolean;
  isDefaultRole?: boolean;
  precedenceLevel?: number;
  requiresYemeniVerification?: boolean;
  verificationLevelRequired?: string;
}

export interface CreatePermissionDto {
  permissionCode: string;
  permissionName: string;
  permissionNameArabic?: string;
  description?: string;
  descriptionArabic?: string;
  permissionCategory: string;
  riskLevel?: string;
  requiresYemeniApproval?: boolean;
  yemeniRegulationReference?: string;
}

export interface AssignRoleToUserDto {
  userId: string;
  roleId: string;
  assignedByUserId: string;
  scopeType?: string;
  scopeId?: string;
  expiresAt?: Date;
  assignmentReason?: string;
  requiresApproval?: boolean;
  yemeniApprovalRequired?: boolean;
}

export interface GrantPermissionToUserDto {
  userId: string;
  permissionId: string;
  grantedByUserId: string;
  scopeType?: string;
  scopeId?: string;
  isAllow?: boolean;
  isDeny?: boolean;
  precedence?: number;
  expiresAt?: Date;
  requiresApproval?: boolean;
}

export interface IRolePermissionService {
  // Role management
  createRole(dto: CreateRoleDto, createdBy: string): Promise<SystemRole>;
  getRoleById(id: string): Promise<SystemRole | null>;
  getRoleByCode(code: string): Promise<SystemRole | null>;
  getAllRoles(): Promise<SystemRole[]>;
  updateRole(id: string, updates: Partial<SystemRole>, updatedBy: string): Promise<SystemRole>;
  deleteRole(id: string): Promise<void>;

  // Permission management
  createPermission(dto: CreatePermissionDto, createdBy: string): Promise<Permission>;
  getPermissionById(id: string): Promise<Permission | null>;
  getPermissionByCode(code: string): Promise<Permission | null>;
  getAllPermissions(): Promise<Permission[]>;
  updatePermission(id: string, updates: Partial<Permission>, updatedBy: string): Promise<Permission>;
  deletePermission(id: string): Promise<void>;

  // Role-Permission assignments
  assignPermissionToRole(roleId: string, permissionId: string, grantedBy: string, scopeType?: string, scopeId?: string, expiresAt?: Date): Promise<RolePermission>;
  removePermissionFromRole(roleId: string, permissionId: string, scopeType?: string, scopeId?: string): Promise<void>;
  getRolePermissions(roleId: string): Promise<Permission[]>;

  // User-Role assignments
  assignRoleToUser(dto: AssignRoleToUserDto): Promise<UserRole>;
  removeRoleFromUser(userId: string, roleId: string, scopeType?: string, scopeId?: string): Promise<void>;
  getUserRoles(userId: string, includeExpired?: boolean): Promise<UserRole[]>;
  approveUserRoleAssignment(id: string, approvedBy: string, approvalNotes?: string): Promise<UserRole>;

  // User-Permission grants (overrides)
  grantUserPermission(dto: GrantPermissionToUserDto): Promise<UserPermission>;
  revokeUserPermission(userId: string, permissionId: string, scopeType?: string, scopeId?: string): Promise<void>;
  getUserEffectivePermissions(userId: string, scopeType?: string, scopeId?: string): Promise<string[]>; // returns permission codes

  // Authorization check
  checkPermission(userId: string, permissionCode: string, scopeType?: string, scopeId?: string): Promise<boolean>;
}
```

### 5.12 ISystemConfigurationService

```typescript
// src/domain/interfaces/system-configuration-service.interface.ts
import { SystemConfiguration } from '../entities/system-configuration.entity';

export interface SetConfigDto {
  configKey: string;
  configGroup?: string;
  configValue: any;
  dataType?: string;
  description?: string;
  descriptionArabic?: string;
  isEncrypted?: boolean;
  isSensitive?: boolean;
  accessLevel?: string;
  validationRules?: any;
  allowedValues?: any;
  environment?: string;
  yemeniRegulationReference?: string;
  requiresYemeniApproval?: boolean;
  changeReason?: string;
  updatedByUserId: string;
}

export interface ISystemConfigurationService {
  getConfig(key: string, environment?: string): Promise<SystemConfiguration | null>;
  getConfigValue<T>(key: string, defaultValue?: T, environment?: string): Promise<T>;
  setConfig(dto: SetConfigDto): Promise<SystemConfiguration>;
  updateConfig(key: string, updates: Partial<SystemConfiguration>, updatedBy: string): Promise<SystemConfiguration>;
  deleteConfig(key: string, environment?: string): Promise<void>;
  getAllConfigs(group?: string, environment?: string): Promise<SystemConfiguration[]>;
  refreshCache(): Promise<void>; // if caching is used
}
```

### 5.13 IBackupService

```typescript
// src/domain/interfaces/backup-service.interface.ts
import { BackupSchedule, BackupRecord } from '../entities/backup.entity';

export interface CreateBackupScheduleDto {
  scheduleName: string;
  description?: string;
  frequency: string;
  cronExpression?: string;
  retentionDays: number;
  maxBackups: number;
  backupType: string;
  tablesToBackup?: string[];
  excludeTables?: string[];
  storageProvider: string;
  storagePath: string;
  encryptionKeyId?: string;
  storeInYemen: boolean;
  yemeniStorageProvider?: string;
  isActive?: boolean;
  createdByUserId: string;
}

export interface UpdateBackupScheduleDto {
  scheduleName?: string;
  description?: string;
  frequency?: string;
  cronExpression?: string;
  retentionDays?: number;
  maxBackups?: number;
  backupType?: string;
  tablesToBackup?: string[];
  excludeTables?: string[];
  storageProvider?: string;
  storagePath?: string;
  encryptionKeyId?: string;
  storeInYemen?: boolean;
  yemeniStorageProvider?: string;
  isActive?: boolean;
}

export interface IBackupService {
  // Schedule management
  createSchedule(dto: CreateBackupScheduleDto): Promise<BackupSchedule>;
  getScheduleById(id: string): Promise<BackupSchedule | null>;
  getAllSchedules(): Promise<BackupSchedule[]>;
  updateSchedule(id: string, dto: UpdateBackupScheduleDto, updatedBy: string): Promise<BackupSchedule>;
  deleteSchedule(id: string): Promise<void>;
  activateSchedule(id: string): Promise<BackupSchedule>;
  deactivateSchedule(id: string): Promise<BackupSchedule>;

  // Backup execution
  executeBackup(scheduleId: string, triggeredBy?: string): Promise<BackupRecord>;
  executeManualBackup(options: {
    backupType: string;
    tables?: string[];
    storageProvider: string;
    storagePath: string;
    encryptionKeyId?: string;
    triggeredBy?: string;
  }): Promise<BackupRecord>;

  // Backup records
  getBackupRecord(id: string): Promise<BackupRecord | null>;
  getBackupRecords(scheduleId?: string, status?: string): Promise<BackupRecord[]>;
  verifyBackup(id: string): Promise<boolean>;
  restoreBackup(id: string, restoredBy: string, options?: { tables?: string[]; targetDatabase?: string }): Promise<void>;
  deleteBackupRecord(id: string): Promise<void>;
}
```

### 5.14 IYemeniHolidayService

```typescript
// src/domain/interfaces/yemeni-holiday-service.interface.ts
import { YemeniHoliday } from '../entities/yemeni-holiday.entity';

export interface CreateHolidayDto {
  holidayName: string;
  holidayNameArabic: string;
  holidayDate: Date;
  hijriDate?: string;
  gregorianYear: number;
  holidayType: string;
  holidaySubtype?: string;
  durationDays?: number;
  isRecurring?: boolean;
  affectsBanking?: boolean;
  affectsGovernment?: boolean;
  affectsBusiness?: boolean;
  governorates?: string[];
  cities?: string[];
  expectedDelayDays?: number;
  alternativeWorkingDays?: string[];
}

export interface IYemeniHolidayService {
  createHoliday(dto: CreateHolidayDto): Promise<YemeniHoliday>;
  getHolidayById(id: string): Promise<YemeniHoliday | null>;
  getHolidaysByDate(date: Date): Promise<YemeniHoliday[]>;
  getHolidaysByYear(year: number): Promise<YemeniHoliday[]>;
  getHolidaysBetween(start: Date, end: Date): Promise<YemeniHoliday[]>;
  updateHoliday(id: string, dto: Partial<CreateHolidayDto>): Promise<YemeniHoliday>;
  deleteHoliday(id: string): Promise<void>;
  isHoliday(date: Date, governorate?: string): Promise<boolean>;
  getNextBusinessDay(date: Date, businessDays?: number): Promise<Date>;
  calculateBusinessDays(start: Date, end: Date, excludeHolidays?: boolean): Promise<number>;
}
```

---

## 6. Repository Interfaces (Optional but Recommended)

If you want to follow the Repository pattern, you can define interfaces for data access. Example:

```typescript
// src/domain/interfaces/repositories/user-repository.interface.ts
import { User } from '../../entities/user.entity';

export interface IUserRepository {
  create(user: User): Promise<User>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findByUsername(username: string): Promise<User | null>;
  update(id: string, updates: Partial<User>): Promise<User>;
  delete(id: string): Promise<void>;
  // ... other specific queries
}
```

You would then implement these in the infrastructure layer using TypeORM/Prisma.

---

## 7. Summary

The provided interfaces cover all major functional areas of your Yemen Bug Bounty Platform:

- **User Management** (authentication, MFA, verification)
- **Institution & Program Management**
- **Report Management** (including comments, attachments)
- **Bounty & Payment Processing** (with Yemeni compliance)
- **Yemeni Compliance** (academic verification, banking, regulatory reporting)
- **Notifications & Preferences**
- **Security & Auditing** (events, anomaly detection, audit logs)
- **Administration** (roles/permissions, system config, backups)
- **Yemeni-specific** (holidays, regulatory reports)

Each interface is designed to be:

- **Framework-agnostic** – no dependencies on Nest.js, Express, or TypeORM.
- **Async** – all methods return Promises (Tasks in C#).
- **Clear and focused** – each service handles a specific domain.
- **Comprehensive** – covering all operations implied by your schema.

When you later migrate to C#, you can:

1. Copy these interfaces (converted to C# interfaces).
2. Re-implement the service classes in C# using Entity Framework or Dapper.
3. Keep the same method signatures, ensuring your application layer (use cases) remains unchanged.

This separation is the essence of Clean Architecture and will make the transition smooth.

---



Below are **comprehensive service interfaces** for NestJS (using `@Injectable()`) that cover every possible operation implied by your Yemen Bug Bounty Platform schema. Each interface is designed to be **rich, complete, and domain-driven**, allowing you to implement all platform capabilities while keeping a clear contract for future migration.

All DTOs are defined as TypeScript interfaces or classes (you can use `class-validator` later). Methods return `Promise<T>` for async operations.

---

## 1. Core User Service

```typescript
// src/domain/interfaces/user-service.interface.ts
import { User, AccountStatus, YemeniVerificationLevel, MfaType } from '../entities/user.entity';

export interface CreateUserDto {
  username: string;
  email: string;
  password: string;
  phoneCountryCode?: string;
  phoneNumber?: string;
  countryCode: string;
  governorate?: string;
  city?: string;
  preferredLanguage?: 'ar_YE' | 'en_US' | 'ar' | 'en';
  timezone?: string;
  fullName?: string;          // will be hashed
  dateOfBirth?: Date;          // will be hashed
  invitedByUserId?: string;
  registrationMethod?: 'WEB' | 'ACADEMIC_PORTAL' | 'GOVERNMENT_PORTAL' | 'INVITATION';
  registrationIp?: string;
  registrationUserAgent?: string;
}

export interface UpdateUserProfileDto {
  fullName?: string;
  dateOfBirth?: Date;
  phoneCountryCode?: string;
  phoneNumber?: string;
  governorate?: string;
  city?: string;
  preferredLanguage?: string;
  timezone?: string;
  profileImageUrl?: string;
  biography?: string;
  biographyArabic?: string;
  websiteUrl?: string;
  githubUsername?: string;
  linkedinUrl?: string;
  twitterUsername?: string;
  areasOfExpertise?: string[];
  certifications?: string[];
  toolsUsed?: string[];
  yearsOfExperience?: number;
}

export interface ChangePasswordDto {
  oldPassword: string;
  newPassword: string;
}

export interface EnableMfaDto {
  type: MfaType;
  secret: string;       // from authenticator
  backupCodes: string[]; // generated by service
}

export interface VerifyMfaDto {
  code: string;
}

export interface LoginDto {
  emailOrUsername: string;
  password: string;
  mfaCode?: string;
  ip?: string;
  userAgent?: string;
  country?: string;
}

export interface LoginResult {
  user: User;
  accessToken: string;
  refreshToken: string;
  mfaRequired: boolean;
  mfaType?: MfaType;
}

export interface IUserService {
  // Registration & Profile
  createUser(dto: CreateUserDto): Promise<User>;
  getUserById(id: string): Promise<User | null>;
  getUserByEmail(email: string): Promise<User | null>;
  getUserByUsername(username: string): Promise<User | null>;
  updateProfile(userId: string, dto: UpdateUserProfileDto): Promise<User>;
  deleteUser(userId: string): Promise<void>; // soft delete

  // Authentication
  login(dto: LoginDto): Promise<LoginResult>;
  logout(userId: string, sessionId: string): Promise<void>;
  refreshToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }>;
  changePassword(userId: string, dto: ChangePasswordDto): Promise<void>;
  requestPasswordReset(email: string): Promise<void>;
  resetPassword(token: string, newPassword: string): Promise<void>;

  // MFA
  enableMfa(userId: string, dto: EnableMfaDto): Promise<void>;
  disableMfa(userId: string, verificationCode: string): Promise<void>;
  generateMfaSecret(userId: string): Promise<{ secret: string; qrCode: string }>;
  verifyMfa(userId: string, dto: VerifyMfaDto): Promise<boolean>;
  getBackupCodes(userId: string, password: string): Promise<string[]>; // only after password confirmation

  // Account management
  suspendUser(userId: string, reason: string, suspendedBy: string): Promise<User>;
  activateUser(userId: string, activatedBy: string): Promise<User>;
  lockUser(userId: string, until: Date, reason: string, lockedBy: string): Promise<User>;
  unlockUser(userId: string, unlockedBy: string): Promise<User>;

  // Yemeni verification
  verifyYemeniResearcher(userId: string, level: YemeniVerificationLevel, verifiedBy: string): Promise<User>;
  revokeYemeniVerification(userId: string, reason: string, revokedBy: string): Promise<User>;
  isYemeniVerified(userId: string): Promise<boolean>;

  // Compliance
  acceptYemeniTerms(userId: string, version: number): Promise<User>;
  consentDataLocalization(userId: string): Promise<User>;

  // Statistics & reporting
  getUserStatistics(userId: string): Promise<UserStatsDto>;
  getTopResearchers(limit?: number, countryCode?: string): Promise<User[]>;

  // Risk assessment
  assessUserRisk(userId: string): Promise<number>;
  updateRiskScore(userId: string, score: number, assessedBy?: string): Promise<void>;
}

export interface UserStatsDto {
  reportsSubmitted: number;
  reportsAccepted: number;
  reportsAwarded: number;
  totalBountyEarned: number;
  yemeniBountyEarned: number;
  reputationScore: number;
  averageSeverityScore: number | null;
  institutionsHelped: number;
}
```

---

## 2. Institution Service

```typescript
// src/domain/interfaces/institution-service.interface.ts
import { Institution, InstitutionType, VerificationStatus, InstitutionStatus, SecurityMaturityLevel } from '../entities/institution.entity';

export interface CreateInstitutionDto {
  name: string;
  nameArabic?: string;
  legalName?: string;
  legalNameArabic?: string;
  description?: string;
  descriptionArabic?: string;
  contactEmail?: string;          // will be hashed
  securityEmail?: string;
  websiteUrl?: string;
  countryCode: string;
  governorate?: string;
  city?: string;
  address?: string;
  addressArabic?: string;
  institutionType: InstitutionType;
  sector?: string;
  subSector?: string;
  yemeniRegistrationNumber?: string;
  yemeniTaxNumber?: string;
  yemeniMinistryAffiliation?: string;
  createdByUserId: string;
}

export interface UpdateInstitutionDto {
  name?: string;
  nameArabic?: string;
  legalName?: string;
  legalNameArabic?: string;
  description?: string;
  descriptionArabic?: string;
  contactEmail?: string;
  securityEmail?: string;
  websiteUrl?: string;
  governorate?: string;
  city?: string;
  address?: string;
  addressArabic?: string;
  institutionType?: InstitutionType;
  sector?: string;
  subSector?: string;
  yemeniRegistrationNumber?: string;
  yemeniTaxNumber?: string;
  yemeniMinistryAffiliation?: string;
  status?: InstitutionStatus;
}

export interface VerifyInstitutionDto {
  verifiedBy: string;
  notes?: string;
  verificationData?: any;
}

export interface RejectInstitutionDto {
  rejectedBy: string;
  reason: string;
}

export interface EnableBountyProgramDto {
  minBountyAmount: number;
  maxBountyAmount: number;
  bountyCurrency?: string;
  acceptedPaymentMethods: string[];
  paymentTermsDays?: number;
  autoPaymentEnabled?: boolean;
  yemeniBankCode?: string;
  yemeniBankAccountHash?: string;
}

export interface IInstitutionService {
  // CRUD
  createInstitution(dto: CreateInstitutionDto): Promise<Institution>;
  getInstitutionById(id: string): Promise<Institution | null>;
  getInstitutions(filters?: { type?: InstitutionType; status?: InstitutionStatus; countryCode?: string }): Promise<Institution[]>;
  updateInstitution(id: string, dto: UpdateInstitutionDto, modifiedBy: string): Promise<Institution>;
  deleteInstitution(id: string): Promise<void>; // soft delete

  // Verification & compliance
  verifyInstitution(id: string, dto: VerifyInstitutionDto): Promise<Institution>;
  rejectInstitution(id: string, dto: RejectInstitutionDto): Promise<Institution>;
  suspendInstitution(id: string, reason: string, suspendedBy: string): Promise<Institution>;
  activateInstitution(id: string, activatedBy: string): Promise<Institution>;

  // Bounty program settings
  enableBountyProgram(id: string, dto: EnableBountyProgramDto, updatedBy: string): Promise<Institution>;
  disableBountyProgram(id: string, updatedBy: string): Promise<Institution>;
  updateBountySettings(id: string, settings: Partial<EnableBountyProgramDto>, updatedBy: string): Promise<Institution>;

  // Banking details (encrypted)
  setBankAccount(id: string, bankCode: string, accountNumber: string, accountHolder: string, setBy: string): Promise<void>;
  clearBankAccount(id: string, clearedBy: string): Promise<void>;

  // Statistics
  getInstitutionStats(id: string): Promise<InstitutionStatsDto>;
  refreshStatistics(id: string): Promise<void>;
}

export interface InstitutionStatsDto {
  totalPrograms: number;
  totalReports: number;
  totalBountiesPaid: number;
  totalYemeniResearchers: number;
  averageResponseTime: number; // days
  acceptanceRate: number;
}
```

---

## 3. Bounty Program Service

```typescript
// src/domain/interfaces/bounty-program-service.interface.ts
import { BountyProgram, ProgramStatus, ProgramVisibility } from '../entities/bounty-program.entity';

export interface CreateBountyProgramDto {
  institutionId: string;
  name: string;
  nameArabic?: string;
  slug?: string;
  description?: string;
  descriptionArabic?: string;
  shortDescription?: string;
  shortDescriptionArabic?: string;
  scopeDocument?: string;
  scopeDocumentArabic?: string;
  inScopeAssets?: any; // JSON
  outOfScopeAssets?: any; // JSON
  rulesOfEngagement?: string;
  rulesOfEngagementArabic?: string;
  testingGuidelines?: string;
  testingGuidelinesArabic?: string;
  prohibitedActions?: string;
  prohibitedActionsArabic?: string;
  legalTerms?: string;
  legalTermsArabic?: string;
  safeHarborPolicy?: boolean;
  yemeniLawsCompliant?: boolean;
  applicableYemeniLaws?: string[];
  requiresYemeniResidency?: boolean;
  yemeniMinistryApproval?: boolean;
  ministryApprovalReference?: string;
  bountyTable?: any; // JSON
  currency?: string;
  acceptYemeniRial?: boolean;
  rialExchangeRate?: number;
  acceptedPaymentMethods?: string[];
  requireYemeniBankAccount?: boolean;
  requireTaxDocument?: boolean;
  taxDocumentThresholdUsd?: number;
  allowAnonymousReports?: boolean;
  requirePgpEncryption?: boolean;
  requireVpn?: boolean;
  require2faForResearchers?: boolean;
  autoTriageEnabled?: boolean;
  visibility?: ProgramVisibility;
  targetYemeniStudents?: boolean;
  targetYemeniUniversities?: string[];
  yemeniGovernorateTarget?: string[];
  startDate?: Date;
  endDate?: Date;
  excludeYemeniHolidays?: boolean;
  holidayGracePeriodDays?: number;
  createdBy: string;
}

export interface UpdateBountyProgramDto {
  name?: string;
  nameArabic?: string;
  slug?: string;
  description?: string;
  descriptionArabic?: string;
  shortDescription?: string;
  shortDescriptionArabic?: string;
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
  safeHarborPolicy?: boolean;
  yemeniLawsCompliant?: boolean;
  applicableYemeniLaws?: string[];
  requiresYemeniResidency?: boolean;
  yemeniMinistryApproval?: boolean;
  ministryApprovalReference?: string;
  bountyTable?: any;
  currency?: string;
  acceptYemeniRial?: boolean;
  rialExchangeRate?: number;
  acceptedPaymentMethods?: string[];
  requireYemeniBankAccount?: boolean;
  requireTaxDocument?: boolean;
  taxDocumentThresholdUsd?: number;
  allowAnonymousReports?: boolean;
  requirePgpEncryption?: boolean;
  requireVpn?: boolean;
  require2faForResearchers?: boolean;
  autoTriageEnabled?: boolean;
  visibility?: ProgramVisibility;
  targetYemeniStudents?: boolean;
  targetYemeniUniversities?: string[];
  yemeniGovernorateTarget?: string[];
  startDate?: Date | null;
  endDate?: Date | null;
  excludeYemeniHolidays?: boolean;
  holidayGracePeriodDays?: number;
  programStatus?: ProgramStatus;
}

export interface IBountyProgramService {
  // CRUD
  createProgram(dto: CreateBountyProgramDto): Promise<BountyProgram>;
  getProgramById(id: string): Promise<BountyProgram | null>;
  getProgramBySlug(slug: string): Promise<BountyProgram | null>;
  getProgramsByInstitution(institutionId: string): Promise<BountyProgram[]>;
  getPublicPrograms(filters?: { visibility?: ProgramVisibility; institutionType?: string }): Promise<BountyProgram[]>;
  updateProgram(id: string, dto: UpdateBountyProgramDto, updatedBy: string): Promise<BountyProgram>;
  deleteProgram(id: string): Promise<void>; // soft delete

  // Status transitions
  publishProgram(id: string, publishedBy: string): Promise<BountyProgram>;
  pauseProgram(id: string, reason: string, pausedBy: string): Promise<BountyProgram>;
  closeProgram(id: string, reason: string, closedBy: string): Promise<BountyProgram>;

  // Access control
  grantAccess(programId: string, userId: string, accessType: 'VIEW' | 'SUBMIT' | 'REVIEW' | 'MANAGE', grantedBy: string, expiresAt?: Date): Promise<void>;
  revokeAccess(programId: string, userId: string, revokedBy: string): Promise<void>;
  checkAccess(programId: string, userId: string, requiredAccess: string): Promise<boolean>;

  // Statistics
  getProgramStats(programId: string): Promise<ProgramStatsDto>;
  refreshProgramStats(programId: string): Promise<void>;

  // Validation
  validateReportScope(programId: string, assetUrl: string, assetType: string): Promise<{ inScope: boolean; message?: string }>;
}

export interface ProgramStatsDto {
  totalReports: number;
  totalBountiesPaid: number;
  averageSeverity: string;
  acceptanceRate: number;
  averageTimeToTriage: number; // hours
  averageTimeToResolution: number; // days
  totalYemeniResearchers: number;
  yemeniAcceptanceRate: number;
}
```

---

## 4. Vulnerability Report Service

```typescript
// src/domain/interfaces/report-service.interface.ts
import { VulnerabilityReport, ReportStatus, CustomSeverity, DisclosureStatus, AssetType } from '../entities/vulnerability-report.entity';

export interface CreateReportDto {
  reporterId: string;
  isAnonymous?: boolean;
  allowContact?: boolean;
  reportSource?: string;
  institutionId: string;
  programId?: string;
  assetType: AssetType;
  assetName?: string;
  assetUrl?: string;
  assetIp?: string;
  assetDomain?: string;
  assetTechnology?: string[];
  title: string;
  vulnerabilityType: string;
  cweId?: number;
  cvssVector?: string;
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
  disclosureStatus?: DisclosureStatus;
  plannedDisclosureDate?: Date;
  isSensitive?: boolean;
  sensitivityLevel?: string;
  classificationReason?: string;
  containsYemeniData?: boolean;
  yemeniDataTypes?: string[];
  requiresYemeniApproval?: boolean;
}

export interface UpdateReportDto {
  title?: string;
  vulnerabilityType?: string;
  cweId?: number;
  cvssVector?: string;
  impactDescription?: string;
  attackScenario?: string;
  businessImpact?: string;
  technicalImpact?: string;
  affectedUsersCount?: string;
  stepsToReproduce?: string;
  pocDescription?: string;
  screenshotsUrls?: string[];
  videoUrl?: string;
  suggestedFix?: string;
  referencesUrl?: string[];
  disclosureStatus?: DisclosureStatus;
  plannedDisclosureDate?: Date | null;
  disclosureNotes?: string;
  isSensitive?: boolean;
  sensitivityLevel?: string;
  classificationReason?: string;
  containsYemeniData?: boolean;
  yemeniDataTypes?: string[];
  requiresYemeniApproval?: boolean;
}

export interface TriageReportDto {
  assignedTo?: string;
  triagePriority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  customSeverity?: CustomSeverity;
  severityOverrideReason?: string;
  status?: ReportStatus.TRIAGED | ReportStatus.ACCEPTED | ReportStatus.INFORMATIVE | ReportStatus.OUT_OF_SCOPE;
  triageNotes?: string;
  triagedBy: string;
}

export interface ResolveReportDto {
  resolvedBy: string;
  resolutionNotes?: string;
  fixVerified?: boolean;
}

export interface CloseReportDto {
  closedBy: string;
  reason?: string;
}

export interface DuplicateReportDto {
  originalReportId: string;
  userId: string;
}

export interface IReportService {
  // Submission
  createReport(dto: CreateReportDto): Promise<VulnerabilityReport>;
  getReportById(id: string): Promise<VulnerabilityReport | null>;
  getReportByReportId(reportId: string): Promise<VulnerabilityReport | null>;
  getReports(filters: {
    reporterId?: string;
    institutionId?: string;
    programId?: string;
    status?: ReportStatus[];
    severity?: CustomSeverity[];
    startDate?: Date;
    endDate?: Date;
    containsYemeniData?: boolean;
    assignedTo?: string;
  }): Promise<VulnerabilityReport[]>;

  // Updates
  updateReport(id: string, dto: UpdateReportDto, userId: string): Promise<VulnerabilityReport>;
  deleteReport(id: string, userId: string): Promise<void>;

  // Workflow
  triageReport(id: string, dto: TriageReportDto): Promise<VulnerabilityReport>;
  acceptReport(id: string, acceptedBy: string, notes?: string): Promise<VulnerabilityReport>;
  rejectReport(id: string, reason: string, rejectedBy: string): Promise<VulnerabilityReport>;
  markInProgress(id: string, assignedTo: string): Promise<VulnerabilityReport>;
  resolveReport(id: string, dto: ResolveReportDto): Promise<VulnerabilityReport>;
  closeReport(id: string, dto: CloseReportDto): Promise<VulnerabilityReport>;
  markDuplicate(id: string, dto: DuplicateReportDto): Promise<VulnerabilityReport>;

  // Disclosure
  scheduleDisclosure(id: string, date: Date, notes?: string, userId?: string): Promise<VulnerabilityReport>;
  discloseReport(id: string, userId?: string): Promise<VulnerabilityReport>;

  // Yemeni compliance
  requestYemeniApproval(id: string, requestedBy: string): Promise<VulnerabilityReport>;
  approveYemeni(id: string, approvedBy: string): Promise<VulnerabilityReport>;
  rejectYemeni(id: string, reason: string, rejectedBy: string): Promise<VulnerabilityReport>;

  // CVSS calculation
  calculateCvss(id: string, vector: string): Promise<{ score: number; severity: string }>;

  // Comments (handled by separate service, but can be aggregated here)
  addComment(reportId: string, userId: string, content: string, isInternal?: boolean, parentId?: string): Promise<Comment>;
  getComments(reportId: string, includeInternal?: boolean): Promise<Comment[]>;

  // Attachments
  addAttachment(reportId: string, fileInfo: any, uploadedBy: string): Promise<Attachment>;
  getAttachments(reportId: string): Promise<Attachment[]>;

  // Statistics
  getReportStats(reportId: string): Promise<ReportStats>;
}

export interface ReportStats {
  viewCount: number;
  commentCount: number;
  attachmentCount: number;
  lastViewedAt?: Date;
}
```

---

## 5. Bounty Service

```typescript
// src/domain/interfaces/bounty-service.interface.ts
import { Bounty, BountyStatus, PaymentMethod } from '../entities/bounty.entity';

export interface CreateBountyDto {
  reportId: string;
  baseAmount: number;
  bonusAmount?: number;
  currency?: string;
  yemeniRialAmount?: number;
  exchangeRate?: number;
  exchangeRateDate?: Date;
  createdBy?: string; // user who sets the bounty
}

export interface ApproveBountyDto {
  approvedBy: string;
  approvalNotes?: string;
  yemeniComplianceApproved?: boolean;
  yemeniComplianceOfficerId?: string;
  yemeniComplianceNotes?: string;
}

export interface RejectBountyDto {
  rejectedBy: string;
  rejectionReason: string;
}

export interface PayBountyDto {
  paidBy: string;
  paymentMethod: PaymentMethod;
  paymentReference?: string;
  transactionId?: string;
  paymentProofUrl?: string;
}

export interface IBountyService {
  // Management
  createBounty(dto: CreateBountyDto): Promise<Bounty>;
  getBountyById(id: string): Promise<Bounty | null>;
  getBountyByReportId(reportId: string): Promise<Bounty | null>;
  getBounties(filters: { institutionId?: string; programId?: string; status?: BountyStatus[] }): Promise<Bounty[]>;

  updateBounty(id: string, updates: Partial<Bounty>, updatedBy: string): Promise<Bounty>;
  deleteBounty(id: string): Promise<void>;

  // Workflow
  approveBounty(id: string, dto: ApproveBountyDto): Promise<Bounty>;
  rejectBounty(id: string, dto: RejectBountyDto): Promise<Bounty>;
  markAsPaid(id: string, dto: PayBountyDto): Promise<Bounty>;
  cancelBounty(id: string, reason: string, cancelledBy: string): Promise<Bounty>;
  holdBounty(id: string, reason: string, heldBy: string): Promise<Bounty>;
  releaseHold(id: string, releasedBy: string): Promise<Bounty>;

  // Compliance
  submitForYemeniCompliance(id: string, submittedBy: string): Promise<Bounty>;
  approveYemeniCompliance(id: string, officerId: string, notes?: string): Promise<Bounty>;
  rejectYemeniCompliance(id: string, officerId: string, reason: string): Promise<Bounty>;

  // Statistics
  getBountyStats(institutionId?: string): Promise<BountyAggregateStats>;
}

export interface BountyAggregateStats {
  totalBounties: number;
  totalAmountPaid: number;
  averageBountyAmount: number;
  bySeverity: Record<string, { count: number; total: number }>;
  yemeniShare: { count: number; amount: number };
}
```

---

## 6. Bounty Payment Service

```typescript
// src/domain/interfaces/bounty-payment-service.interface.ts
import { BountyPayment, PaymentStatus } from '../entities/bounty-payment.entity';

export interface InitiateBountyPaymentDto {
  bountyId: string;
  paymentMethod: string;
  paymentProvider?: string;
  hackerNotes?: string;
  requestedBy: string;
}

export interface ProcessYemeniComplianceDto {
  complianceOfficerId: string;
  yemeniSanctionsCheckPassed: boolean;
  yemeniPepCheckPassed: boolean;
  yemeniAmlCheckPassed: boolean;
  centralBankApprovalObtained?: boolean;
  centralBankApprovalRef?: string;
  yemeniTaxDeducted?: boolean;
  taxAmount?: number;
  taxPercentage?: number;
  yemeniComplianceNotes?: string;
}

export interface ApprovePaymentDto {
  approvedBy: string;
  approvedAmount?: number; // if different from requested
  approvalNotes?: string;
}

export interface CompletePaymentDto {
  completedBy: string;
  paidAmount: number;
  transactionId?: string;
  paymentProofUrl?: string;
  yemeniBankTransactionRef?: string;
  yemeniCentralBankRef?: string;
  westernUnionMtcnHash?: string;
}

export interface IBountyPaymentService {
  // Lifecycle
  initiatePayment(dto: InitiateBountyPaymentDto): Promise<BountyPayment>;
  getPaymentById(id: string): Promise<BountyPayment | null>;
  getPaymentsByBounty(bountyId: string): Promise<BountyPayment[]>;
  getPaymentsByHacker(hackerId: string, status?: PaymentStatus[]): Promise<BountyPayment[]>;
  getPaymentsByInstitution(institutionId: string, status?: PaymentStatus[]): Promise<BountyPayment[]>;

  // Compliance
  processYemeniCompliance(id: string, dto: ProcessYemeniComplianceDto): Promise<BountyPayment>;
  approvePayment(id: string, dto: ApprovePaymentDto): Promise<BountyPayment>;
  rejectPayment(id: string, reason: string, rejectedBy: string): Promise<BountyPayment>;

  // Processing
  markAsProcessing(id: string): Promise<BountyPayment>;
  markAsWaitingBank(id: string): Promise<BountyPayment>;
  completePayment(id: string, dto: CompletePaymentDto): Promise<BountyPayment>;
  failPayment(id: string, reason: string, failedBy: string): Promise<BountyPayment>;
  holdPayment(id: string, reason: string, heldBy: string): Promise<BountyPayment>;

  // Cancellation
  cancelPayment(id: string, reason: string, cancelledBy: string): Promise<BountyPayment>;

  // Reporting
  generateYemeniRegulatoryReport(periodStart: Date, periodEnd: Date): Promise<any>; // returns report data
}
```

---

## 7. Yemeni Compliance Service (Academic & Banking)

```typescript
// src/domain/interfaces/yemeni-compliance-service.interface.ts
import { YemeniAcademicVerification, AcademicVerificationStatus, VerificationMethod } from '../entities/yemeni-academic-verification.entity';
import { YemeniBankingCompliance, BankingComplianceStatus, KYCLevel, AccountType, NationalIdType } from '../entities/yemeni-banking-compliance.entity';

export interface SubmitAcademicVerificationDto {
  userId: string;
  universityId: string;
  studentId: string;
  studentIdType?: string;
  academicProgram?: string;
  enrollmentYear?: number;
  expectedGraduationYear?: number;
  verificationMethod: VerificationMethod;
  officialEmail?: string;
  documentReferences?: any[];
}

export interface VerifyAcademicDto {
  verifierId: string;
  verificationStatus: AcademicVerificationStatus;
  verificationNotes?: string;
  verificationCompletedAt?: Date;
  verificationExpiresAt?: Date;
}

export interface SubmitBankingComplianceDto {
  userId: string;
  bankCode: string;
  accountType: AccountType;
  accountNumber: string;
  accountHolderName: string;
  branchCity?: string;
  branchCode?: string;
  nationalId: string;
  nationalIdType: NationalIdType;
  taxNumber?: string;
  taxCertificateUrl?: string;
}

export interface UpdateBankingComplianceDto {
  centralBankRegistered?: boolean;
  centralBankReference?: string;
  amlCheckPassed?: boolean;
  amlCheckDate?: Date;
  amlCheckReference?: string;
  kycCompleted?: boolean;
  kycCompletedAt?: Date;
  kycLevel?: KYCLevel;
  sanctionsCheckPassed?: boolean;
  sanctionsCheckDate?: Date;
  complianceStatus?: BankingComplianceStatus;
  complianceNotes?: string;
}

export interface IYemeniComplianceService {
  // Academic verification
  submitAcademicVerification(dto: SubmitAcademicVerificationDto): Promise<YemeniAcademicVerification>;
  getAcademicVerification(userId: string): Promise<YemeniAcademicVerification | null>;
  getAcademicVerificationById(id: string): Promise<YemeniAcademicVerification | null>;
  verifyAcademic(id: string, dto: VerifyAcademicDto): Promise<YemeniAcademicVerification>;
  renewAcademicVerification(id: string, requestedBy: string): Promise<YemeniAcademicVerification>;
  expireAcademicVerification(id: string): Promise<void>;

  // Banking compliance
  submitBankingCompliance(dto: SubmitBankingComplianceDto): Promise<YemeniBankingCompliance>;
  getBankingCompliance(userId: string): Promise<YemeniBankingCompliance | null>;
  getBankingComplianceById(id: string): Promise<YemeniBankingCompliance | null>;
  updateBankingCompliance(id: string, dto: UpdateBankingComplianceDto, officerId: string): Promise<YemeniBankingCompliance>;
  approveBankingCompliance(id: string, officerId: string, notes?: string): Promise<YemeniBankingCompliance>;
  rejectBankingCompliance(id: string, officerId: string, reason: string): Promise<YemeniBankingCompliance>;
  suspendBankingCompliance(id: string, reason: string, officerId: string): Promise<YemeniBankingCompliance>;

  // Eligibility & limits
  isEligibleForPayment(userId: string): Promise<{ eligible: boolean; reason?: string }>;
  getPaymentLimits(userId: string): Promise<{ monthly: number; single: number; annual: number; used: { monthly: number; annual: number } }>;

  // Verification status
  getUserComplianceStatus(userId: string): Promise<{
    academic: AcademicVerificationStatus | null;
    banking: BankingComplianceStatus | null;
    overall: 'FULL' | 'PARTIAL' | 'NONE';
  }>;
}
```

---

## 8. Notification Service

```typescript
// src/domain/interfaces/notification-service.interface.ts
import { Notification, NotificationTemplate } from '../entities/notification.entity';

export interface SendNotificationDto {
  userId: string;
  templateKey: string;
  data: Record<string, any>;
  channels?: string[];
  priority?: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  expiresAt?: Date;
  actionUrl?: string;
  actionLabel?: string;
  actionLabelArabic?: string;
}

export interface CreateTemplateDto {
  templateKey: string;
  templateName: string;
  templateNameArabic?: string;
  description?: string;
  descriptionArabic?: string;
  subjectTemplate?: string;
  subjectTemplateArabic?: string;
  bodyTemplate: string;
  bodyTemplateArabic?: string;
  bodyHtmlTemplate?: string;
  bodyHtmlTemplateArabic?: string;
  channels: string[];
  category?: string;
  forYemeniUsersOnly?: boolean;
}

export interface INotificationService {
  // Templates
  createTemplate(dto: CreateTemplateDto): Promise<NotificationTemplate>;
  getTemplate(key: string): Promise<NotificationTemplate | null>;
  updateTemplate(key: string, updates: Partial<CreateTemplateDto>): Promise<NotificationTemplate>;
  deleteTemplate(key: string): Promise<void>;

  // Sending
  sendNotification(dto: SendNotificationDto): Promise<Notification>;
  sendBulkNotifications(dtos: SendNotificationDto[]): Promise<Notification[]>;
  sendSystemNotification(userIds: string[], title: string, message: string, data?: any): Promise<void>;

  // Retrieval
  getUserNotifications(userId: string, options?: { unreadOnly?: boolean; limit?: number; offset?: number }): Promise<Notification[]>;
  countUnread(userId: string): Promise<number>;
  getNotificationById(id: string): Promise<Notification | null>;

  // Management
  markAsRead(id: string, userId: string): Promise<void>;
  markAllAsRead(userId: string): Promise<void>;
  archiveNotification(id: string, userId: string): Promise<void>;
  deleteNotification(id: string, userId: string): Promise<void>;
}
```

---

## 9. Security Event Service

```typescript
// src/domain/interfaces/security-event-service.interface.ts
import { SecurityEvent, SecurityEventSeverity, SecurityEventStatus, SecurityEventCategory } from '../entities/security-event.entity';

export interface CreateSecurityEventDto {
  eventType: string;
  eventCategory: SecurityEventCategory;
  eventSubtype?: string;
  severity: SecurityEventSeverity;
  confidenceScore?: number;
  sourceIp?: string;
  sourceCountry?: string;
  sourceUserAgent?: string;
  userId?: string;
  sessionId?: string;
  affectedResource?: string;
  affectedEndpoint?: string;
  affectedEntityType?: string;
  affectedEntityId?: string;
  description: string;
  rawEvent?: any;
  normalizedEvent?: any;
  indicatorsOfCompromise?: any;
  involvesYemeniData?: boolean;
  requiresYemeniReporting?: boolean;
}

export interface UpdateSecurityEventDto {
  status?: SecurityEventStatus;
  actionTaken?: string;
  automatedResponse?: boolean;
  responseDetails?: any;
  resolvedBy?: string;
  resolutionNotes?: string;
  alertSent?: boolean;
  alertChannels?: string[];
  yemeniReportSubmitted?: boolean;
}

export interface ISecurityEventService {
  // Event creation
  createEvent(dto: CreateSecurityEventDto): Promise<SecurityEvent>;
  createMultipleEvents(dtos: CreateSecurityEventDto[]): Promise<SecurityEvent[]>;

  // Querying
  getEventById(id: string): Promise<SecurityEvent | null>;
  getEvents(filters: {
    category?: SecurityEventCategory;
    severity?: SecurityEventSeverity;
    status?: SecurityEventStatus;
    userId?: string;
    startDate?: Date;
    endDate?: Date;
    involvesYemeniData?: boolean;
  }): Promise<SecurityEvent[]>;

  // Updates
  updateEvent(id: string, dto: UpdateSecurityEventDto, userId: string): Promise<SecurityEvent>;
  addNote(id: string, note: string, userId: string): Promise<SecurityEvent>;
  escalate(id: string, reason: string, userId: string): Promise<SecurityEvent>;
  resolveEvent(id: string, resolutionNotes: string, resolvedBy: string): Promise<SecurityEvent>;

  // Alerting
  triggerAlert(id: string, channels?: string[]): Promise<void>;
  acknowledgeAlert(id: string, userId: string): Promise<void>;

  // Yemeni reporting
  markAsReportedToYemeni(id: string, reportId: string): Promise<void>;
}
```

---

## 10. Audit Log Service

```typescript
// src/domain/interfaces/audit-log-service.interface.ts
import { AuditLog } from '../entities/audit-log.entity';

export interface CreateAuditLogDto {
  action: string;
  actionType: 'CREATE' | 'READ' | 'UPDATE' | 'DELETE' | 'SYSTEM' | 'AUTHENTICATION';
  entityType: string;
  entityId: string;
  userId?: string;
  userIp?: string;
  userAgent?: string;
  sessionId?: string;
  resourcePath?: string;
  httpMethod?: string;
  oldValuesHash?: string;
  newValuesHash?: string;
  diffHash?: string;
  requestId?: string;
  responseStatus?: number;
  responseTimeMs?: number;
  securityLevel?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  requiresYemeniAudit?: boolean;
  yemeniAuditReference?: string;
}

export interface IAuditLogService {
  log(dto: CreateAuditLogDto): Promise<void>;
  logMany(dtos: CreateAuditLogDto[]): Promise<void>;

  // Querying
  getLogs(filters: {
    userId?: string;
    entityType?: string;
    entityId?: string;
    action?: string;
    startDate?: Date;
    endDate?: Date;
    requiresYemeniAudit?: boolean;
  }): Promise<AuditLog[]>;

  // Chain verification (tamper-proof)
  verifyChain(fromDate: Date, toDate: Date): Promise<{ valid: boolean; tamperedBlocks?: string[] }>;
  getTamperedLogs(): Promise<AuditLog[]>;

  // Export
  exportLogs(format: 'json' | 'csv', filters?: any): Promise<string>; // returns file path or content
}
```

---

## 11. Compliance Record Service

```typescript
// src/domain/interfaces/compliance-record-service.interface.ts
import { ComplianceRecord, ComplianceRecordType } from '../entities/compliance-record.entity';

export interface CreateComplianceRecordDto {
  recordType: ComplianceRecordType;
  referenceId: string;
  userId?: string;
  institutionId?: string;
  yemeniRegulationReference?: string;
  yemeniAuthority?: string;
  yemeniDeadline?: Date;
  requestData?: any;
  metadata?: any;
  dueDate?: Date;
  assignedToUserId?: string;
  createdByUserId: string;
}

export interface UpdateComplianceRecordDto {
  responseData?: any;
  status?: string;
  processedAt?: Date;
  completedAt?: Date;
  assignedToUserId?: string;
  completedByUserId?: string;
  yemeniComplianceOfficerId?: string;
}

export interface IComplianceRecordService {
  createRecord(dto: CreateComplianceRecordDto): Promise<ComplianceRecord>;
  getRecordById(id: string): Promise<ComplianceRecord | null>;
  getRecordByReference(referenceId: string): Promise<ComplianceRecord | null>;
  getRecordsByUser(userId: string): Promise<ComplianceRecord[]>;
  getRecordsByInstitution(institutionId: string): Promise<ComplianceRecord[]>;
  getPendingYemeniRecords(): Promise<ComplianceRecord[]>;
  updateRecord(id: string, dto: UpdateComplianceRecordDto, userId: string): Promise<ComplianceRecord>;
  fulfillRecord(id: string, responseData: any, completedBy: string): Promise<ComplianceRecord>;
  assignRecord(id: string, assigneeId: string, assignedBy: string): Promise<ComplianceRecord>;
  cancelRecord(id: string, reason: string, cancelledBy: string): Promise<ComplianceRecord>;
}
```

---

## 12. Role & Permission Service

```typescript
// src/domain/interfaces/role-permission-service.interface.ts
import { SystemRole, Permission, RolePermission, UserRole, UserPermission } from '../entities/rbac.entity';

export interface CreateRoleDto {
  roleCode: string;
  roleName: string;
  roleNameArabic?: string;
  description?: string;
  descriptionArabic?: string;
  isSystemRole?: boolean;
  isDefaultRole?: boolean;
  precedenceLevel?: number;
  requiresYemeniVerification?: boolean;
  verificationLevelRequired?: string;
}

export interface CreatePermissionDto {
  permissionCode: string;
  permissionName: string;
  permissionNameArabic?: string;
  description?: string;
  descriptionArabic?: string;
  permissionCategory: string;
  riskLevel?: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';
  requiresYemeniApproval?: boolean;
  yemeniRegulationReference?: string;
}

export interface AssignRoleToUserDto {
  userId: string;
  roleId: string;
  assignedByUserId: string;
  scopeType?: 'GLOBAL' | 'INSTITUTION' | 'PROGRAM';
  scopeId?: string;
  expiresAt?: Date;
  assignmentReason?: string;
  requiresApproval?: boolean;
  yemeniApprovalRequired?: boolean;
}

export interface GrantPermissionToUserDto {
  userId: string;
  permissionId: string;
  grantedByUserId: string;
  scopeType?: 'GLOBAL' | 'INSTITUTION' | 'PROGRAM';
  scopeId?: string;
  isAllow?: boolean;
  isDeny?: boolean;
  precedence?: number;
  expiresAt?: Date;
  requiresApproval?: boolean;
}

export interface IRolePermissionService {
  // Role management
  createRole(dto: CreateRoleDto, createdBy: string): Promise<SystemRole>;
  getRoleById(id: string): Promise<SystemRole | null>;
  getRoleByCode(code: string): Promise<SystemRole | null>;
  getAllRoles(): Promise<SystemRole[]>;
  updateRole(id: string, updates: Partial<SystemRole>, updatedBy: string): Promise<SystemRole>;
  deleteRole(id: string): Promise<void>;

  // Permission management
  createPermission(dto: CreatePermissionDto, createdBy: string): Promise<Permission>;
  getPermissionById(id: string): Promise<Permission | null>;
  getPermissionByCode(code: string): Promise<Permission | null>;
  getAllPermissions(): Promise<Permission[]>;
  updatePermission(id: string, updates: Partial<Permission>, updatedBy: string): Promise<Permission>;
  deletePermission(id: string): Promise<void>;

  // Role-Permission assignments
  assignPermissionToRole(roleId: string, permissionId: string, grantedBy: string, scopeType?: string, scopeId?: string, expiresAt?: Date): Promise<RolePermission>;
  removePermissionFromRole(roleId: string, permissionId: string, scopeType?: string, scopeId?: string): Promise<void>;
  getRolePermissions(roleId: string): Promise<Permission[]>;

  // User-Role assignments
  assignRoleToUser(dto: AssignRoleToUserDto): Promise<UserRole>;
  removeRoleFromUser(userId: string, roleId: string, scopeType?: string, scopeId?: string): Promise<void>;
  getUserRoles(userId: string, includeExpired?: boolean): Promise<UserRole[]>;
  approveUserRoleAssignment(id: string, approvedBy: string, approvalNotes?: string): Promise<UserRole>;

  // User-Permission grants (overrides)
  grantUserPermission(dto: GrantPermissionToUserDto): Promise<UserPermission>;
  revokeUserPermission(userId: string, permissionId: string, scopeType?: string, scopeId?: string): Promise<void>;
  getUserEffectivePermissions(userId: string, scopeType?: string, scopeId?: string): Promise<string[]>; // returns permission codes

  // Authorization check
  checkPermission(userId: string, permissionCode: string, scopeType?: string, scopeId?: string): Promise<boolean>;
}
```

---

## 13. Institution Member Service

```typescript
// src/domain/interfaces/institution-member-service.interface.ts
import { InstitutionMember, MembershipType, MembershipStatus } from '../entities/institution-member.entity';

export interface InviteMemberDto {
  institutionId: string;
  email: string; // to invite new user
  membershipType: MembershipType;
  title?: string;
  titleArabic?: string;
  department?: string;
  permissions?: {
    canManagePrograms?: boolean;
    canManageMembers?: boolean;
    canViewReports?: boolean;
    canTriageReports?: boolean;
    canPayBounties?: boolean;
    canManageSettings?: boolean;
  };
  invitedByUserId: string;
  requiresYemeniApproval?: boolean;
}

export interface AddExistingUserDto {
  institutionId: string;
  userId: string;
  membershipType: MembershipType;
  title?: string;
  titleArabic?: string;
  department?: string;
  permissions?: any;
  addedByUserId: string;
  requiresYemeniApproval?: boolean;
}

export interface UpdateMemberDto {
  membershipType?: MembershipType;
  title?: string;
  titleArabic?: string;
  department?: string;
  permissions?: any;
  membershipStatus?: MembershipStatus;
}

export interface IInstitutionMemberService {
  inviteMember(dto: InviteMemberDto): Promise<InstitutionMember>;
  acceptInvitation(token: string, userId: string): Promise<InstitutionMember>;
  addMember(dto: AddExistingUserDto): Promise<InstitutionMember>;

  getMemberById(id: string): Promise<InstitutionMember | null>;
  getMembersByInstitution(institutionId: string, status?: MembershipStatus): Promise<InstitutionMember[]>;
  getInstitutionsByUser(userId: string): Promise<InstitutionMember[]>;

  updateMember(id: string, dto: UpdateMemberDto, updatedBy: string): Promise<InstitutionMember>;
  suspendMember(id: string, reason: string, suspendedBy: string): Promise<InstitutionMember>;
  removeMember(id: string, removedBy: string): Promise<void>;

  approveYemeniMember(id: string, approvedBy: string): Promise<InstitutionMember>;

  transferOwnership(institutionId: string, newOwnerId: string, transferredBy: string): Promise<void>;
}
```

---

## 14. Program Access Service (specific to BountyProgram)

```typescript
// src/domain/interfaces/program-access-service.interface.ts
import { ProgramAccess } from '../entities/program-access.entity';

export interface GrantProgramAccessDto {
  programId: string;
  userId?: string;
  groupId?: string;
  institutionId?: string;
  accessType: 'VIEW' | 'SUBMIT' | 'REVIEW' | 'MANAGE' | 'OWNER';
  grantedBy: string;
  expiresAt?: Date;
  requiresYemeniApproval?: boolean;
}

export interface IProgramAccessService {
  grantAccess(dto: GrantProgramAccessDto): Promise<ProgramAccess>;
  revokeAccess(programId: string, userId: string, revokedBy: string): Promise<void>;
  checkAccess(programId: string, userId: string, requiredAccess: string): Promise<boolean>;
  getProgramAccessors(programId: string): Promise<ProgramAccess[]>;
}
```

---

## 15. Report Comment Service

```typescript
// src/domain/interfaces/report-comment-service.interface.ts
import { ReportComment } from '../entities/report-comment.entity';

export interface CreateCommentDto {
  reportId: string;
  userId: string;
  parentCommentId?: string;
  content: string;
  commentType?: 'PUBLIC' | 'INTERNAL' | 'ADMIN_ONLY' | 'SYSTEM';
  isMarkdown?: boolean;
  attachments?: any[];
  mentionedUsers?: string[];
  mentionedTeams?: string[];
}

export interface UpdateCommentDto {
  content?: string;
  editReason?: string;
}

export interface ModerateCommentDto {
  moderatorId: string;
  moderationStatus: 'PENDING' | 'APPROVED' | 'REJECTED' | 'EDITED';
  moderationReason?: string;
}

export interface IReportCommentService {
  addComment(dto: CreateCommentDto): Promise<ReportComment>;
  getCommentById(id: string): Promise<ReportComment | null>;
  getCommentsByReport(reportId: string, includeInternal?: boolean): Promise<ReportComment[]>;
  updateComment(id: string, dto: UpdateCommentDto, userId: string): Promise<ReportComment>;
  deleteComment(id: string, userId: string): Promise<void>;
  moderateComment(id: string, dto: ModerateCommentDto): Promise<ReportComment>;
  addReaction(commentId: string, userId: string, reaction: string): Promise<void>;
  removeReaction(commentId: string, userId: string, reaction: string): Promise<void>;
}
```

---

## 16. Report Attachment Service

```typescript
// src/domain/interfaces/report-attachment-service.interface.ts
import { ReportAttachment } from '../entities/report-attachment.entity';

export interface UploadAttachmentDto {
  reportId: string;
  commentId?: string;
  fileName: string;
  originalName: string;
  fileSizeBytes: number;
  mimeType: string;
  fileExtension: string;
  storageProvider: string;
  storageBucket: string;
  storageKey: string;
  storageRegion?: string;
  storageUrl?: string;
  storageUrlExpiresAt?: Date;
  hashSha256: string;
  hashMd5?: string;
  uploadedByUserId: string;
  description?: string;
}

export interface UpdateAttachmentDto {
  description?: string;
  accessLevel?: 'PRIVATE' | 'INTERNAL' | 'PUBLIC';
}

export interface IReportAttachmentService {
  uploadAttachment(dto: UploadAttachmentDto): Promise<ReportAttachment>;
  getAttachmentById(id: string): Promise<ReportAttachment | null>;
  getAttachmentsByReport(reportId: string): Promise<ReportAttachment[]>;
  getAttachmentsByComment(commentId: string): Promise<ReportAttachment[]>;
  updateAttachment(id: string, dto: UpdateAttachmentDto, userId: string): Promise<ReportAttachment>;
  deleteAttachment(id: string, userId: string): Promise<void>;

  // Security scanning
  markAsScanned(id: string, scanResult: any): Promise<ReportAttachment>;
  markAsContainingPII(id: string, piiTypes: string[]): Promise<ReportAttachment>;
  markAsContainingSecrets(id: string, secretTypes: string[]): Promise<ReportAttachment>;

  // Signed URLs
  generateSignedUrl(id: string, expiresInSeconds?: number): Promise<string>;
}
```

---

## 17. Yemeni Holiday Service

```typescript
// src/domain/interfaces/yemeni-holiday-service.interface.ts
import { YemeniHoliday } from '../entities/yemeni-holiday.entity';

export interface CreateHolidayDto {
  holidayName: string;
  holidayNameArabic: string;
  holidayDate: Date;
  hijriDate?: string;
  gregorianYear: number;
  holidayType: 'RELIGIOUS' | 'NATIONAL' | 'BANK_HOLIDAY' | 'OBSERVANCE';
  holidaySubtype?: string;
  durationDays?: number;
  isRecurring?: boolean;
  affectsBanking?: boolean;
  affectsGovernment?: boolean;
  affectsBusiness?: boolean;
  governorates?: string[];
  cities?: string[];
  expectedDelayDays?: number;
  alternativeWorkingDays?: string[];
}

export interface IYemeniHolidayService {
  createHoliday(dto: CreateHolidayDto): Promise<YemeniHoliday>;
  getHolidayById(id: string): Promise<YemeniHoliday | null>;
  getHolidaysByDate(date: Date): Promise<YemeniHoliday[]>;
  getHolidaysByYear(year: number): Promise<YemeniHoliday[]>;
  getHolidaysBetween(start: Date, end: Date): Promise<YemeniHoliday[]>;
  updateHoliday(id: string, dto: Partial<CreateHolidayDto>): Promise<YemeniHoliday>;
  deleteHoliday(id: string): Promise<void>;

  // Business day calculations
  isHoliday(date: Date, governorate?: string): Promise<boolean>;
  getNextBusinessDay(date: Date, businessDays?: number): Promise<Date>;
  calculateBusinessDays(start: Date, end: Date, excludeHolidays?: boolean): Promise<number>;
}
```

---

## 18. System Configuration Service

```typescript
// src/domain/interfaces/system-configuration-service.interface.ts
import { SystemConfiguration } from '../entities/system-configuration.entity';

export interface SetConfigDto {
  configKey: string;
  configGroup?: string;
  configValue: any;
  dataType?: 'STRING' | 'NUMBER' | 'BOOLEAN' | 'ARRAY' | 'OBJECT' | 'JSON';
  description?: string;
  descriptionArabic?: string;
  isEncrypted?: boolean;
  isSensitive?: boolean;
  accessLevel?: 'PUBLIC' | 'INTERNAL' | 'ADMIN' | 'SYSTEM' | 'YEMENI_COMPLIANCE';
  validationRules?: any;
  allowedValues?: any;
  environment?: string;
  yemeniRegulationReference?: string;
  requiresYemeniApproval?: boolean;
  changeReason?: string;
  updatedByUserId: string;
}

export interface ISystemConfigurationService {
  getConfig(key: string, environment?: string): Promise<SystemConfiguration | null>;
  getConfigValue<T>(key: string, defaultValue?: T, environment?: string): Promise<T>;
  setConfig(dto: SetConfigDto): Promise<SystemConfiguration>;
  updateConfig(key: string, updates: Partial<SystemConfiguration>, updatedBy: string): Promise<SystemConfiguration>;
  deleteConfig(key: string, environment?: string): Promise<void>;
  getAllConfigs(group?: string, environment?: string): Promise<SystemConfiguration[]>;
  refreshCache(): Promise<void>;
}
```

---

## 19. Backup Service

```typescript
// src/domain/interfaces/backup-service.interface.ts
import { BackupSchedule, BackupRecord } from '../entities/backup.entity';

export interface CreateBackupScheduleDto {
  scheduleName: string;
  description?: string;
  frequency: 'HOURLY' | 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'CUSTOM';
  cronExpression?: string;
  retentionDays: number;
  maxBackups: number;
  backupType: 'FULL' | 'INCREMENTAL' | 'DIFFERENTIAL';
  tablesToBackup?: string[];
  excludeTables?: string[];
  storageProvider: string;
  storagePath: string;
  encryptionKeyId?: string;
  storeInYemen: boolean;
  yemeniStorageProvider?: string;
  isActive?: boolean;
  createdByUserId: string;
}

export interface UpdateBackupScheduleDto {
  scheduleName?: string;
  description?: string;
  frequency?: string;
  cronExpression?: string;
  retentionDays?: number;
  maxBackups?: number;
  backupType?: string;
  tablesToBackup?: string[];
  excludeTables?: string[];
  storageProvider?: string;
  storagePath?: string;
  encryptionKeyId?: string;
  storeInYemen?: boolean;
  yemeniStorageProvider?: string;
  isActive?: boolean;
}

export interface IBackupService {
  // Schedule management
  createSchedule(dto: CreateBackupScheduleDto): Promise<BackupSchedule>;
  getScheduleById(id: string): Promise<BackupSchedule | null>;
  getAllSchedules(): Promise<BackupSchedule[]>;
  updateSchedule(id: string, dto: UpdateBackupScheduleDto, updatedBy: string): Promise<BackupSchedule>;
  deleteSchedule(id: string): Promise<void>;
  activateSchedule(id: string): Promise<BackupSchedule>;
  deactivateSchedule(id: string): Promise<BackupSchedule>;

  // Backup execution
  executeBackup(scheduleId: string, triggeredBy?: string): Promise<BackupRecord>;
  executeManualBackup(options: {
    backupType: string;
    tables?: string[];
    storageProvider: string;
    storagePath: string;
    encryptionKeyId?: string;
    triggeredBy?: string;
  }): Promise<BackupRecord>;

  // Backup records
  getBackupRecord(id: string): Promise<BackupRecord | null>;
  getBackupRecords(scheduleId?: string, status?: string): Promise<BackupRecord[]>;
  verifyBackup(id: string): Promise<boolean>;
  restoreBackup(id: string, restoredBy: string, options?: { tables?: string[]; targetDatabase?: string }): Promise<void>;
  deleteBackupRecord(id: string): Promise<void>;
}
```

---

## 20. Regulatory Report Service (Yemeni)

```typescript
// src/domain/interfaces/regulatory-report-service.interface.ts
import { YemeniRegulatoryReport } from '../entities/yemeni-regulatory-report.entity';

export enum ReportType {
  MONTHLY_TRANSACTIONS = 'MONTHLY_TRANSACTIONS',
  QUARTERLY_COMPLIANCE = 'QUARTERLY_COMPLIANCE',
  ANNUAL_AUDIT = 'ANNUAL_AUDIT',
  SUSPICIOUS_ACTIVITY = 'SUSPICIOUS_ACTIVITY',
  DATA_BREACH = 'DATA_BREACH',
  PAYMENT_DISCREPANCY = 'PAYMENT_DISCREPANCY',
  UPON_REQUEST = 'UPON_REQUEST',
}

export enum SubmissionStatus {
  DRAFT = 'DRAFT',
  READY = 'READY',
  SUBMITTED = 'SUBMITTED',
  ACKNOWLEDGED = 'ACKNOWLEDGED',
  REJECTED = 'REJECTED',
}

export interface GenerateRegulatoryReportDto {
  reportType: ReportType;
  reportingPeriodStart: Date;
  reportingPeriodEnd: Date;
  targetAuthority: string;
  authorityDepartment?: string;
  authorityContact?: string;
  generatedByUserId: string;
  isResubmission?: boolean;
  originalReportId?: string;
  resubmissionReason?: string;
}

export interface SubmitRegulatoryReportDto {
  reportId: string;
  submittedByUserId: string;
  submissionMethod: 'PORTAL' | 'EMAIL' | 'API' | 'IN_PERSON' | 'COURIER';
  authorityReferenceId?: string;
  submissionConfirmation?: string;
}

export interface IRegulatoryReportService {
  generateReport(dto: GenerateRegulatoryReportDto): Promise<YemeniRegulatoryReport>;
  getReportById(id: string): Promise<YemeniRegulatoryReport | null>;
  getReportsByPeriod(type: ReportType, year: number, month?: number, quarter?: number): Promise<YemeniRegulatoryReport[]>;
  updateReportData(id: string, reportData: any, updatedBy: string): Promise<YemeniRegulatoryReport>;
  submitReport(dto: SubmitRegulatoryReportDto): Promise<YemeniRegulatoryReport>;
  acknowledgeReport(id: string, authorityReference: string): Promise<YemeniRegulatoryReport>;
  rejectReport(id: string, reason: string): Promise<YemeniRegulatoryReport>;
  archiveReport(id: string): Promise<YemeniRegulatoryReport>;
}
```

---

## Summary

These 20+ service interfaces cover **every aspect** of your Yemen Bug Bounty Platform, from user management and authentication to bounty payments, Yemeni compliance, security monitoring, and regulatory reporting. Each interface is designed to be:

- **Comprehensive** – includes all operations implied by your schema.
- **Domain-driven** – uses your rich domain entities.
- **Framework-agnostic** – no NestJS-specific decorators, just plain TypeScript interfaces.
- **Async** – all methods return `Promise<T>`.

When you implement these with `@Injectable()` in NestJS, you'll have a clear roadmap of what each service must do. And when you later migrate to C#, you can convert these interfaces to C# interfaces and reimplement the logic in C# classes, keeping the same method signatures. Your application layer (use cases) will remain largely unchanged.
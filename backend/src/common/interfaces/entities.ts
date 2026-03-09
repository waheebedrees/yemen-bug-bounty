// ============================================================
// YEMEN BUG BOUNTY PLATFORM - NESTJS TYPEORM ENTITIES
// Version 3.1 | Security-First | Yemeni Compliant | Author: Waheeb Edrees (Adapted to NestJS)
// ============================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
  Unique,
  Check,
  CreateDateColumn,
  UpdateDateColumn,
  PrimaryColumn,
  Generated,
} from 'typeorm';

// ----------------------------------------------------------------------
// SECTION 2: SECURITY FOUNDATION
// ----------------------------------------------------------------------

@Entity({ schema: 'bug_bounty', name: 'security_configurations' })
export class SecurityConfiguration {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100, unique: true })
  configKey: string;

  @Column('jsonb')
  configValue: any;

  @Column({ length: 50, default: 'security' })
  configGroup: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ length: 100, nullable: true })
  yemeniRegulationReference: string;

  @Column({ default: false })
  requiresMinistryApproval: boolean;

  @Column({ length: 20, default: 'system' })
  accessLevel: string;

  @Column({ default: 1 })
  version: number;

  @Column('jsonb', { nullable: true })
  previousValue: any;

  @Column({ type: 'text', nullable: true })
  changeJustification: string;

  @Column({ length: 100, nullable: true })
  changedBy: string;

  @CreateDateColumn({ type: 'timestamptz', default: () => 'NOW()' })
  effectiveFrom: Date;

  @Column({ type: 'timestamptz', nullable: true })
  effectiveUntil: Date;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}

@Entity({ schema: 'bug_bounty', name: 'encryption_key_references' })
export class EncryptionKeyReference {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 256, unique: true })
  kmsKeyId: string;

  @Column({ length: 100 })
  keyAlias: string;

  @Column({ type: 'text', nullable: true })
  keyDescription: string;

  @Column('jsonb', {
    default: {
      algorithm: 'AES-256-GCM',
      key_size: 256,
      origin: 'KMS',
      yemeni_approved: true,
    },
  })
  keySpec: any;

  @Column({ length: 20, default: 'ACTIVE' })
  keyState: string;

  @Column({ default: 90 })
  rotationIntervalDays: number;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  activatedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  lastRotatedAt: Date;

  @Column({
    type: 'timestamptz',
    generatedType: 'STORED',
    asExpression: `COALESCE(last_rotated_at, activated_at) + (rotation_interval_days || ' days')::INTERVAL`,
  })
  nextRotationAt: Date;

  @Column('simple-array', { nullable: true })
  encryptedTables: string[];

  @Column({ type: 'timestamptz', nullable: true })
  lastUsedAt: Date;

  @Column({ length: 100, nullable: true })
  yemeniCertificateId: string;

  @Column({ length: 100, nullable: true })
  certifiedBy: string;

  @Column({ type: 'date', nullable: true })
  certificationExpiry: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}

// ----------------------------------------------------------------------
// SECTION 3: YEMENI COMPLIANCE & LOCALIZATION
// ----------------------------------------------------------------------

@Entity({ schema: 'bug_bounty', name: 'yemeni_universities' })
export class YemeniUniversity {
  @PrimaryColumn({ length: 20 })
  id: string;

  @Column({ length: 200 })
  name: string;

  @Column({ length: 200 })
  nameArabic: string;

  @Column({ length: 50 })
  governorate: string;

  @Column({ length: 50 })
  city: string;

  @Column({ length: 30, default: 'PUBLIC' })
  universityType: string;

  @Column({ length: 20, default: 'ACCREDITED' })
  accreditationStatus: string;

  @Column({ default: false })
  hasSecurityDepartment: boolean;

  @Column({ default: false })
  hasBugBountyProgram: boolean;

  @Column({ length: 255, nullable: true })
  securityContactEmail: string;

  @Column({ length: 100, nullable: true })
  officialEmailDomain: string;

  @Column({ length: 500, nullable: true })
  website: string;

  @Column({ length: 20, nullable: true })
  phone: string;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}

@Entity({ schema: 'bug_bounty', name: 'yemeni_banks' })
export class YemeniBank {
  @PrimaryColumn({ length: 10 })
  bankCode: string;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 100 })
  nameArabic: string;

  @Column({ length: 11, nullable: true })
  swiftCode: string;

  @Column({ default: true })
  centralBankLicensed: boolean;

  @Column({ type: 'date', nullable: true })
  licenseExpiry: Date;

  @Column({ default: false })
  supportsInternationalTransfers: boolean;

  @Column({ default: false })
  hasMobileWallet: boolean;

  @Column({ length: 50, nullable: true })
  mobileWalletName: string;

  @Column({ length: 50, nullable: true })
  headquartersCity: string;

  @Column({ length: 500, nullable: true })
  website: string;

  @Column({ length: 20, nullable: true })
  customerService: string;

  @Column({ default: true })
  amlCompliant: boolean;

  @Column({ default: true })
  kycRequired: boolean;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}

@Entity({ schema: 'bug_bounty', name: 'yemeni_holidays' })
@Unique(['holidayDate', 'holidayName'])
export class YemeniHoliday {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  holidayName: string;

  @Column({ length: 100 })
  holidayNameArabic: string;

  @Column({ type: 'date' })
  holidayDate: Date;

  @Column({ length: 20, nullable: true })
  hijriDate: string;

  @Column()
  gregorianYear: number;

  @Column({ length: 30 })
  holidayType: string;

  @Column({ length: 50, nullable: true })
  holidaySubtype: string;

  @Column({ default: 1 })
  durationDays: number;

  @Column({ default: true })
  isRecurring: boolean;

  @Column({ default: true })
  affectsBanking: boolean;

  @Column({ default: true })
  affectsGovernment: boolean;

  @Column({ default: true })
  affectsBusiness: boolean;

  @Column('simple-array', { nullable: true })
  governorates: string[];

  @Column('simple-array', { nullable: true })
  cities: string[];

  @Column({ default: 2 })
  expectedDelayDays: number;

  @Column('simple-array', { nullable: true })
  alternativeWorkingDays: string[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}

@Entity({ schema: 'bug_bounty', name: 'yemeni_academic_verification' })
@Unique(['userId', 'universityId'])
export class YemeniAcademicVerification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column({ length: 20 })
  universityId: string;

  @Column({ length: 64 })
  studentIdHash: string;

  @Column({ length: 30, default: 'UNIVERSITY_ID' })
  studentIdType: string;

  @Column({ length: 100, nullable: true })
  academicProgram: string;

  @Column({ nullable: true })
  enrollmentYear: number;

  @Column({ nullable: true })
  expectedGraduationYear: number;

  @Column({ length: 30, default: 'EMAIL_DOMAIN' })
  verificationMethod: string;

  @Column({ length: 20, default: 'PENDING' })
  verificationStatus: string;

  @Column({ length: 64, nullable: true })
  verificationTokenHash: string;

  @Column({ length: 255, nullable: true })
  officialEmail: string;

  @Column({ default: false })
  emailDomainVerified: boolean;

  @Column({ length: 100, nullable: true })
  ministryReferenceId: string;

  @Column({ length: 100, nullable: true })
  universityContactName: string;

  @Column({ length: 255, nullable: true })
  universityContactEmail: string;

  @Column('jsonb', { default: [] })
  documentReferences: any;

  @CreateDateColumn({ type: 'timestamptz' })
  verificationRequestedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  verificationCompletedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  verificationExpiresAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  lastVerifiedAt: Date;

  @Column({ nullable: true })
  verifiedByUserId: string;

  @Column({ type: 'text', nullable: true })
  verificationNotes: string;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => YemeniUniversity)
  @JoinColumn({ name: 'university_id' })
  university: YemeniUniversity;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;
}

@Entity({ schema: 'bug_bounty', name: 'yemeni_banking_compliance' })
@Unique(['userId', 'bankCode', 'accountNumberHash'])
export class YemeniBankingCompliance {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column({ length: 10 })
  bankCode: string;

  @Column({ length: 30, default: 'SAVINGS' })
  accountType: string;

  @Column({ length: 64 })
  accountNumberHash: string;

  @Column({ length: 64, nullable: true })
  accountHolderNameHash: string;

  @Column({ length: 50, nullable: true })
  branchCity: string;

  @Column({ length: 20, nullable: true })
  branchCode: string;

  @Column({ length: 64 })
  nationalIdHash: string;

  @Column({ length: 20, default: 'YEMENI_NATIONAL_ID' })
  nationalIdType: string;

  @Column({ default: false })
  centralBankRegistered: boolean;

  @Column({ length: 100, nullable: true })
  centralBankReference: string;

  @Column({ default: false })
  taxRegistered: boolean;

  @Column({ length: 64, nullable: true })
  taxNumberHash: string;

  @Column({ type: 'text', nullable: true })
  taxCertificateUrl: string;

  @Column({ default: false })
  amlCheckPassed: boolean;

  @Column({ type: 'date', nullable: true })
  amlCheckDate: Date;

  @Column({ length: 100, nullable: true })
  amlCheckReference: string;

  @Column({ default: false })
  kycCompleted: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  kycCompletedAt: Date;

  @Column({ length: 20, default: 'BASIC' })
  kycLevel: string;

  @Column({ default: false })
  sanctionsCheckPassed: boolean;

  @Column({ type: 'date', nullable: true })
  sanctionsCheckDate: Date;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 5000.0 })
  monthlyPaymentLimitUsd: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 1000.0 })
  singleTransactionLimitUsd: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 50000.0 })
  annualPaymentLimitUsd: number;

  @Column({ length: 20, default: 'PENDING' })
  complianceStatus: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  activatedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  deactivatedAt: Date;

  @Column({ nullable: true })
  complianceOfficerId: string;

  @Column({ type: 'timestamptz', nullable: true })
  lastComplianceReview: Date;

  @Column({ type: 'timestamptz', nullable: true })
  nextComplianceReview: Date;

  @Column({ type: 'text', nullable: true })
  complianceNotes: string;

  @Column({ type: 'text', nullable: true })
  rejectionReason: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => YemeniBank)
  @JoinColumn({ name: 'bank_code' })
  bank: YemeniBank;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;
}

@Entity({ schema: 'bug_bounty', name: 'yemeni_regulatory_reports' })
@Unique(['reportType', 'reportingPeriodStart', 'reportingPeriodEnd'])
export class YemeniRegulatoryReport {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 50 })
  reportType: string;

  @Column({ type: 'date' })
  reportingPeriodStart: Date;

  @Column({ type: 'date' })
  reportingPeriodEnd: Date;

  @Column()
  reportYear: number;

  @Column({ nullable: true })
  reportMonth: number;

  @Column({ nullable: true })
  reportQuarter: number;

  @Column('jsonb')
  reportData: any;

  @Column({ length: 64 })
  reportHash: string;

  @Column({ length: 20, default: 'JSON' })
  reportFormat: string;

  @Column({ length: 100 })
  targetAuthority: string;

  @Column({ length: 100, nullable: true })
  authorityDepartment: string;

  @Column({ length: 255, nullable: true })
  authorityContact: string;

  @Column({ length: 20, default: 'DRAFT' })
  submissionStatus: string;

  @Column({ type: 'timestamptz', nullable: true })
  submittedAt: Date;

  @Column({ length: 30, nullable: true })
  submissionMethod: string;

  @Column({ length: 100, nullable: true })
  authorityReferenceId: string;

  @Column({ type: 'text', nullable: true })
  submissionConfirmation: string;

  @Column({ default: false })
  isResubmission: boolean;

  @Column({ nullable: true })
  originalReportId: string;

  @Column({ type: 'text', nullable: true })
  resubmissionReason: string;

  @Column()
  generatedByUserId: string;

  @CreateDateColumn({ type: 'timestamptz' })
  generatedAt: Date;

  @Column({ nullable: true })
  reviewedByUserId: string;

  @Column({ type: 'timestamptz', nullable: true })
  reviewedAt: Date;

  @Column({ nullable: true })
  submittedByUserId: string;

  @Column({ default: 7 })
  retentionPeriodYears: number;

  @Column({ length: 20, default: 'LIVE' })
  archivalStatus: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => YemeniRegulatoryReport)
  @JoinColumn({ name: 'original_report_id' })
  originalReport: YemeniRegulatoryReport;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'generated_by_user_id' })
  generatedBy: User;
}

// ----------------------------------------------------------------------
// SECTION 4: CORE PLATFORM TABLES
// ----------------------------------------------------------------------

@Entity({ schema: 'bug_bounty', name: 'users' })
@Index(['email'])
@Index(['accountStatus'])
@Index(['countryCode'])
@Index(['yemeniVerified'], { where: 'yemeni_verified = true' })
@Index(['reputationScore'])
@Index(['createdAt'])
@Index(['governorate'], { where: "country_code = 'YE'" })
@Index(['countryCode', 'accountStatus', 'yemeniVerified', 'reputationScore'], {
  where:
    "country_code = 'YE' AND account_status = 'ACTIVE' AND yemeni_verified = true",
})
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 50, unique: true })
  username: string;

  @Column({ length: 255, unique: true })
  email: string;

  @Column({ length: 255 })
  passwordHash: string;

  @Column({ default: 1 })
  passwordVersion: number;

  @CreateDateColumn({ type: 'timestamptz' })
  passwordChangedAt: Date;

  @Column({ type: 'timestamptz', default: () => "NOW() + INTERVAL '90 days'" })
  passwordExpiresAt: Date;

  @Column('simple-array', { default: [] })
  previousPasswordsHash: string[];

  @Column({ default: false })
  mfaEnabled: boolean;

  @Column({ length: 20, default: 'TOTP' })
  mfaType: string;

  @Column({ length: 255, nullable: true })
  mfaSecretHash: string;

  @Column('simple-array', { nullable: true })
  mfaBackupCodesHash: string[];

  @Column({ type: 'timestamptz', nullable: true })
  mfaLastUsed: Date;

  @Column('jsonb', { default: [] })
  webauthnCredentials: any;

  @Column({ length: 20, default: 'NONE' })
  yemeniVerificationLevel: string;

  @Column({ default: false })
  yemeniVerified: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  yemeniVerifiedAt: Date;

  @Column({ nullable: true })
  yemeniVerifiedBy: string;

  @Column({ length: 64, nullable: true })
  fullNameHash: string;

  @Column({ length: 64, nullable: true })
  dateOfBirthHash: string;

  @Column({ length: 3, default: '967' })
  phoneCountryCode: string;

  @Column({ length: 64, nullable: true })
  phoneNumberHash: string;

  @Column({ default: false })
  phoneVerified: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  phoneVerifiedAt: Date;

  @Column({ length: 2, default: 'YE' })
  countryCode: string;

  @Column({ length: 50, nullable: true })
  governorate: string;

  @Column({ length: 50, nullable: true })
  city: string;

  @Column({ length: 50, default: 'Asia/Aden' })
  timezone: string;

  @Column({ length: 5, default: 'ar_YE' })
  preferredLanguage: string;

  @Column({ default: false })
  isYemeniStudent: boolean;

  @Column({ default: false })
  isYemeniAcademic: boolean;

  @Column({ default: false })
  isYemeniProfessional: boolean;

  @Column({ type: 'text', nullable: true })
  profileImageUrl: string;

  @Column({ type: 'text', nullable: true })
  biography: string;

  @Column({ type: 'text', nullable: true })
  biographyArabic: string;

  @Column({ type: 'text', nullable: true })
  websiteUrl: string;

  @Column({ length: 50, nullable: true })
  githubUsername: string;

  @Column({ length: 255, nullable: true })
  linkedinUrl: string;

  @Column({ length: 50, nullable: true })
  twitterUsername: string;

  @Column('simple-array', { nullable: true })
  areasOfExpertise: string[];

  @Column('simple-array', { nullable: true })
  certifications: string[];

  @Column('simple-array', { nullable: true })
  toolsUsed: string[];

  @Column({ nullable: true })
  yearsOfExperience: number;

  @Column({ default: false })
  acceptedYemeniTerms: boolean;

  @Column({ default: 1 })
  yemeniTermsVersion: number;

  @Column({ type: 'timestamptz', nullable: true })
  yemeniTermsAcceptedAt: Date;

  @Column({ default: false })
  dataLocalizationConsent: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  consentGivenAt: Date;

  @Column({ length: 20, default: 'PENDING_VERIFICATION' })
  accountStatus: string;

  @Column({ type: 'text', nullable: true })
  accountStatusReason: string;

  @Column({ type: 'timestamptz', default: () => 'NOW()' })
  accountStatusChangedAt: Date;

  @Column({ length: 20, default: 'STANDARD' })
  securityLevel: string;

  @Column({ default: 0 })
  riskScore: number;

  @Column({ type: 'timestamptz', nullable: true })
  riskAssessmentDate: Date;

  @Column({ type: 'timestamptz', nullable: true })
  lastLoginAt: Date;

  @Column({ type: 'inet', nullable: true })
  lastLoginIp: string;

  @Column({ length: 2, nullable: true })
  lastLoginCountry: string;

  @Column({ type: 'text', nullable: true })
  lastLoginUserAgent: string;

  @Column({ default: 0 })
  failedLoginAttempts: number;

  @Column({ type: 'timestamptz', nullable: true })
  lastFailedLogin: Date;

  @Column({ type: 'timestamptz', nullable: true })
  accountLockedUntil: Date;

  @Column({ default: 0 })
  yemeniReportsSubmitted: number;

  @Column({ default: 0 })
  yemeniReportsAccepted: number;

  @Column({ default: 0 })
  yemeniInstitutionsHelped: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0.0 })
  yemeniBountyEarned: number;

  @Column({ default: 0 })
  reputationScore: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0.0 })
  totalBountyEarned: number;

  @Column({ default: 0 })
  reportsSubmitted: number;

  @Column({ default: 0 })
  reportsAccepted: number;

  @Column({ default: 0 })
  reportsAwarded: number;

  @Column({ type: 'decimal', precision: 3, scale: 1, nullable: true })
  averageSeverityScore: number;

  @Column({ length: 20, default: 'WEB' })
  registrationMethod: string;

  @Column({ type: 'inet', nullable: true })
  registrationIp: string;

  @Column({ length: 2, nullable: true })
  registrationCountry: string;

  @Column({ type: 'text', nullable: true })
  registrationUserAgent: string;

  @Column({ nullable: true })
  invitedByUserId: string;

  @Column({ length: 64, nullable: true })
  invitationTokenHash: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  lastSeenAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  deletedAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'invited_by_user_id' })
  invitedBy: User;
}

@Entity({ schema: 'bug_bounty', name: 'system_roles' })
export class SystemRole {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 50, unique: true })
  roleCode: string;

  @Column({ length: 100 })
  roleName: string;

  @Column({ length: 100, nullable: true })
  roleNameArabic: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'text', nullable: true })
  descriptionArabic: string;

  @Column({ default: false })
  isSystemRole: boolean;

  @Column({ nullable: true })
  parentRoleId: string | null;
  @Column({ nullable: true })
  inheritsFromRoleId: string | null;

  @ManyToOne(() => SystemRole, { nullable: true })
  @JoinColumn({ name: 'parentRoleId' })
  parentRole: SystemRole;

  @Column({
    type: 'varchar',
    length: 20,
    default: 'medium',
    enum: ['GLOBAL', 'INSTITUTION', 'PROGRAM'],
  })
  allowedScopeTypes: string[];

  @Column({ default: false })
  isDefaultRole: boolean;

  @Column({ default: 100 })
  precedenceLevel: number;

  @Column({ default: false })
  requiresYemeniVerification: boolean;

  @Column({ length: 20, default: 'NONE' })
  verificationLevelRequired: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  deprecatedAt: Date;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}

@Entity({ schema: 'bug_bounty', name: 'permissions' })
export class Permission {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100, unique: true })
  permissionCode: string;

  @Column({ length: 200 })
  permissionName: string;

  @Column({ length: 200, nullable: true })
  permissionNameArabic: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'text', nullable: true })
  descriptionArabic: string;

  @Column({ length: 50 })
  permissionCategory: string;

  @Column({ length: 20, default: 'MEDIUM' })
  riskLevel: string;

  @Column({ default: false })
  requiresYemeniApproval: boolean;

  @Column({ length: 100, nullable: true })
  yemeniRegulationReference: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  deprecatedAt: Date;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}

@Entity({ schema: 'bug_bounty', name: 'role_permissions' })
@Unique(['roleId', 'permissionId', 'scopeType', 'scopeId'])
export class RolePermission {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  roleId: string;

  @Column()
  permissionId: string;

  @CreateDateColumn({ type: 'timestamptz' })
  grantedAt: Date;

  @Column({ nullable: true })
  grantedByUserId: string;

  @Column({ type: 'text', nullable: true })
  grantReason: string;

  @Column({ length: 50, default: 'GLOBAL' })
  scopeType: string;

  @Column({ nullable: true })
  scopeId: string | null;

  @Column({ default: false })
  isInherited: boolean;

  @Column({ nullable: true })
  inheritedFromRoleId: string;

  @Column({ type: 'timestamptz', nullable: true })
  expiresAt: Date;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => SystemRole)
  @JoinColumn({ name: 'role_id' })
  role: SystemRole;

  @ManyToOne(() => Permission)
  @JoinColumn({ name: 'permission_id' })
  permission: Permission;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'granted_by_user_id' })
  grantedBy: User;
}

@Entity({ schema: 'bug_bounty', name: 'user_roles' })
@Unique(['userId', 'roleId', 'scopeType', 'scopeId'])
export class UserRole {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  roleId: string;

  @CreateDateColumn({ type: 'timestamptz' })
  assignedAt: Date;

  @Column({ nullable: true })
  assignedByUserId: string;

  @Column({ type: 'text', nullable: true })
  assignmentReason: string;

  @Column({ length: 50, default: 'GLOBAL' })
  scopeType: string;

  @Column({ nullable: true })
  scopeId: string;

  @Column({ type: 'timestamptz', nullable: true })
  expiresAt: Date;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: false })
  requiresApproval: boolean;

  @Column({ nullable: true })
  approvedByUserId: string;

  @Column({ type: 'timestamptz', nullable: true })
  approvedAt: Date;

  @Column({ type: 'text', nullable: true })
  approvalNotes: string;

  @Column({ default: false })
  yemeniApprovalRequired: boolean;

  @Column({ nullable: true })
  yemeniApprovedByUserId: string;

  @Column({ type: 'timestamptz', nullable: true })
  yemeniApprovedAt: Date;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => SystemRole)
  @JoinColumn({ name: 'role_id' })
  role: SystemRole;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'assigned_by_user_id' })
  assignedBy: User;
}

@Entity({ schema: 'bug_bounty', name: 'user_permissions' })
@Unique(['userId', 'permissionId', 'scopeType', 'scopeId'])
export class UserPermission {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  permissionId: string;

  @CreateDateColumn({ type: 'timestamptz' })
  grantedAt: Date;

  @Column({ nullable: true })
  grantedByUserId: string;

  @Column({ type: 'text', nullable: true })
  grantReason: string;

  @Column({ length: 50, default: 'GLOBAL' })
  scopeType: string;

  @Column({ nullable: true })
  scopeId: string | null;

  @Column({ default: true })
  isAllow: boolean;

  @Column({ default: false })
  isDeny: boolean;

  @Column({ default: 100 })
  precedence: number;

  @Column({ type: 'timestamptz', nullable: true })
  expiresAt: Date | null;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: false })
  requiresApproval: boolean;

  @Column({ nullable: true })
  approvedByUserId: string;

  @Column({ type: 'timestamptz', nullable: true })
  approvedAt: Date;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Permission)
  @JoinColumn({ name: 'permission_id' })
  permission: Permission;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'granted_by_user_id' })
  grantedBy: User;
}

@Entity({ schema: 'bug_bounty', name: 'user_sessions' })
export class UserSession {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column({ length: 255, unique: true })
  sessionTokenHash: string;

  @Column({ length: 255, unique: true })
  refreshTokenHash: string;

  @Column({ nullable: true })
  parentSessionId: string;

  @Column({ length: 200 })
  deviceId: string;

  @Column('jsonb')
  deviceFingerprint: any;

  @Column({ length: 100, nullable: true })
  deviceName: string;

  @Column({ length: 50, nullable: true })
  deviceType: string;

  @Column({ length: 50, nullable: true })
  deviceOs: string;

  @Column({ length: 100, nullable: true })
  deviceBrowser: string;

  @Column({ type: 'inet' })
  ipAddress: string;

  @Column({ length: 2, nullable: true })
  ipCountry: string;

  @Column({ length: 100, nullable: true })
  ipRegion: string;

  @Column({ length: 100, nullable: true })
  ipCity: string;

  @Column({ length: 100, nullable: true })
  ipIsp: string;

  @Column({ type: 'text' })
  userAgent: string;

  @Column({ length: 64 })
  userAgentHash: string;

  @CreateDateColumn({ type: 'timestamptz' })
  issuedAt: Date;

  @Column({ type: 'timestamptz' })
  accessTokenExpiresAt: Date;

  @Column({ type: 'timestamptz' })
  refreshTokenExpiresAt: Date;

  @Column({ type: 'timestamptz', default: () => 'NOW()' })
  lastActivityAt: Date;

  @Column({ default: true })
  requiresYemeniVerification: boolean;

  @Column({ default: false })
  isRevoked: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  revokedAt: Date;

  @Column({ length: 100, nullable: true })
  revocationReason: string;

  @Column({ nullable: true })
  revokedByUserId: string;

  @Column({ default: 0 })
  rotationCount: number;

  @Column({ type: 'timestamptz', nullable: true })
  lastRotatedAt: Date;

  @Column({ default: 0 })
  riskScore: number;

  @Column('simple-array', { nullable: true })
  riskReasons: string[];

  @Column({ default: false })
  isSuspicious: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => UserSession)
  @JoinColumn({ name: 'parent_session_id' })
  parentSession: UserSession;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'revoked_by_user_id' })
  revokedBy: User;
}

@Entity({ schema: 'bug_bounty', name: 'session_activities' })
export class SessionActivity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  sessionId: string;

  @Column()
  userId: string;

  @Column({ length: 50 })
  activityType: string;

  @Column({ length: 500, nullable: true })
  endpoint: string;

  @Column({ length: 10, nullable: true })
  httpMethod: string;

  @Column({ length: 100, nullable: true })
  resourceType: string;

  @Column({ nullable: true })
  resourceId: string;

  @Column({ length: 100, nullable: true })
  requestId: string;

  @Column({ nullable: true })
  requestSizeBytes: number;

  @Column({ nullable: true })
  responseStatus: number;

  @Column({ nullable: true })
  responseSizeBytes: number;

  @Column({ nullable: true })
  responseTimeMs: number;

  @Column({ type: 'inet', nullable: true })
  ipAddress: string;

  @Column({ type: 'text', nullable: true })
  userAgent: string;

  @Column({ length: 2, nullable: true })
  countryCode: string;

  @Column({ length: 50, nullable: true })
  errorCode: string;

  @Column({ type: 'text', nullable: true })
  errorMessage: string;

  @CreateDateColumn({ type: 'timestamptz' })
  occurredAt: Date;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @ManyToOne(() => UserSession)
  @JoinColumn({ name: 'session_id' })
  session: UserSession;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;
}

@Entity({ schema: 'bug_bounty', name: 'institutions' })
export class Institution {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 200 })
  name: string;

  @Column({ length: 200, nullable: true })
  nameArabic: string;

  @Column({ length: 200, nullable: true })
  legalName: string;

  @Column({ length: 200, nullable: true })
  legalNameArabic: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'text', nullable: true })
  descriptionArabic: string;

  @Column({ length: 64, nullable: true })
  contactEmailHash: string;

  @Column({ length: 255, nullable: true })
  securityEmail: string;

  @Column({ length: 500, nullable: true })
  websiteUrl: string;

  @Column({ length: 2, default: 'YE' })
  countryCode: string;

  @Column({ length: 50, nullable: true })
  governorate: string;

  @Column({ length: 50, nullable: true })
  city: string;

  @Column({ type: 'text', nullable: true })
  address: string;

  @Column({ type: 'text', nullable: true })
  addressArabic: string;

  @Column({ length: 50 })
  institutionType: string;

  @Column({ length: 100, nullable: true })
  sector: string;

  @Column({ length: 100, nullable: true })
  subSector: string;

  @Column({ length: 50, nullable: true })
  yemeniRegistrationNumber: string;

  @Column({ length: 50, nullable: true })
  yemeniTaxNumber: string;

  @Column({ length: 100, nullable: true })
  yemeniMinistryAffiliation: string;

  @Column({ length: 20, default: 'PENDING' })
  verificationStatus: string;

  @Column('jsonb', { nullable: true })
  verificationData: any;

  @Column({ type: 'timestamptz', nullable: true })
  verifiedAt: Date;

  @Column({ nullable: true })
  verifiedByUserId: string;

  @Column({ type: 'text', nullable: true })
  verificationNotes: string;

  @Column({ length: 20, default: 'BASIC' })
  securityMaturityLevel: string;

  @Column('simple-array', { nullable: true })
  complianceFrameworks: string[];

  @Column('simple-array', { nullable: true })
  securityCertifications: string[];

  @Column({ default: false })
  hasBountyProgram: boolean;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 50.0 })
  minBountyAmount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 10000.0 })
  maxBountyAmount: number;

  @Column({ length: 3, default: 'USD' })
  bountyCurrency: string;

  @Column('simple-array', { default: ['BANK_TRANSFER_YEMEN'] })
  acceptedPaymentMethods: string[];

  @Column({ default: 30 })
  paymentTermsDays: number;

  @Column({ default: false })
  autoPaymentEnabled: boolean;

  @Column({ length: 10, nullable: true })
  yemeniBankCode: string;

  @Column({ length: 64, nullable: true })
  yemeniBankAccountHash: string;

  @Column({ length: 20, default: 'ACTIVE' })
  status: string;

  @Column({ default: 0 })
  totalPrograms: number;

  @Column({ default: 0 })
  totalReports: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0.0 })
  totalBountiesPaid: number;

  @Column({ default: 0 })
  totalYemeniResearchers: number;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @Column({ nullable: true })
  createdByUserId: string;

  @Column({ nullable: true })
  lastModifiedByUserId: string;

  @ManyToOne(() => YemeniBank)
  @JoinColumn({ name: 'yemeni_bank_code' })
  bank: YemeniBank;
}

@Entity({ schema: 'bug_bounty', name: 'institution_members' })
@Unique(['institutionId', 'userId'])
export class InstitutionMemberEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  institutionId: string;

  @Column()
  userId: string;

  @Column({ length: 30, default: 'MEMBER' })
  membershipType: string;

  @Column({ length: 100, nullable: true })
  title: string;

  @Column({ length: 100, nullable: true })
  titleArabic: string;

  @Column({ length: 100, nullable: true })
  department: string;

  @Column({ default: false })
  canManagePrograms: boolean;

  @Column({ default: false })
  canManageMembers: boolean;

  @Column({ default: true })
  canViewReports: boolean;

  @Column({ default: false })
  canTriageReports: boolean;

  @Column({ default: false })
  canPayBounties: boolean;

  @Column({ default: false })
  canManageSettings: boolean;

  @Column({ default: false })
  requiresYemeniApproval: boolean;

  @Column({ default: false })
  yemeniApproved: boolean;

  @Column({ nullable: true })
  yemeniApprovedByUserId: string;

  @Column({ type: 'timestamptz', nullable: true })
  yemeniApprovedAt: Date;

  @Column({ length: 20, default: 'PENDING' })
  membershipStatus: string;

  @Column({ length: 255, nullable: true })
  invitationTokenHash: string;

  @Column({ type: 'timestamptz', nullable: true })
  invitationSentAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  invitationAcceptedAt: Date;

  @Column({ nullable: true })
  invitedByUserId: string;

  @Column({ length: 255, nullable: true })
  invitationEmail: string;

  @CreateDateColumn({ type: 'timestamptz' })
  joinedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  removedAt: Date;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => Institution)
  @JoinColumn({ name: 'institution_id' })
  institution: Institution;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;
}

@Entity({ schema: 'bug_bounty', name: 'bounty_programs' })
@Unique(['institutionId', 'name'])
export class BountyProgram {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  institutionId: string;

  @Column({ length: 200 })
  name: string;

  @Column({ length: 200, nullable: true })
  nameArabic: string;

  @Column({ length: 200, unique: true })
  slug: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'text', nullable: true })
  descriptionArabic: string;

  @Column({ type: 'text', nullable: true })
  shortDescription: string;

  @Column({ type: 'text', nullable: true })
  shortDescriptionArabic: string;

  @Column({ type: 'text', nullable: true })
  scopeDocument: string;

  @Column({ type: 'text', nullable: true })
  scopeDocumentArabic: string;

  @Column('jsonb', { nullable: true })
  inScopeAssets: any;

  @Column('jsonb', { nullable: true })
  outOfScopeAssets: any;

  @Column({ default: 1 })
  scopeVersion: number;

  @Column({ type: 'text', nullable: true })
  rulesOfEngagement: string;

  @Column({ type: 'text', nullable: true })
  rulesOfEngagementArabic: string;

  @Column({ type: 'text', nullable: true })
  testingGuidelines: string;

  @Column({ type: 'text', nullable: true })
  testingGuidelinesArabic: string;

  @Column({ type: 'text', nullable: true })
  prohibitedActions: string;

  @Column({ type: 'text', nullable: true })
  prohibitedActionsArabic: string;

  @Column({ type: 'text', nullable: true })
  legalTerms: string;

  @Column({ type: 'text', nullable: true })
  legalTermsArabic: string;

  @Column({ default: true })
  safeHarborPolicy: boolean;

  @Column({ default: true })
  yemeniLawsCompliant: boolean;

  @Column('simple-array', { default: ['Cybercrime Law No. 12/2011'] })
  applicableYemeniLaws: string[];

  @Column({ default: false })
  requiresYemeniResidency: boolean;

  @Column({ default: false })
  yemeniMinistryApproval: boolean;

  @Column({ length: 100, nullable: true })
  ministryApprovalReference: string;

  @Column('jsonb', { nullable: true })
  bountyTable: any;

  @Column({ length: 3, default: 'USD' })
  currency: string;

  @Column({ default: true })
  acceptYemeniRial: boolean;

  @Column({ type: 'decimal', precision: 10, scale: 4, nullable: true })
  rialExchangeRate: number;

  @Column('simple-array', {
    default: [
      'BANK_TRANSFER_YEMEN',
      'WESTERN_UNION',
      'CRYPTO',
      'YEMENI_MOBILE_WALLET',
    ],
  })
  acceptedPaymentMethods: string[];

  @Column({ default: true })
  requireYemeniBankAccount: boolean;

  @Column({ default: false })
  requireTaxDocument: boolean;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 1000.0 })
  taxDocumentThresholdUsd: number;

  @Column({ default: false })
  allowAnonymousReports: boolean;

  @Column({ default: false })
  requirePgpEncryption: boolean;

  @Column({ default: false })
  requireVpn: boolean;

  @Column({ default: true })
  require2faForResearchers: boolean;

  @Column({ default: false })
  autoTriageEnabled: boolean;

  @Column({ length: 20, default: 'DRAFT' })
  programStatus: string;

  @Column({ length: 20, default: 'PRIVATE' })
  visibility: string;

  @Column({ default: false })
  targetYemeniStudents: boolean;

  @Column('simple-array', { nullable: true })
  targetYemeniUniversities: string[];

  @Column('simple-array', { nullable: true })
  yemeniGovernorateTarget: string[];

  @Column({ type: 'timestamptz', nullable: true })
  startDate: Date;

  @Column({ type: 'timestamptz', nullable: true })
  endDate: Date;

  @Column({ default: true })
  excludeYemeniHolidays: boolean;

  @Column({ default: 7 })
  holidayGracePeriodDays: number;

  @Column({ default: 0 })
  totalReports: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0.0 })
  totalBountiesPaid: number;

  @Column({ length: 20, nullable: true })
  averageSeverity: string;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0.0 })
  acceptanceRate: number;

  @Column({ nullable: true })
  averageTimeToTriage: number;

  @Column({ nullable: true })
  averageTimeToResolution: number;

  @Column({ default: 0 })
  totalYemeniResearchers: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0.0 })
  totalYemeniBountiesPaid: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0.0 })
  yemeniAcceptanceRate: number;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @Column({ nullable: true })
  createdByUserId: string;

  @Column({ nullable: true })
  lastModifiedByUserId: string;

  @ManyToOne(() => Institution)
  @JoinColumn({ name: 'institution_id' })
  institution: Institution;
}

@Entity({ schema: 'bug_bounty', name: 'program_access' })
export class ProgramAccess {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  programId: string;

  @Column({ nullable: true })
  userId: string;

  @Column({ nullable: true })
  groupId: string;

  @Column({ nullable: true })
  institutionId: string;

  @Column({ length: 20 })
  accessType: string;

  @Column({ default: false })
  requiresYemeniApproval: boolean;

  @Column({ default: false })
  yemeniApproved: boolean;

  @Column({ nullable: true })
  yemeniApprovedByUserId: string;

  @Column({ type: 'timestamptz', nullable: true })
  yemeniApprovedAt: Date;

  @CreateDateColumn({ type: 'timestamptz' })
  grantedAt: Date;

  @Column({ nullable: true })
  grantedByUserId: string;

  @Column({ type: 'text', nullable: true })
  grantReason: string;

  @Column({ type: 'timestamptz', nullable: true })
  expiresAt: Date;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => BountyProgram)
  @JoinColumn({ name: 'program_id' })
  program: BountyProgram;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Institution)
  @JoinColumn({ name: 'institution_id' })
  institution: Institution;
}

@Entity({ schema: 'bug_bounty', name: 'vulnerability_reports' })
@Index(['institutionId', 'status'])
@Index(['programId', 'status'])
@Index(['reporterId', 'status'])
@Index(['customSeverity', 'status'])
@Index(['institutionId', 'containsYemeniData'])
export class VulnerabilityReport {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 50, unique: true })
  reportId: string;

  @Column({ length: 50, unique: true, nullable: true })
  internalId: string;

  @Column()
  reporterId: string;

  @Column({ default: false })
  isAnonymous: boolean;

  @Column({ default: true })
  allowContact: boolean;

  @Column({ length: 50, default: 'WEB' })
  reportSource: string;

  @Column()
  institutionId: string;

  @Column({ nullable: true })
  programId: string;

  @Column({ length: 50 })
  assetType: string;

  @Column({ length: 500, nullable: true })
  assetName: string;

  @Column({ length: 1000, nullable: true })
  assetUrl: string;

  @Column({ type: 'inet', nullable: true })
  assetIp: string;

  @Column({ length: 253, nullable: true })
  assetDomain: string;

  @Column('simple-array', { nullable: true })
  assetTechnology: string[];

  @Column({ length: 500 })
  title: string;

  @Column({ length: 100 })
  vulnerabilityType: string;

  @Column({ nullable: true })
  cweId: number;

  @Column({ length: 100, nullable: true })
  cvssVector: string;

  @Column({ type: 'decimal', precision: 3, scale: 1, nullable: true })
  cvssScore: number;

  @Column({ length: 20, nullable: true })
  cvssSeverity: string;

  @Column({ length: 20, default: 'MEDIUM' })
  customSeverity: string;

  @Column({ type: 'text', nullable: true })
  severityOverrideReason: string;

  @Column({ type: 'text', nullable: true })
  impactDescription: string;

  @Column({ type: 'text', nullable: true })
  attackScenario: string;

  @Column({ type: 'text', nullable: true })
  businessImpact: string;

  @Column({ type: 'text', nullable: true })
  technicalImpact: string;

  @Column({ length: 50, nullable: true })
  affectedUsersCount: string;

  @Column({ type: 'text' })
  stepsToReproduce: string;

  @Column({ type: 'text', nullable: true })
  pocDescription: string;

  @Column('simple-array', { nullable: true })
  screenshotsUrls: string[];

  @Column({ length: 500, nullable: true })
  videoUrl: string;

  @Column({ type: 'text', nullable: true })
  suggestedFix: string;

  @Column('simple-array', { nullable: true })
  referencesUrl: string[];

  @Column({ length: 30, default: 'NEW' })
  status: string;

  @Column({ nullable: true })
  assignedToUserId: string;

  @Column({ nullable: true })
  triagedByUserId: string;

  @Column({ length: 20, default: 'MEDIUM' })
  triagePriority: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  triagedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  resolvedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  closedAt: Date;

  @Column({ length: 20, default: 'PRIVATE' })
  disclosureStatus: string;

  @Column({ type: 'timestamptz', nullable: true })
  plannedDisclosureDate: Date;

  @Column({ type: 'text', nullable: true })
  disclosureNotes: string;

  @Column({ default: 0 })
  viewCount: number;

  @Column({ default: 0 })
  commentCount: number;

  @Column({ default: 0 })
  attachmentCount: number;

  @Column({ type: 'timestamptz', nullable: true })
  lastViewedAt: Date;

  @Column({ default: false })
  isSensitive: boolean;

  @Column({ length: 20, default: 'NORMAL' })
  sensitivityLevel: string;

  @Column({ type: 'text', nullable: true })
  classificationReason: string;

  @Column({ default: false })
  containsYemeniData: boolean;

  @Column('simple-array', { nullable: true })
  yemeniDataTypes: string[];

  @Column({ default: false })
  requiresYemeniApproval: boolean;

  @Column({ default: false })
  yemeniApproved: boolean;

  @Column({ nullable: true })
  yemeniApprovedByUserId: string;

  @Column({ type: 'timestamptz', nullable: true })
  yemeniApprovedAt: Date;

  @Column({ nullable: true })
  duplicateOfReportId: string;

  @Column({ default: 0 })
  duplicateCount: number;

  @Column({ default: 0 })
  validationScore: number;

  @Column({ default: false })
  isValidated: boolean;

  @Column({ nullable: true })
  validatedByUserId: string;

  @Column({ nullable: true })
  lastModifiedByUserId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'reporter_id' })
  reporter: User;

  @ManyToOne(() => Institution)
  @JoinColumn({ name: 'institution_id' })
  institution: Institution;

  @ManyToOne(() => BountyProgram)
  @JoinColumn({ name: 'program_id' })
  program: BountyProgram;

  @ManyToOne(() => VulnerabilityReport)
  @JoinColumn({ name: 'duplicate_of_report_id' })
  duplicateOf: VulnerabilityReport;
}

@Entity({ schema: 'bug_bounty', name: 'report_comments' })
export class ReportComment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  reportId: string;

  @Column()
  userId: string;

  @Column({ nullable: true })
  parentCommentId: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ type: 'text', nullable: true })
  contentHtml: string;

  @Column({ length: 20, default: 'PUBLIC' })
  commentType: string;

  @Column({ default: true })
  isMarkdown: boolean;

  @Column('jsonb', { nullable: true })
  attachments: any;

  @Column('simple-array', { nullable: true })
  mentionedUsers: string[];

  @Column('simple-array', { nullable: true })
  mentionedTeams: string[];

  @Column({ length: 20, default: 'APPROVED' })
  moderationStatus: string;

  @Column({ nullable: true })
  moderatedByUserId: string;

  @Column({ type: 'timestamptz', nullable: true })
  moderatedAt: Date;

  @Column({ type: 'text', nullable: true })
  moderationReason: string;

  @Column({ default: false })
  edited: boolean;

  @Column('jsonb', { nullable: true })
  editHistory: any;

  @Column({ length: 200, nullable: true })
  editReason: string;

  @Column({ type: 'timestamptz', nullable: true })
  lastEditedAt: Date;

  @Column('jsonb', { default: {} })
  reactions: any;

  @Column({ default: false })
  containsYemeniData: boolean;

  @Column({ default: false })
  requiresYemeniReview: boolean;

  @Column({ default: false })
  yemeniReviewed: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => VulnerabilityReport)
  @JoinColumn({ name: 'report_id' })
  report: VulnerabilityReport;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => ReportComment)
  @JoinColumn({ name: 'parent_comment_id' })
  parentComment: ReportComment;
}

@Entity({ schema: 'bug_bounty', name: 'report_attachments' })
export class ReportAttachment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  reportId: string;

  @Column({ nullable: true })
  commentId: string;

  @Column({ length: 500 })
  fileName: string;

  @Column({ length: 500 })
  originalName: string;

  @Column({ type: 'bigint' })
  fileSizeBytes: number;

  @Column({ length: 100, nullable: true })
  mimeType: string;

  @Column({ length: 50, nullable: true })
  fileExtension: string;

  @Column({ length: 50, default: 'S3' })
  storageProvider: string;

  @Column({ length: 255, nullable: true })
  storageBucket: string;

  @Column({ length: 500 })
  storageKey: string;

  @Column({ length: 50, nullable: true })
  storageRegion: string;

  @Column({ type: 'text', nullable: true })
  storageUrl: string;

  @Column({ type: 'timestamptz', nullable: true })
  storageUrlExpiresAt: Date;

  @Column({ length: 64 })
  hashSha256: string;

  @Column({ length: 32, nullable: true })
  hashMd5: string;

  @Column({ default: false })
  isMalwareScanned: boolean;

  @Column({ length: 50, nullable: true })
  malwareScanResult: string;

  @Column({ type: 'timestamptz', nullable: true })
  malwareScanDate: Date;

  @Column('jsonb', { nullable: true })
  virusTotalReport: any;

  @Column({ default: false })
  containsPii: boolean;

  @Column('simple-array', { nullable: true })
  piiTypes: string[];

  @Column({ default: false })
  containsSecrets: boolean;

  @Column('simple-array', { nullable: true })
  secretTypes: string[];

  @Column({ default: false })
  containsYemeniData: boolean;

  @Column('simple-array', { nullable: true })
  yemeniDataTypes: string[];

  @Column({ default: false })
  requiresYemeniApproval: boolean;

  @Column({ length: 20, default: 'PRIVATE' })
  accessLevel: string;

  @Column({ nullable: true })
  uploadedByUserId: string;

  @CreateDateColumn({ type: 'timestamptz' })
  uploadedAt: Date;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ default: false })
  isDeleted: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  deletedAt: Date;

  @ManyToOne(() => VulnerabilityReport)
  @JoinColumn({ name: 'report_id' })
  report: VulnerabilityReport;

  @ManyToOne(() => ReportComment)
  @JoinColumn({ name: 'comment_id' })
  comment: ReportComment;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'uploaded_by_user_id' })
  uploadedBy: User;
}

@Entity({ schema: 'bug_bounty', name: 'bounties' })
export class Bounty {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  reportId: string;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  baseAmount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0.0 })
  bonusAmount: number;

  @Column({
    type: 'decimal',
    precision: 15,
    scale: 2,
    generatedType: 'STORED',
    asExpression: 'base_amount + bonus_amount',
  })
  totalAmount: number;

  @Column({ length: 3, default: 'USD' })
  currency: string;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  yemeniRialAmount: number;

  @Column({ type: 'decimal', precision: 10, scale: 4, nullable: true })
  exchangeRate: number;

  @Column({ type: 'date', nullable: true })
  exchangeRateDate: Date;

  @Column({ length: 20, default: 'PENDING' })
  bountyStatus: string;

  @Column({ nullable: true })
  approvedByUserId: string;

  @Column({ type: 'timestamptz', nullable: true })
  approvedAt: Date;

  @Column({ type: 'text', nullable: true })
  approvalNotes: string;

  @Column({ default: false })
  yemeniComplianceApproved: boolean;

  @Column({ nullable: true })
  yemeniComplianceOfficerId: string;

  @Column({ type: 'timestamptz', nullable: true })
  yemeniComplianceApprovedAt: Date;

  @Column({ type: 'text', nullable: true })
  yemeniComplianceNotes: string;

  @Column({ nullable: true })
  rejectedByUserId: string;

  @Column({ type: 'timestamptz', nullable: true })
  rejectedAt: Date;

  @Column({ type: 'text', nullable: true })
  rejectionReason: string;

  @Column({ length: 50, nullable: true })
  paymentMethod: string;

  @Column({ length: 200, nullable: true })
  paymentReference: string;

  @Column({ nullable: true })
  paidByUserId: string;

  @Column({ type: 'timestamptz', nullable: true })
  paidAt: Date;

  @Column({ type: 'text', nullable: true })
  paymentProofUrl: string;

  @Column({ length: 200, nullable: true })
  transactionId: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => VulnerabilityReport)
  @JoinColumn({ name: 'report_id' })
  report: VulnerabilityReport;
}

@Entity({ schema: 'bug_bounty', name: 'bounty_payments' })
export class BountyPayment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  bountyId: string;

  @Column()
  hackerId: string;

  @Column()
  institutionId: string;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  requestedAmount: number;

  @Column({ length: 3, default: 'USD' })
  requestedCurrency: string;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  approvedAmount: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  paidAmount: number;

  @Column({ type: 'decimal', precision: 10, scale: 4, nullable: true })
  exchangeRate: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  yemeniRialAmount: number;

  @Column({ type: 'date', nullable: true })
  exchangeRateDate: Date;

  @Column({ length: 50, nullable: true })
  exchangeRateProvider: string;

  @Column({ length: 50 })
  paymentMethod: string;

  @Column({ length: 100, nullable: true })
  paymentProvider: string;

  @Column({ length: 100, nullable: true })
  yemeniBankTransactionRef: string;

  @Column({ length: 100, nullable: true })
  yemeniCentralBankRef: string;

  @Column({ length: 64, nullable: true })
  westernUnionMtcnHash: string;

  @Column({ default: false })
  yemeniTaxDeducted: boolean;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0.0 })
  taxAmount: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0.0 })
  taxPercentage: number;

  @Column({ type: 'text', nullable: true })
  taxCertificateUrl: string;

  @Column({ default: false })
  centralBankApprovalObtained: boolean;

  @Column({ length: 100, nullable: true })
  centralBankApprovalRef: string;

  @Column({ default: false })
  reportedToYemeniAuthorities: boolean;

  @Column({ nullable: true })
  regulatoryReportId: string;

  @Column({ nullable: true })
  yemeniSanctionsCheckPassed: boolean;

  @Column({ nullable: true })
  yemeniPepCheckPassed: boolean;

  @Column({ nullable: true })
  yemeniAmlCheckPassed: boolean;

  @Column({ length: 20, default: 'DRAFT' })
  paymentStatus: string;

  @Column({ type: 'text', nullable: true })
  yemeniHoldReason: string;

  @Column({ type: 'text', nullable: true })
  yemeniComplianceNotes: string;

  @CreateDateColumn({ type: 'timestamptz' })
  requestedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  yemeniComplianceCheckAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  approvedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  processedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  completedAt: Date;

  @Column({ nullable: true })
  yemeniBusinessDaysTaken: number;

  @Column({ type: 'text', nullable: true })
  internalNotes: string;

  @Column({ type: 'text', nullable: true })
  hackerNotes: string;

  @Column({ nullable: true })
  yemeniComplianceOfficerId: string;

  @Column({ nullable: true })
  yemeniAuditorId: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => Bounty)
  @JoinColumn({ name: 'bounty_id' })
  bounty: Bounty;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'hacker_id' })
  hacker: User;

  @ManyToOne(() => Institution)
  @JoinColumn({ name: 'institution_id' })
  institution: Institution;

  @ManyToOne(() => YemeniRegulatoryReport)
  @JoinColumn({ name: 'regulatory_report_id' })
  regulatoryReport: YemeniRegulatoryReport;
}

// ----------------------------------------------------------------------
// SECTION 5: AUDIT & SECURITY MONITORING
// ----------------------------------------------------------------------

@Entity({ schema: 'bug_bounty', name: 'audit_logs' })
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 64 })
  logHash: string;

  @Column({ length: 64, nullable: true })
  previousLogHash: string;

  @Column()
  blockNumber: number;

  @Column({ length: 100 })
  action: string;

  @Column({ length: 50 })
  actionType: string;

  @Column({ length: 100 })
  entityType: string;

  @Column()
  entityId: string;

  @Column({ nullable: true })
  userId: string;

  @Column({ type: 'inet', nullable: true })
  userIp: string;

  @Column({ type: 'text', nullable: true })
  userAgent: string;

  @Column({ nullable: true })
  sessionId: string;

  @Column({ length: 500, nullable: true })
  resourcePath: string;

  @Column({ length: 10, nullable: true })
  httpMethod: string;

  @Column({ length: 64, nullable: true })
  oldValuesHash: string;

  @Column({ length: 64, nullable: true })
  newValuesHash: string;

  @Column({ length: 64, nullable: true })
  diffHash: string;

  @Column({ length: 100, nullable: true })
  requestId: string;

  @Column({ nullable: true })
  responseStatus: number;

  @Column({ nullable: true })
  responseTimeMs: number;

  @Column({ length: 20, default: 'LOW' })
  securityLevel: string;

  @Column({ default: false })
  requiresYemeniAudit: boolean;

  @Column({ length: 100, nullable: true })
  yemeniAuditReference: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @Column()
  created_at_nanos: number;

  @Column({ type: 'date' })
  logDate: Date;
}

@Entity({ schema: 'bug_bounty', name: 'security_events' })
export class SecurityEvent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  eventType: string;

  @Column({ length: 50 })
  eventCategory: string;

  @Column({ length: 100, nullable: true })
  eventSubtype: string;

  @Column({ length: 20, default: 'MEDIUM' })
  severity: string;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 1.0 })
  confidenceScore: number;

  @Column({ type: 'inet', nullable: true })
  sourceIp: string;

  @Column({ length: 2, nullable: true })
  sourceCountry: string;

  @Column({ type: 'text', nullable: true })
  sourceUserAgent: string;

  @Column({ nullable: true })
  userId: string;

  @Column({ nullable: true })
  sessionId: string;

  @Column({ length: 500, nullable: true })
  affectedResource: string;

  @Column({ length: 500, nullable: true })
  affectedEndpoint: string;

  @Column({ length: 100, nullable: true })
  affectedEntityType: string;

  @Column({ nullable: true })
  affectedEntityId: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column('jsonb', { nullable: true })
  rawEvent: any;

  @Column('jsonb', { nullable: true })
  normalizedEvent: any;

  @Column('jsonb', { nullable: true })
  indicatorsOfCompromise: any;

  @Column({ default: false })
  involvesYemeniData: boolean;

  @Column({ default: false })
  requiresYemeniReporting: boolean;

  @Column({ default: false })
  yemeniReportSubmitted: boolean;

  @Column({ length: 100, nullable: true })
  actionTaken: string;

  @Column({ default: false })
  automatedResponse: boolean;

  @Column('jsonb', { nullable: true })
  responseDetails: any;

  @Column({ length: 20, default: 'OPEN' })
  status: string;

  @Column({ type: 'timestamptz', nullable: true })
  resolvedAt: Date;

  @Column({ nullable: true })
  resolvedByUserId: string;

  @Column({ type: 'text', nullable: true })
  resolutionNotes: string;

  @Column({ default: false })
  alertSent: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  alertSentAt: Date;

  @Column('simple-array', { nullable: true })
  alertChannels: string[];

  @Column('simple-array', { nullable: true })
  alertRecipients: string[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'resolved_by_user_id' })
  resolvedBy: User;
}

@Entity({ schema: 'bug_bounty', name: 'anomaly_rules' })
export class AnomalyRule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 200 })
  ruleName: string;

  @Column({ length: 200, nullable: true })
  ruleNameArabic: string;

  @Column({ type: 'text', nullable: true })
  ruleDescription: string;

  @Column({ type: 'text', nullable: true })
  ruleDescriptionArabic: string;

  @Column({ length: 50 })
  ruleType: string;

  @Column('jsonb')
  conditions: any;

  @Column({ type: 'interval', nullable: true })
  timeWindow: string;

  @Column({ default: false })
  appliesToYemeniOnly: boolean;

  @Column('simple-array', { nullable: true })
  yemeniGovernorates: string[];

  @Column('simple-array', { nullable: true })
  yemeniInstitutionTypes: string[];

  @Column('jsonb')
  actions: any;

  @Column({ length: 20, default: 'MEDIUM' })
  severity: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: false })
  isSystemRule: boolean;

  @Column({ default: 0 })
  triggerCount: number;

  @Column({ type: 'timestamptz', nullable: true })
  lastTriggeredAt: Date;

  @Column({ default: 0 })
  falsePositiveCount: number;

  @Column({ default: 0 })
  truePositiveCount: number;

  @Column({ length: 100, nullable: true })
  yemeniRegulationReference: string;

  @Column({ default: false })
  requiresYemeniApproval: boolean;

  @Column({ default: false })
  yemeniApproved: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @Column({ nullable: true })
  createdByUserId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by_user_id' })
  createdBy: User;
}

// ----------------------------------------------------------------------
// SECTION 6: NOTIFICATION SYSTEM
// ----------------------------------------------------------------------

@Entity({ schema: 'bug_bounty', name: 'notification_templates' })
export class NotificationTemplate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100, unique: true })
  templateKey: string;

  @Column({ length: 200 })
  templateName: string;

  @Column({ length: 200, nullable: true })
  templateNameArabic: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'text', nullable: true })
  descriptionArabic: string;

  @Column({ type: 'text', nullable: true })
  subjectTemplate: string;

  @Column({ type: 'text', nullable: true })
  subjectTemplateArabic: string;

  @Column({ type: 'text' })
  bodyTemplate: string;

  @Column({ type: 'text', nullable: true })
  bodyTemplateArabic: string;

  @Column({ type: 'text', nullable: true })
  bodyHtmlTemplate: string;

  @Column({ type: 'text', nullable: true })
  bodyHtmlTemplateArabic: string;

  @Column('simple-array', { default: ['IN_APP'] })
  channels: string[];

  @Column({ length: 50, nullable: true })
  category: string;

  @Column({ length: 50, nullable: true })
  subcategory: string;

  @Column({ default: false })
  forYemeniUsersOnly: boolean;

  @Column('simple-array', { nullable: true })
  yemeniGovernorates: string[];

  @Column('simple-array', { nullable: true })
  yemeniInstitutionTypes: string[];

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: 1 })
  version: number;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}

@Entity({ schema: 'bug_bounty', name: 'notifications' })
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column({ length: 100 })
  templateKey: string;

  @Column({ length: 500 })
  title: string;

  @Column({ length: 500, nullable: true })
  titleArabic: string;

  @Column({ type: 'text' })
  message: string;

  @Column({ type: 'text', nullable: true })
  messageArabic: string;

  @Column({ type: 'text', nullable: true })
  messageHtml: string;

  @Column({ type: 'text', nullable: true })
  messageHtmlArabic: string;

  @Column('jsonb', { nullable: true })
  data: any;

  @Column('simple-array', { default: [] })
  channelsSent: string[];

  @Column('jsonb', { default: {} })
  channelStatus: any;

  @Column({ default: false })
  isRead: boolean;

  @Column({ default: false })
  isArchived: boolean;

  @Column({ default: false })
  isActionable: boolean;

  @Column({ length: 500, nullable: true })
  actionUrl: string;

  @Column({ length: 100, nullable: true })
  actionLabel: string;

  @Column({ length: 100, nullable: true })
  actionLabelArabic: string;

  @Column({ length: 20, default: 'NORMAL' })
  priority: string;

  @CreateDateColumn({ type: 'timestamptz' })
  sentAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  deliveredAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  readAt: Date;

  @Column({ default: false })
  requiresYemeniApproval: boolean;

  @Column({ default: false })
  yemeniApproved: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  expiresAt: Date;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;
}

@Entity({ schema: 'bug_bounty', name: 'user_notification_settings' })
export class UserNotificationSettings {
  @PrimaryColumn()
  userId: string;

  @Column({ default: true })
  emailEnabled: boolean;

  @Column({ default: false })
  smsEnabled: boolean;

  @Column({ default: false })
  telegramEnabled: boolean;

  @Column({ default: true })
  inAppEnabled: boolean;

  @Column({ default: false })
  webhookEnabled: boolean;

  @Column('jsonb', {
    default: {
      report_updates: true,
      bounty_updates: true,
      system_alerts: true,
      yemeni_compliance: true,
      marketing: false,
      community: true,
    },
  })
  categories: any;

  @Column({ type: 'time', default: '22:00' })
  quietHoursStart: string;

  @Column({ type: 'time', default: '08:00' })
  quietHoursEnd: string;

  @Column({ default: true })
  quietHoursEnabled: boolean;

  @Column({ default: true })
  pauseOnYemeniHolidays: boolean;

  @Column({ default: 50 })
  maxDailyEmails: number;

  @Column({ default: 5 })
  maxDailySms: number;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;
}

// ----------------------------------------------------------------------
// SECTION 7: COMPLIANCE & REGULATORY TABLES
// ----------------------------------------------------------------------

@Entity({ schema: 'bug_bounty', name: 'compliance_records' })
export class ComplianceRecord {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 50 })
  recordType: string;

  @Column({ length: 100, unique: true })
  referenceId: string;

  @Column({ nullable: true })
  userId: string;

  @Column({ nullable: true })
  institutionId: string;

  @Column({ length: 100, nullable: true })
  yemeniRegulationReference: string;

  @Column({ length: 100, nullable: true })
  yemeniAuthority: string;

  @Column({ type: 'date', nullable: true })
  yemeniDeadline: Date;

  @Column('jsonb', { nullable: true })
  requestData: any;

  @Column('jsonb', { nullable: true })
  responseData: any;

  @Column('jsonb', { nullable: true })
  metadata: any;

  @Column({ length: 20, default: 'PENDING' })
  status: string;

  @CreateDateColumn({ type: 'timestamptz' })
  requestedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  processedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  completedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  dueDate: Date;

  @Column({ nullable: true })
  assignedToUserId: string;

  @Column({ nullable: true })
  completedByUserId: string;

  @Column({ nullable: true })
  yemeniComplianceOfficerId: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @Column({ nullable: true })
  createdByUserId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Institution)
  @JoinColumn({ name: 'institution_id' })
  institution: Institution;
}

@Entity({ schema: 'bug_bounty', name: 'data_retention_policies' })
export class DataRetentionPolicy {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 200 })
  policyName: string;

  @Column({ length: 200, nullable: true })
  policyNameArabic: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'text', nullable: true })
  descriptionArabic: string;

  @Column({ length: 100 })
  tableName: string;

  @Column({ type: 'interval' })
  retentionPeriod: string;

  @Column({ length: 20, default: 'ARCHIVE' })
  retentionAction: string;

  @Column({ length: 100, nullable: true })
  yemeniRegulationReference: string;

  @Column({ default: true })
  yemeniRetentionRequired: boolean;

  @Column({ length: 50, nullable: true })
  scheduleCron: string;

  @Column({ type: 'timestamptz', nullable: true })
  lastExecutedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  nextExecutionAt: Date;

  @Column({ type: 'bigint', default: 0 })
  recordsProcessed: number;

  @Column({ nullable: true })
  lastBatchSize: number;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @Column({ nullable: true })
  createdByUserId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by_user_id' })
  createdBy: User;
}

// ----------------------------------------------------------------------
// SECTION 8: SYSTEM MANAGEMENT
// ----------------------------------------------------------------------

@Entity({ schema: 'bug_bounty', name: 'system_configurations' })
@Unique(['configKey', 'environment'])
export class SystemConfiguration {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  configKey: string;

  @Column({ length: 50, default: 'GENERAL' })
  configGroup: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'text', nullable: true })
  descriptionArabic: string;

  @Column('jsonb')
  configValue: any;

  @Column({ length: 20, default: 'STRING' })
  dataType: string;

  @Column({ default: false })
  isEncrypted: boolean;

  @Column({ default: false })
  isSensitive: boolean;

  @Column({ length: 20, default: 'PUBLIC' })
  accessLevel: string;

  @Column('jsonb', { nullable: true })
  validationRules: any;

  @Column('jsonb', { nullable: true })
  allowedValues: any;

  @Column({ default: 1 })
  version: number;

  @Column('jsonb', { nullable: true })
  previousValue: any;

  @Column({ type: 'text', nullable: true })
  changeReason: string;

  @Column({ length: 100, nullable: true })
  yemeniRegulationReference: string;

  @Column({ default: false })
  requiresYemeniApproval: boolean;

  @Column({ default: false })
  yemeniApproved: boolean;

  @Column({ length: 20, default: 'PRODUCTION' })
  environment: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @Column({ nullable: true })
  updatedByUserId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'updated_by_user_id' })
  updatedBy: User;
}

@Entity({ schema: 'bug_bounty', name: 'backup_schedules' })
export class BackupSchedule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  scheduleName: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ length: 20 })
  frequency: string;

  @Column({ length: 50, nullable: true })
  cronExpression: string;

  @Column({ default: 30 })
  retentionDays: number;

  @Column({ default: 100 })
  maxBackups: number;

  @Column({ length: 20, default: 'FULL' })
  backupType: string;

  @Column('simple-array', { nullable: true })
  tablesToBackup: string[];

  @Column('simple-array', { nullable: true })
  excludeTables: string[];

  @Column({ length: 50, default: 'S3' })
  storageProvider: string;

  @Column({ type: 'text', nullable: true })
  storagePath: string;

  @Column({ length: 100, nullable: true })
  encryptionKeyId: string;

  @Column({ default: true })
  storeInYemen: boolean;

  @Column({ length: 50, nullable: true })
  yemeniStorageProvider: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ length: 20, nullable: true })
  lastRunStatus: string;

  @Column({ type: 'text', nullable: true })
  lastRunMessage: string;

  @Column({ type: 'timestamptz', nullable: true })
  lastRunAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  nextRunAt: Date;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @Column({ nullable: true })
  createdByUserId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by_user_id' })
  createdBy: User;
}

@Entity({ schema: 'bug_bounty', name: 'backup_records' })
export class BackupRecord {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: true })
  scheduleId: string;

  @Column({ length: 200 })
  backupName: string;

  @Column({ length: 20 })
  backupType: string;

  @Column({ type: 'bigint', nullable: true })
  backupSizeBytes: number;

  @Column({ type: 'text' })
  backupFilePath: string;

  @Column({ length: 64, nullable: true })
  checksumSha256: string;

  @Column({ length: 32, nullable: true })
  checksumMd5: string;

  @Column({ default: false })
  isVerified: boolean;

  @Column({ default: true })
  storedInYemen: boolean;

  @Column({ default: false })
  yemeniVerified: boolean;

  @Column({ length: 20, default: 'IN_PROGRESS' })
  status: string;

  @CreateDateColumn({ type: 'timestamptz' })
  startedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  completedAt: Date;

  @Column({ nullable: true })
  durationSeconds: number;

  @Column({ type: 'timestamptz', nullable: true })
  restoredAt: Date;

  @Column({ nullable: true })
  restoredByUserId: string;

  @Column({ type: 'text', nullable: true })
  restoreNotes: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @ManyToOne(() => BackupSchedule)
  @JoinColumn({ name: 'schedule_id' })
  schedule: BackupSchedule;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'restored_by_user_id' })
  restoredBy: User;
}

// ----------------------------------------------------------------------
// SECTION 9: MIGRATION & VERSION HISTORY
// ----------------------------------------------------------------------

@Entity({ schema: 'bug_bounty', name: 'schema_migrations' })
@Unique(['migrationName', 'version'])
export class SchemaMigration {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 255 })
  migrationName: string;

  @Column({ length: 64 })
  migrationHash: string;

  @Column({ length: 50 })
  version: string;

  @CreateDateColumn({ type: 'timestamptz' })
  executedAt: Date;

  @Column({ nullable: true })
  executionTimeMs: number;

  @Column({ nullable: true })
  executedByUserId: string;

  @Column({ length: 20, default: 'SUCCESS' })
  status: string;

  @Column({ type: 'text', nullable: true })
  errorMessage: string;

  @Column({ type: 'text', nullable: true })
  errorStackTrace: string;

  @Column({ type: 'text', nullable: true })
  rollbackSql: string;

  @Column({ type: 'timestamptz', nullable: true })
  rolledBackAt: Date;

  @Column({ type: 'text', nullable: true })
  rollbackReason: string;

  @Column({ nullable: true })
  rolledBackByUserId: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'executed_by_user_id' })
  executedBy: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'rolled_back_by_user_id' })
  rolledBackBy: User;
}

@Entity({ schema: 'bug_bounty', name: 'schema_versions' })
export class SchemaVersion {
  @PrimaryColumn({ length: 50 })
  version: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'text', nullable: true })
  descriptionArabic: string;

  @Column({ type: 'date' })
  releaseDate: Date;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  deprecatedAt: Date;

  @Column({ type: 'text', nullable: true })
  deprecationReason: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}

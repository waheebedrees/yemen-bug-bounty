import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  JoinColumn,
  Index,
  Unique,
  Check,
  ValueTransformer,
  ColumnOptions,
  PrimaryColumn,
  BeforeInsert,
  BeforeUpdate,
} from 'typeorm';
import { BaseEntityExtended } from '../base.entity';
import {
  AccountStatus,
  ReportSource,
  SecurityLevel,
  YemeniVerificationLevel,
} from '../../../common/enums';
import { UserSession } from './user-session.entity';
import { UserRole } from './user-role.entity';
import { UserPermission } from './user-permission.entity';
import { InstitutionMemberEntity } from '../institution/institution-member.entity';
import { VulnerabilityReport } from '../report/vulnerability-report.entity';

import * as bcrypt from 'bcrypt';
import { Exclude } from 'class-transformer';
import { UserWebAuthnCredential } from './user-webauthn-credential.entity';
import { UserMfaMethod } from './user-mfa-method.entity';
import { UserBackupCode } from './user-backup-code.entity';
import { EncryptedColumn } from 'src/common/decorators/encrypted-column.decorator';
import { UserSettings } from './user-settings.entity';
import { Device } from '../device/device.entity';

/**
 * Platform users – researchers, institution staff, admins, etc.
 * Contains both standard and Yemeni-specific fields.
 */
@Entity('users')
@Index(['email'], { unique: true })
@Index(['accountStatus'])
@Index(['yemeniVerificationLevel'])
@Index(['lastLoginAt'])
export class User extends BaseEntityExtended {
  /** Unique username (alphanumeric, max 50 chars). */
  @Column({ type: 'varchar', length: 50 })
  username: string;

  @Column({ unique: true, length: 255 })
  email: string;

  // @Column({ unique: true, length: 255 })
  // email: string;
  /** SHA‑256 hash of the lowercase email – for fast unique lookups. */
  @Column({ type: 'varchar', unique: true, length: 255 })
  emailHash: string;

  /** Bcrypt hash of the user's password. */
  @Column({ type: 'varchar', length: 255 })
  passwordHash: string;

  /** Version of the password hash (for algorithm upgrades). */
  @Column({ default: 1 })
  passwordVersion: number;

  /** Timestamp of last password change. */
  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  passwordChangedAt: Date;

  /** Timestamp when password expires (null = never). */
  @Column({ type: 'timestamptz', nullable: true })
  passwordExpiresAt: Date;

  /** Array of previous password hashes (to prevent reuse). */
  @Column('jsonb', { nullable: true })
  previousPasswordsHash: Array<{ hash: string; changedAt: Date }>;

  /** Email verification status */
  @Column({ default: false })
  emailVerified: boolean;

  /** Timestamp when email was verified */
  @Column({ type: 'timestamptz', nullable: true })
  emailVerifiedAt: Date;

  @Column({ default: false })
  webauthnEnabled: boolean;

  /** Whether multi-factor authentication is enabled. */
  @Column({ default: false })
  mfaEnabled: boolean;

  /** Whether WebAuthn (passkey) is enabled for this user */

  /** Type of MFA (e.g., 'TOTP', 'SMS', 'WEBAUTHN'). */
  // @Column({
  //   type: 'varchar',
  //   length: 20,
  //   nullable: true,
  //   enum: ['totp', 'sms', 'email', 'webauthn'],
  // })
  // mfaType: string | null;

  /** Hashed MFA secret (for TOTP) – hash only. */
  // @Column({ type: 'varchar', nullable: true, length: 64 })
  // mfaSecretHash: string | null;

  /** Current Yemeni verification level. */
  @Column({
    enum: YemeniVerificationLevel,
    default: YemeniVerificationLevel.NONE,
  })
  yemeniVerificationLevel: YemeniVerificationLevel;

  /** Whether the user is Yemeni-verified (composite flag). */
  @Column({ default: false })
  yemeniVerified: boolean;

  /** Timestamp when Yemeni verification was granted. */
  @Column({ type: 'timestamptz', nullable: true })
  yemeniVerifiedAt: Date;

  /** User ID of the verifier (staff). */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  yemeniVerifiedBy: string;

  /** Hashed full name (PII protection). */
  @EncryptedColumn({ nullable: true })
  fullNameHash: string;

  /** Hashed date of birth. */
  @Column({ nullable: true, length: 255 })
  dateOfBirthHash: string;

  /** Country code for phone number (default Yemen +967). */
  @Column({ length: 3, default: '967' })
  phoneCountryCode: string;

  /** Hashed phone number. */
  @Column({ type: 'varchar', nullable: true, length: 255 })
  phoneNumberHash: string | null;

  /** Whether the phone number has been verified. */
  @Column({ default: false })
  phoneVerified: boolean;

  /** Timestamp of phone verification. */
  @Column({ type: 'timestamptz', nullable: true })
  phoneVerifiedAt: Date;

  /** ISO 3166-1 alpha-2 country code. */
  @Column({ length: 2, default: 'YE' })
  countryCode: string;

  /** Governorate within Yemen (if applicable). */
  @Column({ type: 'varchar', nullable: true, length: 100 })
  governorate: string;

  /** City within Yemen (if applicable). */
  @Column({ type: 'varchar', nullable: true, length: 100 })
  city: string;

  /** IANA timezone (default Asia/Aden). */
  @Column({ default: 'Asia/Aden', length: 50 })
  timezone: string;

  /** Preferred language (e.g., 'ar_YE', 'en_US'). */
  @Column({ default: 'ar_YE', length: 10 })
  preferredLanguage: string;

  /** Whether the user is a Yemeni student. */
  @Column({ default: false })
  isYemeniStudent: boolean;

  /** Whether the user is a Yemeni academic/researcher. */
  @Column({ default: false })
  isYemeniAcademic: boolean;

  /** Whether the user is a Yemeni professional. */
  @Column({ default: false })
  isYemeniProfessional: boolean;

  /** URL to profile image (public CDN). */
  @Column({ type: 'varchar', nullable: true, length: 500 })
  profileImageUrl: string | null;

  /** Biography (English). */
  @Column({ type: 'text', nullable: true })
  biography: string;

  /** Biography (Arabic). */
  @Column({ type: 'text', nullable: true })
  biographyArabic: string;

  /** Personal website URL. */
  @Column({ type: 'varchar', nullable: true, length: 500 })
  websiteUrl: string;

  /** GitHub username (public). */
  @Column({ type: 'varchar', nullable: true, length: 100 })
  githubUsername: string;

  /** LinkedIn profile URL. */
  @Column({ type: 'varchar', nullable: true, length: 500 })
  linkedinUrl: string;

  /** Twitter/X username. */
  @Column({ type: 'varchar', nullable: true, length: 100 })
  twitterUsername: string;

  /** Areas of expertise (JSON array). */
  @Column({ type: 'jsonb', nullable: true })
  areasOfExpertise: string[];

  /** Certifications (JSON array). */
  @Column({ type: 'jsonb', nullable: true })
  certifications: string[];

  /** Security tools used (JSON array). */
  @Column({ type: 'jsonb', nullable: true })
  toolsUsed: string[];

  /** Years of professional experience. */
  @Column({ nullable: true })
  yearsOfExperience: number;

  /** Whether the user accepted Yemen-specific terms. */
  @Column({ default: false })
  acceptedYemeniTerms: boolean;

  /** Version of Yemeni terms accepted. */
  @Column({ default: 1 })
  yemeniTermsVersion: number;

  /** Timestamp of acceptance. */
  @Column({ type: 'timestamptz', nullable: true })
  yemeniTermsAcceptedAt: Date;

  /** Consent for data localization within Yemen. */
  @Column({ default: false })
  dataLocalizationConsent: boolean;

  /** Timestamp of consent. */
  @Column({ type: 'timestamptz', nullable: true })
  consentGivenAt: Date;

  /** Account status (active, suspended, banned, etc.). */
  @Column({ enum: AccountStatus, default: AccountStatus.PENDING_VERIFICATION })
  accountStatus: AccountStatus;

  /** Reason for current account status. */
  @Column({ type: 'text', nullable: true })
  accountStatusReason: string;

  /** Timestamp when status last changed. */
  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  accountStatusChangedAt: Date;

  /** Security level (affects session policies). */
  @Column({ enum: SecurityLevel, default: SecurityLevel.STANDARD })
  securityLevel: SecurityLevel;

  /** Risk score (0-100) for fraud/abuse detection. */
  @Column({ default: 0 })
  // @Check(`"riskScore" >= 0`)
  riskScore: number;

  /** Timestamp of last risk assessment. */
  @Column({ type: 'timestamptz', nullable: true })
  riskAssessmentDate: Date;

  /** Last login timestamp. */
  @Column({ type: 'timestamptz', nullable: true })
  lastLoginAt: Date;

  /** IP address of last login. */
  @Column({ type: 'inet', nullable: true })
  lastLoginIp: string;

  /** Country code of last login (derived from IP). */
  @Column({ length: 2, nullable: true })
  lastLoginCountry: string;

  /** User agent of last login. */
  @Column({ type: 'text', nullable: true })
  lastLoginUserAgent: string;

  /** Number of consecutive failed login attempts. */
  @Column({ default: 0 })
  failedLoginAttempts: number;

  /** Timestamp of last failed login. */
  @Column({ type: 'timestamptz', nullable: true })
  lastFailedLogin: Date;

  /** If account is locked, timestamp until lock expires. */
  @Column({ type: 'timestamptz', nullable: true })
  accountLockedUntil: Date | null;

  /** Counters for Yemeni-specific statistics. */
  @Column({ default: 0 })
  yemeniReportsSubmitted: number;

  @Column({ default: 0 })
  yemeniReportsAccepted: number;

  @Column({ default: 0 })
  yemeniInstitutionsHelped: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  // @Check(`"yemeniBountyEarned" >= 0`)
  yemeniBountyEarned: number;

  /** Global reputation score. */
  @Column({ default: 0 })
  reputationScore: number;

  /** Total bounty earned (all currencies converted to USD). */
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  // @Check(`"totalBountyEarned" >= 0`)
  totalBountyEarned: number;

  /** Global report statistics. */
  @Column({ default: 0 })
  reportsSubmitted: number;

  @Column({ default: 0 })
  reportsAccepted: number;

  @Column({ default: 0 })
  reportsAwarded: number;

  /** Average severity of submitted reports. */
  @Column({ type: 'decimal', precision: 3, scale: 1, nullable: true })
  averageSeverityScore: number;

  /** How the user registered. */
  @Column({ enum: ReportSource, default: ReportSource.WEB })
  registrationMethod: ReportSource;

  /** IP address used during registration. */
  @Column({ type: 'inet', nullable: true })
  registrationIp: string;

  /** Country code derived from registration IP. */
  @Column({ length: 2, nullable: true })
  registrationCountry: string;

  /** User agent during registration. */
  @Column({ type: 'text', nullable: true })
  registrationUserAgent: string;

  /** User ID who invited this user (if any). */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  invitedByUserId: string;

  /** Hashed invitation token. */
  @Column({ nullable: true, length: 255 })
  invitationTokenHash: string;

  /** Last seen timestamp (for presence). */
  @Column({ type: 'timestamptz', nullable: true })
  lastSeenAt: Date;

  // Login Security
  @Column({ default: true })
  isActive: boolean;

  @Exclude()
  @Column({ type: 'timestamp', nullable: true })
  lastPasswordChangeAt: Date;

  // Relations
  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'yemeniVerifiedBy' })
  yemeniVerifiedByUser?: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'invitedByUserId' })
  invitedBy?: User;

  @OneToMany(() => UserSession, (session) => session.user, {
    cascade: true,
  })
  sessions: UserSession[];

  // Relationships
  @OneToMany(() => UserRole, (userRole) => userRole.user)
  roles: UserRole[];

  @OneToMany(() => UserPermission, (userPermission) => userPermission.user)
  userPermissions: UserPermission[];

  @OneToMany(() => InstitutionMemberEntity, (member) => member.user)
  institutionMemberships: InstitutionMemberEntity[];

  @OneToMany(() => VulnerabilityReport, (report) => report.assignedTo)
  assignedReports: VulnerabilityReport[];

  @OneToMany(() => VulnerabilityReport, (report) => report.reporter)
  submittedReports: VulnerabilityReport[];

  /** WebAuthn credentials registered by the user */
  @OneToMany(() => UserWebAuthnCredential, (cred) => cred.user, {
    cascade: true,
  })
  webauthnCredentials: UserWebAuthnCredential[];

  @OneToMany(() => UserMfaMethod, (m) => m.user)
  mfaMethods: UserMfaMethod[];

  @OneToMany(() => UserBackupCode, (b) => b.user)
  backupCodes: UserBackupCode[];

  @OneToOne(() => UserSettings, (settings) => settings.user, { cascade: true })
  settings: UserSettings;

  @OneToMany(() => Device, (device) => device.user)
  devices: Device[];

  @BeforeInsert()
  @BeforeUpdate()
  async hashPassword(): Promise<void> {
    if (this.passwordHash && !this.passwordHash.startsWith('$2b$')) {
      const salt = await bcrypt.genSalt(10);
      this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
    }
  }

  async validatePassword(password: string): Promise<boolean> {
    return bcrypt.compare(password, this.passwordHash);
  }

  isAccountLocked(): boolean {
    if (!this.accountLockedUntil) return false;
    return new Date() < this.accountLockedUntil;
  }

  incrementFailedAttempts(maxAttempts: number = 5): void {
    this.failedLoginAttempts += 1;
    if (this.failedLoginAttempts >= maxAttempts) {
      this.accountLockedUntil = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    }
  }

  resetFailedAttempts(): void {
    this.failedLoginAttempts = 0;
    this.accountLockedUntil = null;
  }
}

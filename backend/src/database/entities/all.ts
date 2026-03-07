// import {
//   PrimaryGeneratedColumn,
//   CreateDateColumn,
//   UpdateDateColumn,
//   BeforeUpdate,
//   Column,
//   Index,
//   OneToMany,
//   OneToOne,
//   ManyToOne,
//   JoinColumn,
//   Entity,
//   BeforeInsert,
//   Check,
// } from 'typeorm';
// import { ApiProperty } from '@nestjs/swagger';

// export enum YemenGovernorate {
//   ADEN = 'Aden',
//   AMRAN = 'Amran',
//   ABYAN = 'Abyan',
//   AL_BAYDA = 'Al_Bayda',
//   AL_DHALEE = 'Al_Dhalee',
//   AL_HUDAYDAH = 'Al_Hudaydah',
//   AL_JAWF = 'Al_Jawf',
//   AL_MAHRAH = 'Al_Mahrah',
//   AL_MAHWIT = 'Al_Mahwit',
//   AMANAT_AL_ASIMAH = 'Amanat_Al_Asimah',
//   DHAMAR = 'Dhamar',
//   HADRAMOUT = 'Hadramaut',
//   HAJJAH = 'Hajjah',
//   IBB = 'Ibb',
//   LAHIJ = 'Lahij',
//   MARIB = 'Marib',
//   RAYMAH = 'Raymah',
//   SAADA = 'Saada',
//   SANAA = 'Sanaa',
//   SHABWAH = 'Shabwah',
//   SOCOTRA = 'Socotra',
//   TAIZ = 'Taiz',
// }

// export enum YemenInstitutionType {
//   GOVERNMENT_MINISTRY = 'government_ministry',
//   GOVERNMENT_AGENCY = 'government_agency',
//   MILITARY = 'military',
//   SECURITY_FORCES = 'security_forces',
//   CENTRAL_BANK = 'central_bank',
//   COMMERCIAL_BANK = 'commercial_bank',
//   TELECOM = 'telecom',
//   ENERGY_OIL_GAS = 'energy_oil_gas',
//   WATER_SANITATION = 'water_sanitation',
//   HEALTH_HOSPITAL = 'health_hospital',
//   EDUCATION_UNIVERSITY = 'education_university',
//   TRANSPORTATION = 'transportation',
//   CRITICAL_INFRASTRUCTURE = 'critical_infrastructure',
//   PRIVATE_CORPORATION = 'private_corporation',
//   NGO_INTERNATIONAL = 'ngo_international',
//   OTHER = 'other',
// }

// export enum YemenComplianceStatus {
//   PENDING = 'pending',
//   UNDER_REVIEW = 'under_review',
//   NCA_APPROVED = 'nca_approved',
//   CB_APPROVED = 'cb_approved',
//   COMPLIANCE_MET = 'compliance_met',
//   NON_COMPLIANT = 'non_compliant',
//   SUSPENDED = 'suspended',
// }

// export enum YemenPaymentMethod {
//   BANK_TRANSFER_YER = 'bank_transfer_yer',
//   BANK_TRANSFER_USD = 'bank_transfer_usd',
//   WESTERN_UNION = 'western_union',
//   MONEYGRAM = 'moneygram',
//   HAWALA = 'hawala',
//   CRYPTO = 'crypto',
//   PAYPAL = 'paypal',
//   CASH_DELIVERY = 'cash_delivery',
//   OTHER = 'other',
// }

// export enum YemenClassificationLevel {
//   PUBLIC = 'public',
//   INTERNAL = 'internal',
//   CONFIDENTIAL = 'confidential',
//   SECRET = 'secret',
//   TOP_SECRET = 'top_secret',
//   RESTRICTED = 'restricted',
// }

// // src/common/enums/security.enum.ts
// export enum SecurityEventSeverity {
//   CRITICAL = 'critical',
//   HIGH = 'high',
//   MEDIUM = 'medium',
//   LOW = 'low',
//   INFO = 'info',
// }

// export enum SecurityEventCategory {
//   AUTHENTICATION = 'authentication',
//   AUTHORIZATION = 'authorization',
//   DATA_ACCESS = 'data_access',
//   SYSTEM = 'system',
//   NETWORK = 'network',
//   APPLICATION = 'application',
//   COMPLIANCE = 'compliance',
// }

// export enum RiskLevel {
//   CRITICAL = 'critical',
//   HIGH = 'high',
//   MEDIUM = 'medium',
//   LOW = 'low',
//   INFO = 'info',
// }
// export abstract class BaseEntity {
//   @ApiProperty({ description: 'Unique identifier' })
//   @PrimaryGeneratedColumn('uuid')
//   id: string;

//   @ApiProperty({ description: 'Creation timestamp' })
//   @CreateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
//   createdAt: Date;

//   @ApiProperty({ description: 'Last update timestamp' })
//   @UpdateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
//   updatedAt: Date;

//   @BeforeUpdate()
//   updateTimestamp() {
//     this.updatedAt = new Date();
//   }
// }

// @Entity('encryption_keys')
// @Index('idx_encryption_keys_state', ['keyState'])
// @Index('idx_encryption_keys_rotation', ['nextRotationAt'])
// @Index('idx_encryption_keys_nca', ['yemenNcaApproved', 'ncaApprovalDate'])
// export class EncryptionKey extends BaseEntity {
//   @Column({ type: 'varchar', length: 100, unique: true })
//   kmsKeyId: string;

//   @Column({ type: 'varchar', length: 255, nullable: true })
//   kmsArn: string;

//   @Column({ type: 'varchar', length: 50, default: 'me-south-1' })
//   kmsRegion: string;

//   @Column({ type: 'varchar', length: 100 })
//   alias: string;

//   @Column({ type: 'text', nullable: true })
//   description: string;

//   @Column({ type: 'varchar', length: 50, default: 'AES-256-GCM' })
//   algorithm: string;

//   @Column({ type: 'int', default: 256 })
//   keySize: number;

//   @Column({ type: 'int', default: 1 })
//   keyVersion: number;

//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'ENABLED',
//     enum: [
//       'ENABLED',
//       'DISABLED',
//       'PENDING_ROTATION',
//       'PENDING_DELETION',
//       'DELETED',
//     ],
//   })
//   keyState: string;

//   @Column({ type: 'boolean', default: false })
//   quantumResistant: boolean;

//   @Column({ type: 'varchar', length: 50, nullable: true })
//   postQuantumAlgorithm: string;

//   @Column({ type: 'int', default: 90 })
//   rotationPeriodDays: number;

//   @Column({ type: 'timestamptz', nullable: true })
//   lastRotatedAt: Date;

//   @Column({ type: 'timestamptz', nullable: true })
//   nextRotationAt: Date;

//   @Column({ type: 'int', default: 0 })
//   usageCount: number;

//   @Column({ type: 'timestamptz', nullable: true })
//   lastUsedAt: Date;

//   // Yemen Compliance
//   @Column({ type: 'boolean', default: false })
//   yemenNcaApproved: boolean;

//   @Column({ type: 'date', nullable: true })
//   ncaApprovalDate: Date;

//   @Column({ type: 'varchar', length: 100, nullable: true })
//   ncaCertificateNumber: string;

//   @Column({ type: 'uuid', nullable: true })
//   createdBy: string;

//   @BeforeInsert()
//   @BeforeUpdate()
//   calculateNextRotation() {
//     if (this.lastRotatedAt && this.rotationPeriodDays) {
//       const nextRotation = new Date(this.lastRotatedAt);
//       nextRotation.setDate(nextRotation.getDate() + this.rotationPeriodDays);
//       this.nextRotationAt = nextRotation;
//     }
//   }
// }

// // src/modules/users/entities/user.entity.ts

// @Entity('users')
// @Index('idx_users_email', ['email'])
// @Index('idx_users_username', ['username'])
// @Index('idx_users_account_status', ['accountStatus'])
// @Index('idx_users_country_governorate', ['countryCode', 'governorate'])
// @Index('idx_users_reputation', ['reputationScore'])
// @Index('idx_users_created_at', ['createdAt'])
// @Index('idx_users_verified', ['yemenVerified', 'verifiedAt'])
// @Index('idx_users_last_login', ['lastLoginAt'])
// export class User extends BaseEntity {
//   @Column({ type: 'varchar', length: 50, unique: true })
//   username: string;

//   @Column({ type: 'varchar', length: 255, unique: true })
//   email: string;

//   @Column({ type: 'varchar', length: 255 })
//   passwordHash: string;

//   @Column({ type: 'int', default: 1 })
//   passwordVersion: number;

//   @Column({ type: 'timestamptz', default: () => 'NOW()' })
//   passwordChangedAt: Date;

//   @Column({ type: 'timestamptz' })
//   passwordExpiresAt: Date;

//   // MFA
//   @Column({ type: 'boolean', default: false })
//   mfaEnabled: boolean;

//   @Column({
//     type: 'varchar',
//     length: 20,
//     nullable: true,
//     enum: ['totp', 'sms', 'email', 'webauthn'],
//   })
//   mfaType: string;

//   @Column({ type: 'bytea', nullable: true })
//   mfaSecretEncrypted: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   mfaSecretIv: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   mfaSecretAuthTag: Buffer;

//   @Column('text', { array: true, nullable: true })
//   backupCodesHash: string[];

//   // Personal Information (Encrypted)
//   @Column({ type: 'bytea', nullable: true })
//   fullNameEncrypted: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   fullNameIv: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   fullNameAuthTag: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   fullNameArEncrypted: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   fullNameArIv: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   fullNameArAuthTag: Buffer;

//   // Yemen Identification
//   @Column({ type: 'bytea', nullable: true })
//   nationalIdNumberEncrypted: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   nationalIdNumberIv: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   nationalIdNumberAuthTag: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   passportNumberEncrypted: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   passportNumberIv: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   passportNumberAuthTag: Buffer;

//   // Location
//   @Column({ type: 'char', length: 2, default: 'YE' })
//   countryCode: string;

//   @Column({
//     type: 'enum',
//     enum: YemenGovernorate,
//     nullable: true,
//   })
//   governorate: YemenGovernorate;

//   @Column({ type: 'varchar', length: 100, nullable: true })
//   city: string;

//   // Contact
//   @Column({ type: 'bytea', nullable: true })
//   phoneNumberEncrypted: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   phoneNumberIv: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   phoneNumberAuthTag: Buffer;

//   @Column({ type: 'boolean', default: false })
//   emailVerified: boolean;

//   @Column({ type: 'boolean', default: false })
//   phoneVerified: boolean;

//   @Column({ type: 'timestamptz', nullable: true })
//   verifiedAt: Date;

//   // Professional
//   @Column({ type: 'varchar', length: 100, nullable: true })
//   occupation: string;

//   @Column({ type: 'varchar', length: 200, nullable: true })
//   organization: string;

//   @Column({ type: 'varchar', length: 50, nullable: true })
//   githubUsername: string;

//   @Column({ type: 'varchar', length: 255, nullable: true })
//   linkedinUrl: string;

//   // Security
//   @Column({ type: 'text', nullable: true })
//   pgpPublicKey: string;

//   @Column({ type: 'varchar', length: 50, nullable: true })
//   pgpKeyFingerprint: string;

//   @Column({ type: 'int', default: 1 })
//   securityClearanceLevel: number;

//   // Account Status
//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'pending_verification',
//     enum: [
//       'pending_verification',
//       'active',
//       'suspended',
//       'locked',
//       'deactivated',
//       'under_review',
//     ],
//   })
//   accountStatus: string;

//   // Login Security
//   @Column({ type: 'timestamptz', nullable: true })
//   lastLoginAt: Date;

//   @Column({ type: 'inet', nullable: true })
//   lastLoginIp: string;

//   @Column({ type: 'int', default: 0 })
//   failedLoginAttempts: number;

//   @Column({ type: 'timestamptz', nullable: true })
//   accountLockedUntil: Date;

//   // Reputation System
//   @Column({ type: 'int', default: 0 })
//   reputationScore: number;

//   @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
//   totalBountyEarned: number;

//   @Column({ type: 'int', default: 0 })
//   reportsSubmitted: number;

//   @Column({ type: 'int', default: 0 })
//   reportsAccepted: number;

//   // Yemen Verification
//   @Column({ type: 'boolean', default: false })
//   yemenVerified: boolean;

//   @Column({ type: 'varchar', length: 50, nullable: true })
//   verificationMethod: string;

//   @Column({ type: 'text', nullable: true })
//   verificationDocumentUrl: string;

//   @Column({ type: 'timestamptz', nullable: true })
//   lastSeenAt: Date;

//   // Relationships
//   // @OneToMany(() => UserRole, (userRole) => userRole.user)
//   // roles: UserRole[];

//   // @OneToOne(() => YemenIdVerification, (verification) => verification.user)
//   // yemenVerification: YemenIdVerification;

//   // @OneToMany(() => InstitutionMember, (member) => member.user)
//   // institutionMemberships: InstitutionMember[];

//   // @OneToMany(() => VulnerabilityReport, (report) => report.reporter)
//   // submittedReports: VulnerabilityReport[];

//   // @OneToMany(() => VulnerabilityReport, (report) => report.assignedTo)
//   // assignedReports: VulnerabilityReport[];

//   // @OneToMany(() => Bounty, (bounty) => bounty.approvedBy)
//   // approvedBounties: Bounty[];

//   // @OneToMany(() => Payment, (payment) => payment.hacker)
//   // payments: Payment[];

//   // @OneToMany(() => UserSession, (session) => session.user)
//   // sessions: UserSession[];

//   // @OneToMany(() => Notification, (notification) => notification.user)
//   // notifications: Notification[];

//   @BeforeInsert()
//   setPasswordExpiry() {
//     if (!this.passwordExpiresAt) {
//       const expiryDate = new Date();
//       expiryDate.setDate(expiryDate.getDate() + 90); // 90 days
//       this.passwordExpiresAt = expiryDate;
//     }
//   }
// }

// @Entity('yemen_id_verification')
// @Index('idx_yemen_id_verification_user', ['userId'])
// @Index('idx_yemen_id_verification_status', ['verificationStatus'])
// @Index('idx_yemen_id_verification_expiry', ['documentExpiryDate'])
// export class YemenIdVerification extends BaseEntity {
//   @Column()
//   userId: string;

//   @Column({
//     type: 'varchar',
//     length: 50,
//     enum: ['national_id', 'passport', 'biometric'],
//   })
//   verificationType: string;

//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'pending',
//     enum: ['pending', 'verified', 'rejected', 'expired'],
//   })
//   verificationStatus: string;

//   @Column({ type: 'varchar', length: 255 })
//   documentNumberHash: string;

//   @Column({ type: 'date', nullable: true })
//   documentExpiryDate: Date;

//   @Column({ type: 'varchar', length: 100, nullable: true })
//   issuingAuthority: string;

//   // Verification Proof
//   @Column({ type: 'text', nullable: true })
//   frontImageUrl: string;

//   @Column({ type: 'text', nullable: true })
//   backImageUrl: string;

//   @Column({ type: 'text', nullable: true })
//   selfieImageUrl: string;

//   @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
//   verificationMatchScore: number;

//   // Yemen Context
//   @Column({
//     type: 'enum',
//     enum: YemenGovernorate,
//     nullable: true,
//   })
//   governorate: YemenGovernorate;

//   @Column({ type: 'varchar', length: 100, nullable: true })
//   placeOfIssue: string;

//   // Processing
//   @Column({ type: 'uuid', nullable: true })
//   verifiedBy: string;

//   @Column({ type: 'timestamptz', nullable: true })
//   verifiedAt: Date;

//   @Column({ type: 'text', nullable: true })
//   verificationNotes: string;

//   // Relationships
//   // @ManyToOne(() => User, (user) => user.yemenVerification, {
//   //   onDelete: 'CASCADE',
//   // })
//   // @JoinColumn({ name: 'userId' })
//   // user: User;
// }

// @Entity('user_roles')
// @Index('idx_user_roles_user', ['userId'])
// @Index('idx_user_roles_role', ['roleId'])
// export class UserRole extends BaseEntity {
//   @Column()
//   userId: string;

//   @Column()
//   roleId: string;

//   @Column({ type: 'timestamptz', default: () => 'NOW()' })
//   assignedAt: Date;

//   @Column({ type: 'uuid', nullable: true })
//   assignedBy: string;

//   @Column({ type: 'text', nullable: true })
//   assignmentReason: string;

//   @Column({ type: 'varchar', length: 50, default: 'global' })
//   scopeType: string;

//   @Column({ type: 'uuid', nullable: true })
//   scopeId: string;

//   @Column({ type: 'timestamptz', nullable: true })
//   expiresAt: Date;

//   @Column({ type: 'boolean', default: true })
//   isActive: boolean;

//   // Relationships
//   // @ManyToOne(() => User, (user) => user.roles, { onDelete: 'CASCADE' })
//   // @JoinColumn({ name: 'userId' })
//   // user: User;

//   // @ManyToOne(() => SystemRole, (role) => role.userRoles, { onDelete: 'CASCADE' })
//   // @JoinColumn({ name: 'roleId' })
//   // role: SystemRole;
// }

// @Entity('system_roles')
// export class SystemRole extends BaseEntity {
//   @Column({ type: 'varchar', length: 50, unique: true })
//   code: string;

//   @Column({ type: 'varchar', length: 100 })
//   name: string;

//   @Column({ type: 'varchar', length: 100, nullable: true })
//   nameAr: string;

//   @Column({ type: 'text', nullable: true })
//   description: string;

//   @Column({ type: 'text', nullable: true })
//   descriptionAr: string;

//   @Column({ type: 'boolean', default: true })
//   isSystemRole: boolean;

//   @Column({ type: 'boolean', default: false })
//   isDefault: boolean;

//   @Column({ type: 'int', default: 100 })
//   precedence: number;

//   // Yemen Context
//   @Column({ type: 'boolean', default: false })
//   requiresYemenVerification: boolean;

//   @Column({ type: 'int', default: 1 })
//   minimumClearanceLevel: number;

//   @Column({ type: 'timestamptz', nullable: true })
//   deprecatedAt: Date;

//   // Relationships
//   // @OneToMany(() => UserRole, (userRole) => userRole.role)
//   // userRoles: UserRole[];

//   // @OneToMany(() => RolePermission, (rolePermission) => rolePermission.role)
//   // rolePermissions: RolePermission[];
// }

// @Entity('permissions')
// export class Permission extends BaseEntity {
//   @Column({ type: 'varchar', length: 100, unique: true })
//   code: string;

//   @Column({ type: 'varchar', length: 200 })
//   name: string;

//   @Column({ type: 'varchar', length: 200, nullable: true })
//   nameAr: string;

//   @Column({ type: 'text', nullable: true })
//   description: string;

//   @Column({ type: 'text', nullable: true })
//   descriptionAr: string;

//   @Column({
//     type: 'varchar',
//     length: 50,
//     enum: [
//       'user_management',
//       'report_management',
//       'institution_management',
//       'bounty_management',
//       'system_management',
//       'audit_management',
//       'security_management',
//       'compliance_management',
//     ],
//   })
//   category: string;

//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'medium',
//     enum: ['critical', 'high', 'medium', 'low', 'info'],
//   })
//   riskLevel: string;

//   // Yemen Context
//   @Column({ type: 'boolean', default: false })
//   requiresYemenClearance: boolean;

//   @Column({ type: 'int', default: 1 })
//   minimumClearanceLevel: number;

//   @Column({ type: 'timestamptz', nullable: true })
//   deprecatedAt: Date;

//   // Relationships
//   // @OneToMany(() => RolePermission, (rolePermission) => rolePermission.permission)
//   // rolePermissions: RolePermission[];
// }

// @Entity('role_permissions')
// @Index('idx_role_permissions_role', ['roleId'])
// @Index('idx_role_permissions_permission', ['permissionId'])
// export class RolePermission extends BaseEntity {
//   @Column()
//   roleId: string;

//   @Column()
//   permissionId: string;

//   @Column({ type: 'timestamptz', default: () => 'NOW()' })
//   grantedAt: Date;

//   @Column({ type: 'uuid', nullable: true })
//   grantedBy: string;

//   @Column({ type: 'text', nullable: true })
//   grantReason: string;

//   @Column({ type: 'varchar', length: 50, default: 'global' })
//   scopeType: string;

//   @Column({ type: 'uuid', nullable: true })
//   scopeId: string;

//   @Column({ type: 'timestamptz', nullable: true })
//   expiresAt: Date;

//   @Column({ type: 'boolean', default: true })
//   isActive: boolean;

//   // Relationships
//   // @ManyToOne(() => SystemRole, (role) => role.rolePermissions, { onDelete: 'CASCADE' })
//   // @JoinColumn({ name: 'roleId' })
//   // role: SystemRole;

//   // @ManyToOne(() => Permission, (permission) => permission.rolePermissions, { onDelete: 'CASCADE' })
//   // @JoinColumn({ name: 'permissionId' })
//   // permission: Permission;
// }

// @Entity('user_sessions')
// @Index('idx_user_sessions_user', ['userId'])
// @Index('idx_user_sessions_expires', ['refreshTokenExpiresAt'])
// @Index('idx_user_sessions_device', ['deviceId'])
// @Index('idx_user_sessions_ip', ['ipAddress'])
// @Index('idx_user_sessions_risk', ['isRisky', 'createdAt'])
// export class UserSession extends BaseEntity {
//   @Column()
//   userId: string;

//   @Column({ type: 'varchar', length: 255, unique: true })
//   sessionTokenHash: string;

//   @Column({ type: 'varchar', length: 255, unique: true })
//   refreshTokenHash: string;

//   @Column({ type: 'varchar', length: 200 })
//   deviceId: string;

//   @Column({ type: 'jsonb' })
//   deviceFingerprint: Record<string, any>;

//   @Column({ type: 'varchar', length: 100, nullable: true })
//   deviceName: string;

//   @Column({
//     type: 'varchar',
//     length: 50,
//     enum: ['desktop', 'mobile', 'tablet', 'unknown'],
//   })
//   deviceType: string;

//   @Column({ type: 'text', nullable: true })
//   userAgent: string;

//   @Column({ type: 'inet' })
//   ipAddress: string;

//   @Column({ type: 'varchar', length: 2, nullable: true })
//   ipCountry: string;

//   @Column({ type: 'varchar', length: 100, nullable: true })
//   ipCity: string;

//   @Column({ type: 'boolean', default: false })
//   vpnDetected: boolean;

//   @Column({ type: 'boolean', default: false })
//   proxyDetected: boolean;

//   @Column({ type: 'timestamptz', default: () => 'NOW()' })
//   issuedAt: Date;

//   @Column({ type: 'timestamptz' })
//   accessTokenExpiresAt: Date;

//   @Column({ type: 'timestamptz' })
//   refreshTokenExpiresAt: Date;

//   @Column({ type: 'timestamptz', default: () => 'NOW()' })
//   lastActivityAt: Date;

//   @Column({ type: 'boolean', default: false })
//   isRevoked: boolean;

//   @Column({ type: 'timestamptz', nullable: true })
//   revokedAt: Date;

//   @Column({ type: 'varchar', length: 100, nullable: true })
//   revocationReason: string;

//   @Column({ type: 'int', default: 0 })
//   riskScore: number;

//   @Column('text', { array: true, nullable: true })
//   riskReasons: string[];

//   // Computed Column
//   @Column({
//     type: 'boolean',
//     generatedType: 'STORED',
//     asExpression: 'risk_score > 70',
//   })
//   isRisky: boolean;

//   // Relationships
//   // @ManyToOne(() => User, (user) => user.sessions, { onDelete: 'CASCADE' })
//   // @JoinColumn({ name: 'userId' })
//   // user: User;

//   // @OneToMany(() => SessionActivity, (activity) => activity.session)
//   // activities: SessionActivity[];
// }

// @Entity('session_activities')
// @Index('idx_session_activities_user_time', ['userId', 'occurredAt'])
// @Index('idx_session_activities_session', ['sessionId', 'occurredAt'])
// @Index('idx_session_activities_action', ['action'])
// @Index('idx_session_activities_ip', ['ipAddress', 'occurredAt'])
// export class SessionActivity extends BaseEntity {
//   @Column()
//   sessionId: string;

//   @Column()
//   userId: string;

//   @Column({ type: 'varchar', length: 100 })
//   action: string;

//   @Column({ type: 'varchar', length: 500, nullable: true })
//   endpoint: string;

//   @Column({ type: 'varchar', length: 10, nullable: true })
//   httpMethod: string;

//   @Column({ type: 'uuid', nullable: true })
//   resourceId: string;

//   @Column({ type: 'jsonb', nullable: true })
//   requestMetadata: Record<string, any>;

//   @Column({ type: 'int', nullable: true })
//   responseStatus: number;

//   @Column({ type: 'int', nullable: true })
//   responseTimeMs: number;

//   @Column({ type: 'inet', nullable: true })
//   ipAddress: string;

//   @Column({ type: 'text', nullable: true })
//   userAgent: string;

//   @Column({ type: 'timestamptz', default: () => 'NOW()' })
//   occurredAt: Date;

//   // Relationships
//   // @ManyToOne(() => UserSession, (session) => session.activities, { onDelete: 'CASCADE' })
//   // @JoinColumn({ name: 'sessionId' })
//   // session: UserSession;
// }

// @Entity('institutions')
// @Index('idx_institutions_name', ['name'])
// @Index('idx_institutions_type_governorate', ['institutionType', 'governorate'])
// @Index('idx_institutions_status', ['status'])
// @Index('idx_institutions_nca', ['ncaRegistered', 'ncaCertificateNumber'])
// @Index('idx_institutions_created', ['createdAt'])
// export class Institution extends BaseEntity {
//   @Column({ type: 'varchar', length: 200 })
//   name: string;

//   @Column({ type: 'varchar', length: 200, nullable: true })
//   nameAr: string;

//   @Column({ type: 'varchar', length: 200, nullable: true })
//   legalName: string;

//   @Column({ type: 'text', nullable: true })
//   description: string;

//   @Column({ type: 'text', nullable: true })
//   descriptionAr: string;

//   // Contact Information (Encrypted)
//   @Column({ type: 'bytea', nullable: true })
//   contactEmailEncrypted: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   contactEmailIv: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   contactEmailAuthTag: Buffer;

//   @Column({ type: 'varchar', length: 255, nullable: true })
//   securityEmail: string;

//   @Column({ type: 'varchar', length: 500, nullable: true })
//   websiteUrl: string;

//   // Yemen Classification
//   @Column({
//     type: 'enum',
//     enum: YemenInstitutionType,
//   })
//   institutionType: YemenInstitutionType;

//   @Column({
//     type: 'enum',
//     enum: YemenGovernorate,
//   })
//   governorate: YemenGovernorate;

//   @Column({
//     type: 'enum',
//     enum: YemenClassificationLevel,
//     default: YemenClassificationLevel.CONFIDENTIAL,
//   })
//   classification: YemenClassificationLevel;

//   // Yemen Compliance
//   @Column({ type: 'boolean', default: false })
//   ncaRegistered: boolean;

//   @Column({ type: 'varchar', length: 100, nullable: true })
//   ncaCertificateNumber: string;

//   @Column({ type: 'boolean', default: false })
//   cbLicensed: boolean;

//   @Column({ type: 'varchar', length: 100, nullable: true })
//   cbLicenseNumber: string;

//   // Bounty Program Settings
//   @Column({ type: 'boolean', default: false })
//   hasBountyProgram: boolean;

//   @Column({ type: 'decimal', precision: 10, scale: 2, default: 50.0 })
//   minBountyAmount: number;

//   @Column({ type: 'decimal', precision: 10, scale: 2, default: 10000.0 })
//   maxBountyAmount: number;

//   @Column({ type: 'varchar', length: 3, default: 'USD' })
//   bountyCurrency: string;

//   // Payment Settings
//   @Column({
//     type: 'enum',
//     enum: YemenPaymentMethod,
//     array: true,
//     default: [YemenPaymentMethod.BANK_TRANSFER_YER],
//   })
//   paymentMethods: YemenPaymentMethod[];

//   @Column({ type: 'text', nullable: true })
//   paymentTerms: string;

//   @Column({ type: 'int', default: 30 })
//   averagePaymentDays: number;

//   // Security Rating
//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'basic',
//     enum: ['basic', 'intermediate', 'advanced', 'expert'],
//   })
//   securityMaturityLevel: string;

//   // Status
//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'pending_approval',
//     enum: ['pending_approval', 'active', 'suspended', 'banned', 'inactive'],
//   })
//   status: string;

//   // Verification
//   @Column({ type: 'uuid', nullable: true })
//   verifiedBy: string;

//   @Column({ type: 'timestamptz', nullable: true })
//   verifiedAt: Date;

//   @Column({ type: 'uuid', nullable: true })
//   createdBy: string;

//   // Relationships
//   // @OneToMany(() => InstitutionMember, (member) => member.institution)
//   // members: InstitutionMember[];

//   // @OneToOne(() => YemenNcaCompliance, (compliance) => compliance.institution)
//   // ncaCompliance: YemenNcaCompliance;

//   // @OneToMany(() => BountyProgram, (program) => program.institution)
//   // bountyPrograms: BountyProgram[];

//   // @OneToMany(() => VulnerabilityReport, (report) => report.institution)
//   // vulnerabilityReports: VulnerabilityReport[];

//   // @ManyToOne(() => User, { nullable: true })
//   // @JoinColumn({ name: 'createdBy' })
//   // creator: User;

//   // @ManyToOne(() => User, { nullable: true })
//   // @JoinColumn({ name: 'verifiedBy' })
//   // verifier: User;
// }

// @Entity('institution_members')
// @Index('idx_institution_members_user', ['userId'])
// @Index('idx_institution_members_institution', ['institutionId'])
// @Index('idx_institution_members_status', ['membershipStatus'])
// @Index('idx_institution_members_type', ['membershipType'])
// export class InstitutionMember extends BaseEntity {
//   @Column()
//   institutionId: string;

//   @Column()
//   userId: string;

//   @Column({
//     type: 'varchar',
//     length: 30,
//     default: 'member',
//     enum: ['owner', 'admin', 'security_team', 'reviewer', 'member', 'viewer'],
//   })
//   membershipType: string;

//   @Column({ type: 'varchar', length: 100, nullable: true })
//   title: string;

//   @Column({ type: 'varchar', length: 100, nullable: true })
//   department: string;

//   // Yemen Security Clearance
//   @Column({ type: 'int', default: 1 })
//   securityClearanceLevel: number;

//   @Column({ type: 'uuid', nullable: true })
//   clearanceGrantedBy: string;

//   @Column({ type: 'timestamptz', nullable: true })
//   clearanceGrantedAt: Date;

//   @Column({ type: 'timestamptz', nullable: true })
//   clearanceExpiresAt: Date;

//   // Permissions
//   @Column({ type: 'boolean', default: false })
//   canManagePrograms: boolean;

//   @Column({ type: 'boolean', default: false })
//   canManageMembers: boolean;

//   @Column({ type: 'boolean', default: true })
//   canViewReports: boolean;

//   @Column({ type: 'boolean', default: false })
//   canTriageReports: boolean;

//   @Column({ type: 'boolean', default: false })
//   canPayBounties: boolean;

//   @Column({ type: 'boolean', default: false })
//   canManageSettings: boolean;

//   // Status
//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'pending',
//     enum: ['pending', 'active', 'suspended', 'removed', 'invited'],
//   })
//   membershipStatus: string;

//   // Invitation System
//   @Column({ type: 'varchar', length: 255, nullable: true })
//   invitationTokenHash: string;

//   @Column({ type: 'timestamptz', nullable: true })
//   invitationSentAt: Date;

//   @Column({ type: 'timestamptz', nullable: true })
//   invitationAcceptedAt: Date;

//   @Column({ type: 'uuid', nullable: true })
//   invitedBy: string;

//   // Dates
//   @Column({ type: 'timestamptz', default: () => 'NOW()' })
//   joinedAt: Date;

//   @Column({ type: 'timestamptz', nullable: true })
//   removedAt: Date;

//   // Relationships
//   // @ManyToOne(() => Institution, (institution) => institution.members, {
//   //   onDelete: 'CASCADE',
//   // })
//   // @JoinColumn({ name: 'institutionId' })
//   // institution: Institution;

//   // @ManyToOne(() => User, (user) => user.institutionMemberships, {
//   //   onDelete: 'CASCADE',
//   // })
//   // @JoinColumn({ name: 'userId' })
//   // user: User;

//   // @ManyToOne(() => User, { nullable: true })
//   // @JoinColumn({ name: 'invitedBy' })
//   // inviter: User;
// }

// @Entity('yemen_nca_compliance')
// export class YemenNcaCompliance extends BaseEntity {
//   @Column({ type: 'uuid', nullable: true })
//   institutionId: string;

//   @Column({ type: 'uuid', nullable: true })
//   userId: string;

//   // NCA Registration
//   @Column({ type: 'varchar', length: 100, unique: true, nullable: true })
//   ncaCertificateNumber: string;

//   @Column({ type: 'varchar', length: 50, nullable: true })
//   ncaLicenseType: string;

//   @Column({ type: 'date', nullable: true })
//   ncaLicenseIssuedDate: Date;

//   @Column({ type: 'date', nullable: true })
//   ncaLicenseExpiryDate: Date;

//   // Compliance Officers
//   @Column({ type: 'varchar', length: 200, nullable: true })
//   ncaComplianceOfficerName: string;

//   @Column({ type: 'varchar', length: 255, nullable: true })
//   ncaComplianceOfficerEmail: string;

//   @Column({ type: 'varchar', length: 20, nullable: true })
//   ncaComplianceOfficerPhone: string;

//   // Yemen Central Bank Compliance
//   @Column({ type: 'varchar', length: 100, nullable: true })
//   yemenCbLicenseNumber: string;

//   @Column({ type: 'date', nullable: true })
//   cbLicenseIssuedDate: Date;

//   @Column({ type: 'date', nullable: true })
//   cbLicenseExpiryDate: Date;

//   @Column({ type: 'varchar', length: 200, nullable: true })
//   cbAmlOfficerName: string;

//   @Column({ type: 'varchar', length: 255, nullable: true })
//   cbAmlOfficerContact: string;

//   // Data Protection Compliance
//   @Column({ type: 'varchar', length: 200, nullable: true })
//   dataProtectionOfficerName: string;

//   @Column({ type: 'varchar', length: 255, nullable: true })
//   dataProtectionOfficerEmail: string;

//   @Column({ type: 'varchar', length: 100, nullable: true })
//   dataProcessingRegistryNumber: string;

//   // Audit Status
//   @Column({ type: 'date', nullable: true })
//   lastComplianceAuditDate: Date;

//   @Column({ type: 'date', nullable: true })
//   nextComplianceAuditDate: Date;

//   @Column({
//     type: 'enum',
//     enum: YemenComplianceStatus,
//     default: YemenComplianceStatus.PENDING,
//   })
//   complianceStatus: YemenComplianceStatus;

//   @Column({ type: 'int', nullable: true })
//   complianceScore: number;

//   // Audit Trail
//   @Column({ type: 'uuid', nullable: true })
//   auditedBy: string;

//   @Column({ type: 'text', nullable: true })
//   auditNotes: string;

//   // Relationships
//   // @OneToOne(() => Institution, (institution) => institution.ncaCompliance, {
//   //   nullable: true,
//   // })
//   // @JoinColumn({ name: 'institutionId' })
//   // institution: Institution;
// }

// @Entity('bounty_programs')
// @Index('idx_bounty_programs_institution', ['institutionId'])
// @Index('idx_bounty_programs_status', ['programStatus'])
// @Index('idx_bounty_programs_slug', ['slug'])
// @Index('idx_bounty_programs_visibility', ['visibility'])
// @Index('idx_bounty_programs_dates', ['startDate', 'endDate'])
// export class BountyProgram extends BaseEntity {
//   @Column()
//   institutionId: string;

//   // Program Information
//   @Column({ type: 'varchar', length: 200 })
//   name: string;

//   @Column({ type: 'varchar', length: 200, nullable: true })
//   nameAr: string;

//   @Column({ type: 'varchar', length: 200, unique: true })
//   slug: string;

//   @Column({ type: 'text', nullable: true })
//   description: string;

//   @Column({ type: 'text', nullable: true })
//   descriptionAr: string;

//   @Column({ type: 'text', nullable: true })
//   shortDescription: string;

//   // Scope Definition
//   @Column({ type: 'text', nullable: true })
//   scopeDocument: string;

//   @Column({ type: 'text', nullable: true })
//   scopeDocumentAr: string;

//   @Column({ type: 'jsonb', nullable: true })
//   inScopeAssets: Record<string, any>;

//   @Column({ type: 'jsonb', nullable: true })
//   outOfScopeAssets: Record<string, any>;

//   @Column({ type: 'int', default: 1 })
//   scopeVersion: number;

//   // Rules and Policies
//   @Column({ type: 'text', nullable: true })
//   rulesOfEngagement: string;

//   @Column({ type: 'text', nullable: true })
//   rulesOfEngagementAr: string;

//   @Column({ type: 'text', nullable: true })
//   testingGuidelines: string;

//   @Column({ type: 'text', nullable: true })
//   testingGuidelinesAr: string;

//   @Column({ type: 'text', nullable: true })
//   prohibitedActions: string;

//   @Column({ type: 'text', nullable: true })
//   legalTerms: string;

//   @Column({ type: 'boolean', default: true })
//   safeHarborPolicy: boolean;

//   // Bounty Structure
//   @Column({ type: 'jsonb', nullable: true })
//   bountyTable: Record<string, any>;

//   @Column({ type: 'jsonb', nullable: true })
//   bonusCriteria: Record<string, any>;

//   @Column({ type: 'int', default: 30 })
//   averagePayoutTime: number;

//   // Status and Visibility
//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'draft',
//     enum: ['draft', 'active', 'paused', 'closed', 'archived'],
//   })
//   programStatus: string;

//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'private',
//     enum: ['public', 'private', 'invite_only', 'vip_only'],
//   })
//   visibility: string;

//   // Dates
//   @Column({ type: 'timestamptz', nullable: true })
//   startDate: Date;

//   @Column({ type: 'timestamptz', nullable: true })
//   endDate: Date;

//   // Yemen Security Settings
//   @Column({ type: 'boolean', default: false })
//   allowAnonymousReports: boolean;

//   @Column({ type: 'boolean', default: true })
//   requirePgpEncryption: boolean;

//   @Column({ type: 'boolean', default: true })
//   requireYemenVerification: boolean;

//   @Column({ type: 'boolean', default: true })
//   require2faForResearchers: boolean;

//   // Statistics (Cached)
//   @Column({ type: 'int', default: 0 })
//   totalReports: number;

//   @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
//   totalBountiesPaid: number;

//   @Column({ type: 'varchar', length: 20, nullable: true })
//   averageSeverity: string;

//   @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
//   acceptanceRate: number;

//   // Compliance
//   @Column({ type: 'boolean', default: false })
//   ncaApproved: boolean;

//   @Column({ type: 'boolean', default: false })
//   cbApproved: boolean;

//   // Metadata
//   @Column({ type: 'uuid', nullable: true })
//   createdBy: string;

//   @Column({ type: 'uuid', nullable: true })
//   lastModifiedBy: string;

//   // Relationships
//   // @ManyToOne(() => Institution, (institution) => institution.bountyPrograms, {
//   //   onDelete: 'CASCADE',
//   // })
//   // @JoinColumn({ name: 'institutionId' })
//   // institution: Institution;

//   // @OneToMany(() => ProgramAccess, (access) => access.program)
//   // accessControls: ProgramAccess[];

//   // @OneToMany(() => VulnerabilityReport, (report) => report.program)
//   // vulnerabilityReports: VulnerabilityReport[];

//   // @ManyToOne(() => User, { nullable: true })
//   // @JoinColumn({ name: 'createdBy' })
//   // creator: User;

//   // @ManyToOne(() => User, { nullable: true })
//   // @JoinColumn({ name: 'lastModifiedBy' })
//   // lastModifier: User;
// }

// @Entity('program_access')
// export class ProgramAccess extends BaseEntity {
//   @Column()
//   programId: string;

//   @Column({ type: 'uuid', nullable: true })
//   userId: string;

//   @Column({ type: 'uuid', nullable: true })
//   groupId: string;

//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'view',
//     enum: ['view', 'submit', 'review', 'manage'],
//   })
//   accessType: string;

//   @Column({ type: 'timestamptz', default: () => 'NOW()' })
//   grantedAt: Date;

//   @Column({ type: 'uuid', nullable: true })
//   grantedBy: string;

//   @Column({ type: 'timestamptz', nullable: true })
//   expiresAt: Date;

//   // // Relationships
//   // @ManyToOne(() => BountyProgram, (program) => program.accessControls, {
//   //   onDelete: 'CASCADE',
//   // })
//   // @JoinColumn({ name: 'programId' })
//   // program: BountyProgram;

//   // @ManyToOne(() => User, { nullable: true, onDelete: 'CASCADE' })
//   // @JoinColumn({ name: 'userId' })
//   // user: User;

//   // @ManyToOne(() => User, { nullable: true })
//   // @JoinColumn({ name: 'grantedBy' })
//   // granter: User;
// }

// @Entity('vulnerability_reports')
// @Index('idx_vulnerability_reports_reporter', ['reporterId'])
// @Index('idx_vulnerability_reports_institution', ['institutionId'])
// @Index('idx_vulnerability_reports_program', ['programId'])
// @Index('idx_vulnerability_reports_status', ['status'])
// @Index('idx_vulnerability_reports_severity', ['customSeverity'])
// @Index('idx_vulnerability_reports_created', ['createdAt'])
// @Index('idx_vulnerability_reports_asset_type', ['assetType'])
// @Index('idx_vulnerability_reports_vuln_type', ['vulnerabilityType'])
// @Index('idx_vulnerability_reports_cvss', ['cvssScore'])
// @Index('idx_vulnerability_reports_assigned', ['assignedTo'])
// @Index('idx_vulnerability_reports_duplicate', ['duplicateOf'])
// @Index('idx_vulnerability_reports_report_id', ['reportId'], { unique: true })
// export class VulnerabilityReport extends BaseEntity {
//   @Column({ type: 'varchar', length: 50, unique: true })
//   reportId: string;

//   @Column({ type: 'varchar', length: 50, unique: true, nullable: true })
//   internalId: string;

//   // Reporter Information
//   @Column()
//   reporterId: string;

//   @Column({ type: 'boolean', default: false })
//   isAnonymous: boolean;

//   @Column({ type: 'boolean', default: true })
//   allowContact: boolean;

//   @Column({
//     type: 'varchar',
//     length: 50,
//     default: 'web',
//     enum: ['web', 'api', 'email', 'import', 'mobile'],
//   })
//   reportSource: string;

//   // Target Information
//   @Column()
//   institutionId: string;

//   @Column({ type: 'uuid', nullable: true })
//   programId: string;

//   // Asset Details
//   @Column({
//     type: 'varchar',
//     length: 50,
//     enum: [
//       'web',
//       'mobile',
//       'api',
//       'network',
//       'hardware',
//       'social',
//       'cloud',
//       'iot',
//       'physical',
//       'other',
//     ],
//   })
//   assetType: string;

//   @Column({ type: 'varchar', length: 500, nullable: true })
//   assetName: string;

//   @Column({ type: 'varchar', length: 1000, nullable: true })
//   assetUrl: string;

//   @Column({ type: 'inet', nullable: true })
//   assetIp: string;

//   @Column({ type: 'varchar', length: 253, nullable: true })
//   assetDomain: string;

//   @Column('text', { array: true, nullable: true })
//   assetTechnology: string[];

//   // Vulnerability Details
//   @Column({ type: 'varchar', length: 100 })
//   vulnerabilityType: string;

//   @Column({ type: 'varchar', length: 500 })
//   title: string;

//   @Column({ type: 'varchar', length: 500, nullable: true })
//   titleAr: string;

//   @Column({ type: 'int', nullable: true })
//   cweId: number;

//   @Column({ type: 'varchar', length: 100, nullable: true })
//   cvssVector: string;

//   @Column({ type: 'decimal', precision: 3, scale: 1, nullable: true })
//   cvssScore: number;

//   @Column({
//     type: 'varchar',
//     length: 20,
//     nullable: true,
//     enum: ['critical', 'high', 'medium', 'low', 'none'],
//   })
//   cvssSeverity: string;

//   // Yemen Classification
//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'medium',
//     enum: ['critical', 'high', 'medium', 'low', 'informational'],
//   })
//   customSeverity: string;

//   @Column({
//     type: 'enum',
//     enum: YemenClassificationLevel,
//     default: YemenClassificationLevel.CONFIDENTIAL,
//   })
//   classification: YemenClassificationLevel;

//   @Column({ type: 'text', nullable: true })
//   severityOverrideReason: string;

//   // Impact Analysis
//   @Column({ type: 'text', nullable: true })
//   impactDescription: string;

//   @Column({ type: 'text', nullable: true })
//   impactDescriptionAr: string;

//   @Column({ type: 'text', nullable: true })
//   attackScenario: string;

//   @Column({ type: 'text', nullable: true })
//   businessImpact: string;

//   @Column({ type: 'text', nullable: true })
//   technicalImpact: string;

//   @Column({ type: 'varchar', length: 50, nullable: true })
//   affectedUsersCount: string;

//   // Proof of Concept
//   @Column({ type: 'text' })
//   stepsToReproduce: string;

//   @Column({ type: 'text', nullable: true })
//   stepsToReproduceAr: string;

//   @Column({ type: 'text', nullable: true })
//   pocDescription: string;

//   @Column({ type: 'text', nullable: true })
//   suggestedFix: string;

//   @Column({ type: 'text', nullable: true })
//   suggestedFixAr: string;

//   // Status Workflow
//   @Column({
//     type: 'varchar',
//     length: 30,
//     default: 'new',
//     enum: [
//       'new',
//       'triaged',
//       'accepted',
//       'in_progress',
//       'resolved',
//       'closed',
//       'duplicate',
//       'not_applicable',
//       'informative',
//       'out_of_scope',
//       'disputed',
//       'retracted',
//     ],
//   })
//   status: string;

//   // Assignment & Triage
//   @Column({ type: 'uuid', nullable: true })
//   assignedTo: string;

//   @Column({ type: 'uuid', nullable: true })
//   triagedBy: string;

//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'medium',
//     enum: ['critical', 'high', 'medium', 'low'],
//   })
//   triagePriority: string;

//   // Dates
//   @Column({ type: 'timestamptz', nullable: true })
//   triagedAt: Date;

//   @Column({ type: 'timestamptz', nullable: true })
//   resolvedAt: Date;

//   @Column({ type: 'timestamptz', nullable: true })
//   closedAt: Date;

//   // Disclosure Management
//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'private',
//     enum: [
//       'private',
//       'disclosed',
//       'planned_disclosure',
//       'never_disclose',
//       'coordinated',
//     ],
//   })
//   disclosureStatus: string;

//   @Column({ type: 'timestamptz', nullable: true })
//   plannedDisclosureDate: Date;

//   @Column({ type: 'text', nullable: true })
//   disclosureNotes: string;

//   // Statistics
//   @Column({ type: 'int', default: 0 })
//   viewCount: number;

//   @Column({ type: 'int', default: 0 })
//   commentCount: number;

//   @Column({ type: 'int', default: 0 })
//   attachmentCount: number;

//   // Yemen Compliance Flags
//   @Column({ type: 'boolean', default: false })
//   requiresNcaNotification: boolean;

//   @Column({ type: 'timestamptz', nullable: true })
//   ncaNotifiedAt: Date;

//   @Column({ type: 'varchar', length: 100, nullable: true })
//   ncaNotificationReference: string;

//   // Validation
//   @Column({ type: 'int', default: 0 })
//   validationScore: number;

//   @Column({ type: 'boolean', default: false })
//   isValidated: boolean;

//   @Column({ type: 'uuid', nullable: true })
//   validatedBy: string;

//   // Duplicate Management
//   @Column({ type: 'uuid', nullable: true })
//   duplicateOf: string;

//   @Column({ type: 'int', default: 0 })
//   duplicateCount: number;

//   // Audit Trail
//   @Column({ type: 'inet', nullable: true })
//   createdByIp: string;

//   @Column({ type: 'text', nullable: true })
//   createdByUserAgent: string;

//   // // Relationships
//   // @ManyToOne(() => User, (user) => user.submittedReports, {
//   //   onDelete: 'RESTRICT',
//   // })
//   // @JoinColumn({ name: 'reporterId' })
//   // reporter: User;

//   // @ManyToOne(() => Institution, (institution) => institution.vulnerabilityReports, {
//   //   onDelete: 'RESTRICT',
//   // })
//   // @JoinColumn({ name: 'institutionId' })
//   // institution: Institution;

//   // @ManyToOne(() => BountyProgram, (program) => program.vulnerabilityReports, {
//   //   nullable: true,
//   //   onDelete: 'SET NULL',
//   // })
//   // @JoinColumn({ name: 'programId' })
//   // program: BountyProgram;

//   // @ManyToOne(() => User, (user) => user.assignedReports, {
//   //   nullable: true,
//   //   onDelete: 'SET NULL',
//   // })
//   // @JoinColumn({ name: 'assignedTo' })
//   // assignee: User;

//   // @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
//   // @JoinColumn({ name: 'triagedBy' })
//   // triager: User;

//   // @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
//   // @JoinColumn({ name: 'validatedBy' })
//   // validator: User;

//   // @ManyToOne(() => VulnerabilityReport, { nullable: true, onDelete: 'SET NULL' })
//   // @JoinColumn({ name: 'duplicateOf' })
//   // duplicateReport: VulnerabilityReport;

//   // @OneToOne(() => Bounty, (bounty) => bounty.report)
//   // bounty: Bounty;

//   // @OneToMany(() => ReportComment, (comment) => comment.report)
//   // comments: ReportComment[];

//   // @OneToMany(() => ReportAttachment, (attachment) => attachment.report)
//   // attachments: ReportAttachment[];

//   // @BeforeInsert()
//   // generateReportId() {
//   //   if (!this.reportId) {
//   //     const year = new Date().getFullYear();
//   //     // This should be replaced with actual sequence logic
//   //     const sequence = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
//   //     this.reportId = `YBB-${year}-${sequence}`;
//   //   }
//   // }
// }

// @Entity('report_comments')
// @Index('idx_report_comments_report', ['reportId'])
// @Index('idx_report_comments_user', ['userId'])
// @Index('idx_report_comments_created', ['createdAt'])
// @Index('idx_report_comments_parent', ['parentCommentId'])
// export class ReportComment extends BaseEntity {
//   @Column()
//   reportId: string;

//   @Column()
//   userId: string;

//   @Column({ type: 'uuid', nullable: true })
//   parentCommentId: string;

//   // Content
//   @Column({ type: 'text' })
//   content: string;

//   @Column({ type: 'text', nullable: true })
//   contentAr: string;

//   @Column({ type: 'text', nullable: true })
//   contentHtml: string;

//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'public',
//     enum: ['public', 'internal', 'admin_only', 'system'],
//   })
//   commentType: string;

//   // Moderation
//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'approved',
//     enum: ['pending', 'approved', 'rejected', 'edited'],
//   })
//   moderationStatus: string;

//   @Column({ type: 'uuid', nullable: true })
//   moderatedBy: string;

//   @Column({ type: 'timestamptz', nullable: true })
//   moderatedAt: Date;

//   @Column({ type: 'text', nullable: true })
//   moderationReason: string;

//   // Edit History
//   @Column({ type: 'boolean', default: false })
//   edited: boolean;

//   @Column({ type: 'jsonb', nullable: true })
//   editHistory: Record<string, any>[];

//   @Column({ type: 'varchar', length: 200, nullable: true })
//   editReason: string;

//   @Column({ type: 'timestamptz', nullable: true })
//   lastEditedAt: Date;

//   // Mentions
//   @Column('uuid', { array: true, nullable: true })
//   mentionedUsers: string[];

//   @Column('uuid', { array: true, nullable: true })
//   mentionedTeams: string[];

//   // Relationships
//   // @ManyToOne(() => VulnerabilityReport, (report) => report.comments, {
//   //   onDelete: 'CASCADE',
//   // })
//   // @JoinColumn({ name: 'reportId' })
//   // report: VulnerabilityReport;

//   // @ManyToOne(() => User, (user) => user.submittedReports, {
//   //   onDelete: 'RESTRICT',
//   // })
//   // @JoinColumn({ name: 'userId' })
//   // user: User;

//   // @ManyToOne(() => ReportComment, (comment) => comment.replies, {
//   //   nullable: true,
//   //   onDelete: 'CASCADE',
//   // })
//   // @JoinColumn({ name: 'parentCommentId' })
//   // parentComment: ReportComment;

//   // @OneToMany(() => ReportComment, (comment) => comment.parentComment)
//   // replies: ReportComment[];

//   // @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
//   // @JoinColumn({ name: 'moderatedBy' })
//   // moderator: User;
// }

// @Entity('report_attachments')
// @Index('idx_report_attachments_report', ['reportId'])
// @Index('idx_report_attachments_hash', ['hashSha256'])
// @Index('idx_report_attachments_malware', ['malwareScanResult'])
// export class ReportAttachment extends BaseEntity {
//   @Column()
//   reportId: string;

//   // File Information
//   @Column({ type: 'varchar', length: 500 })
//   fileName: string;

//   @Column({ type: 'varchar', length: 500 })
//   originalName: string;

//   @Column({ type: 'bigint' })
//   fileSize: number;

//   @Column({ type: 'varchar', length: 100, nullable: true })
//   mimeType: string;

//   @Column({ type: 'varchar', length: 50, nullable: true })
//   fileExtension: string;

//   // Storage
//   @Column({ type: 'varchar', length: 50, default: 's3' })
//   storageProvider: string;

//   @Column({ type: 'varchar', length: 255, nullable: true })
//   storageBucket: string;

//   @Column({ type: 'varchar', length: 500 })
//   storageKey: string;

//   @Column({ type: 'varchar', length: 50, nullable: true })
//   storageRegion: string;

//   @Column({ type: 'text', nullable: true })
//   storageUrl: string;

//   @Column({ type: 'timestamptz', nullable: true })
//   storageUrlExpiresAt: Date;

//   // Security Scanning
//   @Column({ type: 'varchar', length: 64 })
//   hashSha256: string;

//   @Column({ type: 'varchar', length: 32, nullable: true })
//   hashMd5: string;

//   @Column({ type: 'boolean', default: false })
//   isMalwareScanned: boolean;

//   @Column({ type: 'varchar', length: 50, nullable: true })
//   malwareScanResult: string;

//   @Column({ type: 'timestamptz', nullable: true })
//   malwareScanDate: Date;

//   @Column({ type: 'jsonb', nullable: true })
//   virusTotalReport: Record<string, any>;

//   // Content Analysis
//   @Column({ type: 'boolean', default: false })
//   containsPii: boolean;

//   @Column('varchar', { array: true, nullable: true })
//   piiTypes: string[];

//   @Column({ type: 'boolean', default: false })
//   containsSecrets: boolean;

//   @Column('varchar', { array: true, nullable: true })
//   secretTypes: string[];

//   // Access Control
//   @Column({
//     type: 'enum',
//     enum: YemenClassificationLevel,
//     default: YemenClassificationLevel.CONFIDENTIAL,
//   })
//   accessLevel: YemenClassificationLevel;

//   @Column({ type: 'varchar', length: 100, nullable: true })
//   encryptionKeyId: string;

//   // Metadata
//   @Column({ type: 'uuid', nullable: true })
//   uploadedBy: string;

//   @Column({ type: 'text', nullable: true })
//   description: string;

//   @Column({ type: 'boolean', default: false })
//   isDeleted: boolean;

//   //   // Relationships
//   //   @ManyToOne(() => VulnerabilityReport, (report) => report.attachments, {
//   //     onDelete: 'CASCADE',
//   //   })
//   //   @JoinColumn({ name: 'reportId' })
//   //   report: VulnerabilityReport;

//   //   @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
//   //   @JoinColumn({ name: 'uploadedBy' })
//   //   uploader: User;
// }

// @Entity('bounties')
// @Index('idx_bounties_report', ['reportId'], { unique: true })
// @Index('idx_bounties_status', ['bountyStatus'])
// @Index('idx_bounties_created', ['createdAt'])
// @Index('idx_bounties_amount', ['totalAmount'])
// @Index('idx_bounties_approved', ['approvedBy'])
// export class Bounty extends BaseEntity {
//   @Column({ unique: true })
//   reportId: string;

//   // Bounty Amounts
//   @Column({ type: 'decimal', precision: 15, scale: 2 })
//   baseAmount: number;

//   @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
//   bonusAmount: number;

//   // Computed Column (Note: TypeORM doesn't support generated columns directly)
//   @Column({
//     type: 'decimal',
//     precision: 15,
//     scale: 2,
//     // This would be computed in business logic or database trigger
//   })
//   totalAmount: number;

//   @Column({ type: 'varchar', length: 3, default: 'USD' })
//   currency: string;

//   // Status Workflow
//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'pending',
//     enum: [
//       'pending',
//       'approved',
//       'rejected',
//       'paid',
//       'cancelled',
//       'disputed',
//       'on_hold',
//     ],
//   })
//   bountyStatus: string;

//   // Approval Chain
//   @Column({ type: 'uuid', nullable: true })
//   approvedBy: string;

//   @Column({ type: 'timestamptz', nullable: true })
//   approvedAt: Date;

//   @Column({ type: 'text', nullable: true })
//   approvalNotes: string;

//   // Rejection Details
//   @Column({ type: 'uuid', nullable: true })
//   rejectedBy: string;

//   @Column({ type: 'timestamptz', nullable: true })
//   rejectedAt: Date;

//   @Column({ type: 'text', nullable: true })
//   rejectionReason: string;

//   // Yemen Compliance
//   @Column({ type: 'boolean', default: true })
//   requiresCbApproval: boolean;

//   @Column({ type: 'varchar', length: 100, nullable: true })
//   cbApprovalReference: string;

//   @Column({ type: 'timestamptz', nullable: true })
//   cbApprovedAt: Date;

//   // Payment Information
//   @Column({
//     type: 'enum',
//     enum: YemenPaymentMethod,
//     nullable: true,
//   })
//   paymentMethod: YemenPaymentMethod;

//   @Column({ type: 'varchar', length: 200, nullable: true })
//   paymentReference: string;

//   // Payment Execution
//   @Column({ type: 'uuid', nullable: true })
//   paidBy: string;

//   @Column({ type: 'timestamptz', nullable: true })
//   paidAt: Date;

//   @Column({ type: 'text', nullable: true })
//   paymentProofUrl: string;

//   @Column({ type: 'varchar', length: 200, nullable: true })
//   transactionId: string;

//   // // Relationships
//   // @OneToOne(() => VulnerabilityReport, (report) => report.bounty, {
//   //   onDelete: 'CASCADE',
//   // })
//   // @JoinColumn({ name: 'reportId' })
//   // report: VulnerabilityReport;

//   // @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
//   // @JoinColumn({ name: 'approvedBy' })
//   // approver: User;

//   // @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
//   // @JoinColumn({ name: 'rejectedBy' })
//   // rejector: User;

//   // @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
//   // @JoinColumn({ name: 'paidBy' })
//   // payer: User;

//   // @OneToOne(() => BountyPaymentDetails, (details) => details.bounty)
//   // paymentDetails: BountyPaymentDetails;

//   // @OneToOne(() => YemenCbPaymentApproval, (approval) => approval.bounty)
//   // cbApproval: YemenCbPaymentApproval;

//   // @OneToMany(() => Payment, (payment) => payment.bounty)
//   // payments: Payment[];
// }

// @Entity('bounty_payment_details')
// @Index('idx_bounty_payment_details_bounty', ['bountyId'], { unique: true })
// @Index('idx_bounty_payment_details_hacker', ['hackerId'])
// export class BountyPaymentDetails extends BaseEntity {
//   @Column({ unique: true })
//   bountyId: string;

//   @Column()
//   hackerId: string;

//   // Bank Transfer Details (Encrypted)
//   @Column({ type: 'bytea', nullable: true })
//   bankAccountNumberEncrypted: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   bankAccountNumberIv: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   bankAccountNumberAuthTag: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   bankNameEncrypted: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   bankNameIv: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   bankNameAuthTag: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   bankBranchEncrypted: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   bankBranchIv: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   bankBranchAuthTag: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   swiftCodeEncrypted: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   swiftCodeIv: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   swiftCodeAuthTag: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   ibanEncrypted: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   ibanIv: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   ibanAuthTag: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   beneficiaryNameEncrypted: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   beneficiaryNameIv: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   beneficiaryNameAuthTag: Buffer;

//   // Crypto Details
//   @Column({ type: 'bytea', nullable: true })
//   cryptoWalletAddressEncrypted: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   cryptoWalletAddressIv: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   cryptoWalletAddressAuthTag: Buffer;

//   @Column({ type: 'varchar', length: 50, nullable: true })
//   cryptoNetwork: string;

//   @Column({ type: 'varchar', length: 10, nullable: true })
//   cryptoCurrency: string;

//   // Payment Processor Details
//   @Column({ type: 'bytea', nullable: true })
//   paypalEmailEncrypted: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   paypalEmailIv: Buffer;

//   @Column({ type: 'bytea', nullable: true })
//   paypalEmailAuthTag: Buffer;

//   // Yemen-Specific
//   @Column({ type: 'varchar', length: 10, nullable: true })
//   yemenBankCode: string;

//   @Column({ type: 'varchar', length: 10, nullable: true })
//   yemenBranchCode: string;

//   // Encryption Key Reference
//   @Column()
//   encryptionKeyId: string;

//   // // Relationships
//   // @OneToOne(() => Bounty, (bounty) => bounty.paymentDetails, {
//   //   onDelete: 'CASCADE',
//   // })
//   // @JoinColumn({ name: 'bountyId' })
//   // bounty: Bounty;

//   // @ManyToOne(() => User, (user) => user.submittedReports, {
//   //   onDelete: 'CASCADE',
//   // })
//   // @JoinColumn({ name: 'hackerId' })
//   // hacker: User;

//   // @ManyToOne(() => EncryptionKey, { onDelete: 'RESTRICT' })
//   // @JoinColumn({ name: 'encryptionKeyId' })
//   // encryptionKey: EncryptionKey;
// }

// @Entity('yemen_cb_payment_approvals')
// @Index('idx_cb_approvals_bounty', ['bountyId'], { unique: true })
// @Index('idx_cb_approvals_reference', ['cbReferenceNumber'])
// @Index('idx_cb_approvals_status', ['approvalStatus'])
// export class YemenCbPaymentApproval extends BaseEntity {
//   @Column({ unique: true })
//   bountyId: string;

//   @Column({ type: 'uuid', nullable: true })
//   paymentId: string;

//   // CB Approval Details
//   @Column({ type: 'varchar', length: 100, unique: true, nullable: true })
//   cbReferenceNumber: string;

//   @Column({ type: 'date', nullable: true })
//   cbApprovalDate: Date;

//   @Column({ type: 'varchar', length: 200, nullable: true })
//   cbOfficerName: string;

//   @Column({ type: 'varchar', length: 50, nullable: true })
//   cbOfficerId: string;

//   // Transaction Classification
//   @Column({ type: 'varchar', length: 50, nullable: true })
//   transactionType: string;

//   @Column({ type: 'varchar', length: 10, nullable: true })
//   transactionPurposeCode: string;

//   @Column({ type: 'varchar', length: 100, nullable: true })
//   foreignCurrencyApprovalNumber: string;

//   // Compliance Checks
//   @Column({ type: 'varchar', length: 20, nullable: true })
//   amlCheckStatus: string;

//   @Column({ type: 'varchar', length: 20, nullable: true })
//   sanctionCheckStatus: string;

//   @Column({ type: 'varchar', length: 20, nullable: true })
//   pepCheckStatus: string;

//   @Column({ type: 'varchar', length: 20, nullable: true })
//   riskRating: string;

//   // Tax Compliance
//   @Column({ type: 'boolean', default: false })
//   taxDeducted: boolean;

//   @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
//   taxAmount: number;

//   @Column({ type: 'varchar', length: 100, nullable: true })
//   taxCertificateNumber: string;

//   @Column({ type: 'date', nullable: true })
//   taxPaymentDate: Date;

//   // Documentation
//   @Column({ type: 'jsonb', nullable: true })
//   supportingDocuments: Record<string, any>;

//   @Column({ type: 'text', nullable: true })
//   approvalDocumentUrl: string;

//   // Status
//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'pending',
//     enum: ['pending', 'approved', 'rejected', 'on_hold'],
//   })
//   approvalStatus: string;

//   // Metadata
//   @Column({ type: 'uuid', nullable: true })
//   approvedBy: string;

//   // // Relationships
//   // @OneToOne(() => Bounty, (bounty) => bounty.cbApproval, {
//   //   onDelete: 'CASCADE',
//   // })
//   // @JoinColumn({ name: 'bountyId' })
//   // bounty: Bounty;

//   // @ManyToOne(() => Payment, { nullable: true, onDelete: 'SET NULL' })
//   // @JoinColumn({ name: 'paymentId' })
//   // payment: Payment;

//   // @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
//   // @JoinColumn({ name: 'approvedBy' })
//   // approver: User;
// }

// @Entity('bounty_payments')
// @Index('idx_bounty_payments_bounty', ['bountyId'], { unique: true })
// @Index('idx_bounty_payments_hacker', ['hackerId'])
// @Index('idx_bounty_payments_status', ['paymentStatus'])
// @Index('idx_bounty_payments_created', ['createdAt'])
// export class Payment extends BaseEntity {
//   @Column({ unique: true })
//   bountyId: string;

//   @Column()
//   hackerId: string;

//   // Payment Amounts
//   @Column({ type: 'decimal', precision: 15, scale: 2 })
//   requestedAmount: number;

//   @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
//   approvedAmount: number;

//   @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
//   paidAmount: number;

//   @Column({ type: 'varchar', length: 3, default: 'USD' })
//   currency: string;

//   // Conversion
//   @Column({ type: 'decimal', precision: 10, scale: 6, nullable: true })
//   exchangeRate: number;

//   @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
//   convertedAmount: number;

//   @Column({ type: 'varchar', length: 3, nullable: true })
//   convertedCurrency: string;

//   // Payment Method
//   @Column({
//     type: 'enum',
//     enum: YemenPaymentMethod,
//   })
//   paymentMethod: YemenPaymentMethod;

//   @Column({ type: 'varchar', length: 100, nullable: true })
//   paymentProvider: string;

//   // Transaction Tracking
//   @Column({ type: 'varchar', length: 200, nullable: true })
//   providerTransactionId: string;

//   @Column({ type: 'varchar', length: 200, nullable: true })
//   providerReference: string;

//   @Column({ type: 'varchar', length: 50, nullable: true })
//   transactionStatus: string;

//   @Column({ type: 'jsonb', nullable: true })
//   transactionDetails: Record<string, any>;

//   // Fees
//   @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
//   processingFee: number;

//   @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
//   networkFee: number;

//   @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
//   taxAmount: number;

//   // Yemen Compliance
//   @Column({ type: 'boolean', default: false })
//   isCompliant: boolean;

//   @Column({ type: 'varchar', length: 100, nullable: true })
//   complianceCheckId: string;

//   @Column({ type: 'boolean', nullable: true })
//   amlCheckPassed: boolean;

//   @Column({ type: 'boolean', nullable: true })
//   sanctionCheckPassed: boolean;

//   @Column({ type: 'boolean', nullable: true })
//   pepCheckPassed: boolean;

//   // Status Workflow
//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'draft',
//     enum: [
//       'draft',
//       'pending_approval',
//       'approved',
//       'processing',
//       'completed',
//       'failed',
//       'cancelled',
//       'reversed',
//       'refunded',
//     ],
//   })
//   paymentStatus: string;

//   // Dates
//   @Column({ type: 'timestamptz', default: () => 'NOW()' })
//   requestedAt: Date;

//   @Column({ type: 'timestamptz', nullable: true })
//   approvedAt: Date;

//   @Column({ type: 'timestamptz', nullable: true })
//   processedAt: Date;

//   @Column({ type: 'timestamptz', nullable: true })
//   completedAt: Date;

//   @Column({ type: 'timestamptz', nullable: true })
//   failedAt: Date;

//   // Notes
//   @Column({ type: 'text', nullable: true })
//   internalNotes: string;

//   @Column({ type: 'text', nullable: true })
//   hackerNotes: string;

//   // Audit Trail
//   @Column({ type: 'uuid', nullable: true })
//   createdBy: string;

//   @Column({ type: 'uuid', nullable: true })
//   approvedBy: string;

//   @Column({ type: 'uuid', nullable: true })
//   processedBy: string;

//   // // Relationships
//   // @OneToOne(() => Bounty, (bounty) => bounty.payments, {
//   //   onDelete: 'CASCADE',
//   // })
//   // @JoinColumn({ name: 'bountyId' })
//   // bounty: Bounty;

//   // @ManyToOne(() => User, (user) => user.payments, {
//   //   onDelete: 'RESTRICT',
//   // })
//   // @JoinColumn({ name: 'hackerId' })
//   // hacker: User;

//   // @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
//   // @JoinColumn({ name: 'createdBy' })
//   // creator: User;

//   // @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
//   // @JoinColumn({ name: 'approvedBy' })
//   // approver: User;

//   // @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
//   // @JoinColumn({ name: 'processedBy' })
//   // processor: User;
// }

// @Entity('audit_logs')
// @Index('idx_audit_logs_user', ['userId'])
// @Index('idx_audit_logs_entity', ['entityType', 'entityId'])
// @Index('idx_audit_logs_action', ['action'])
// @Index('idx_audit_logs_created', ['createdAt'])
// @Index('idx_audit_logs_security_level', ['securityLevel'])
// export class AuditLog extends BaseEntity {
//   // Log Chain
//   @Column({ type: 'varchar', length: 64, nullable: true })
//   previousLogHash: string;

//   @Column({ type: 'varchar', length: 64 })
//   logHash: string;

//   @Column({ type: 'bigint', generated: 'increment' })
//   blockNumber: number;

//   // Action Context
//   @Column({ type: 'varchar', length: 100 })
//   action: string;

//   @Column({
//     type: 'varchar',
//     length: 50,
//     enum: ['create', 'read', 'update', 'delete', 'system'],
//   })
//   actionType: string;

//   @Column({ type: 'varchar', length: 100 })
//   entityType: string;

//   @Column()
//   entityId: string;

//   // Resource Details
//   @Column({ type: 'varchar', length: 500, nullable: true })
//   resourcePath: string;

//   @Column({ type: 'varchar', length: 10, nullable: true })
//   httpMethod: string;

//   @Column({ type: 'text', nullable: true })
//   queryParams: string;

//   // User Context
//   @Column({ type: 'uuid', nullable: true })
//   userId: string;

//   @Column({ type: 'inet', nullable: true })
//   userIp: string;

//   @Column({ type: 'text', nullable: true })
//   userAgent: string;

//   @Column({ type: 'uuid', nullable: true })
//   sessionId: string;

//   // Changes
//   @Column({ type: 'jsonb', nullable: true })
//   oldValues: Record<string, any>;

//   @Column({ type: 'jsonb', nullable: true })
//   newValues: Record<string, any>;

//   @Column({ type: 'jsonb', nullable: true })
//   diff: Record<string, any>;

//   @Column('text', { array: true, nullable: true })
//   changedFields: string[];

//   // Request/Response
//   @Column({ type: 'varchar', length: 100, nullable: true })
//   requestId: string;

//   @Column({ type: 'text', nullable: true })
//   requestBody: string;

//   @Column({ type: 'int', nullable: true })
//   responseStatus: number;

//   @Column({ type: 'int', nullable: true })
//   responseTimeMs: number;

//   // Error Information
//   @Column({ type: 'text', nullable: true })
//   errorMessage: string;

//   @Column({ type: 'text', nullable: true })
//   stackTrace: string;

//   // Security Context
//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'low',
//     enum: ['low', 'medium', 'high', 'critical'],
//   })
//   securityLevel: string;

//   @Column({ type: 'boolean', default: false })
//   isSensitive: boolean;

//   // Yemen Compliance
//   @Column({ type: 'varchar', length: 100, nullable: true })
//   complianceId: string;

//   // Metadata
//   @Column({
//     type: 'int',
//     default: () => 'EXTRACT(MICROSECOND FROM NOW()) * 1000',
//   })
//   createdAtNanos: number;

//   @Column({ type: 'date', default: () => 'CURRENT_DATE' })
//   loggedDate: Date;

//   // @BeforeInsert()
//   // async computeHash() {
//   //   // Get previous hash
//   //   const previousLog = await AuditLog.findOne({
//   //     where: {},
//   //     order: { blockNumber: 'DESC' },
//   //   });

//   //   this.previousLogHash = previousLog?.logHash || null;

//   //   // Compute current hash
//   //   const data = [
//   //     this.previousLogHash || '',
//   //     this.action,
//   //     this.entityType,
//   //     this.entityId,
//   //     this.userId || '',
//   //     this.createdAt.toISOString(),
//   //     this.createdAtNanos.toString(),
//   //   ].join('|');

//   //   this.logHash = createHash('sha256').update(data).digest('hex');
//   // }
// }

// @Entity('security_events')
// @Index('idx_security_events_type', ['eventType'])
// @Index('idx_security_events_severity', ['severity'])
// @Index('idx_security_events_created', ['createdAt'])
// @Index('idx_security_events_source', ['sourceIp'])
// @Index('idx_security_events_status', ['status'])
// @Index('idx_security_events_yemen', ['isYemenRelated', 'yemenGovernorate'])
// export class SecurityEvent extends BaseEntity {
//   // Event Classification
//   @Column({ type: 'varchar', length: 100 })
//   eventType: string;

//   @Column({
//     type: 'enum',
//     enum: SecurityEvent,
//   })
//   eventCategory: SecurityEvent;

//   @Column({ type: 'varchar', length: 100, nullable: true })
//   eventSubtype: string;

//   // Severity
//   @Column({
//     type: 'enum',
//     enum: SecurityEvent,
//     default: SecurityEventSeverity.MEDIUM,
//   })
//   severity: SecurityEventSeverity;

//   @Column({ type: 'decimal', precision: 3, scale: 2, default: 1.0 })
//   confidenceScore: number;

//   // Source Information
//   @Column({ type: 'inet', nullable: true })
//   sourceIp: string;

//   @Column({ type: 'varchar', length: 2, nullable: true })
//   sourceCountry: string;

//   @Column({ type: 'varchar', length: 20, nullable: true })
//   sourceAsn: string;

//   @Column({ type: 'text', nullable: true })
//   sourceUserAgent: string;

//   @Column({ type: 'uuid', nullable: true })
//   userId: string;

//   @Column({ type: 'uuid', nullable: true })
//   sessionId: string;

//   // Target Information
//   @Column({ type: 'varchar', length: 500, nullable: true })
//   affectedResource: string;

//   @Column({ type: 'varchar', length: 500, nullable: true })
//   affectedEndpoint: string;

//   @Column({ type: 'varchar', length: 100, nullable: true })
//   affectedEntityType: string;

//   @Column({ type: 'uuid', nullable: true })
//   affectedEntityId: string;

//   // Event Data
//   @Column({ type: 'text', nullable: true })
//   description: string;

//   @Column({ type: 'jsonb', nullable: true })
//   rawEvent: Record<string, any>;

//   @Column({ type: 'jsonb', nullable: true })
//   normalizedEvent: Record<string, any>;

//   @Column({ type: 'jsonb', nullable: true })
//   indicatorsOfCompromise: Record<string, any>;

//   // Threat Intelligence
//   @Column({ type: 'varchar', length: 100, nullable: true })
//   threatActor: string;

//   @Column({ type: 'varchar', length: 100, nullable: true })
//   attackVector: string;

//   @Column('varchar', { array: true, nullable: true })
//   mitreAttackId: string[];

//   @Column('varchar', { array: true, nullable: true })
//   cveIds: string[];

//   // Response
//   @Column({ type: 'varchar', length: 100, nullable: true })
//   actionTaken: string;

//   @Column({ type: 'boolean', default: false })
//   automatedResponse: boolean;

//   @Column({ type: 'jsonb', nullable: true })
//   responseDetails: Record<string, any>;

//   // Status
//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'open',
//     enum: ['open', 'investigating', 'contained', 'resolved', 'false_positive'],
//   })
//   status: string;

//   @Column({ type: 'timestamptz', nullable: true })
//   resolvedAt: Date;

//   @Column({ type: 'uuid', nullable: true })
//   resolvedBy: string;

//   @Column({ type: 'text', nullable: true })
//   resolutionNotes: string;

//   // Alerting
//   @Column({ type: 'boolean', default: false })
//   alertSent: boolean;

//   @Column({ type: 'timestamptz', nullable: true })
//   alertSentAt: Date;

//   @Column('varchar', { array: true, nullable: true })
//   alertChannels: string[];

//   @Column('text', { array: true, nullable: true })
//   alertRecipients: string[];

//   // Yemen Context
//   @Column({ type: 'boolean', default: false })
//   isYemenRelated: boolean;

//   @Column({
//     type: 'enum',
//     enum: YemenGovernorate,
//     nullable: true,
//   })
//   yemenGovernorate: YemenGovernorate;

//   // Relationships
//   // @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
//   // @JoinColumn({ name: 'userId' })
//   // user: User;

//   // @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
//   // @JoinColumn({ name: 'resolvedBy' })
//   // resolver: User;
// }

// @Entity('anomaly_rules')
// @Index('idx_anomaly_rules_active', ['isActive'])
// @Index('idx_anomaly_rules_type', ['ruleType'])
// @Index('idx_anomaly_rules_triggered', ['lastTriggeredAt'])
// export class AnomalyRule extends BaseEntity {
//   // Rule Definition
//   @Column({ type: 'varchar', length: 200 })
//   ruleName: string;

//   @Column({ type: 'text', nullable: true })
//   ruleDescription: string;

//   @Column({
//     type: 'varchar',
//     length: 50,
//     enum: ['threshold', 'pattern', 'machine_learning', 'composite'],
//   })
//   ruleType: string;

//   // Conditions
//   @Column({ type: 'jsonb' })
//   conditions: Record<string, any>;

//   @Column({ type: 'interval', nullable: true })
//   timeWindow: string;

//   // Actions
//   @Column({ type: 'jsonb' })
//   actions: Record<string, any>;

//   @Column({
//     type: 'enum',
//     enum: RiskLevel,
//     default: RiskLevel.MEDIUM,
//   })
//   severity: RiskLevel;

//   // Yemen Context
//   @Column({
//     type: 'enum',
//     enum: YemenGovernorate,
//     array: true,
//     nullable: true,
//   })
//   applicableToGovernorates: YemenGovernorate[];

//   @Column({
//     type: 'enum',
//     enum: YemenInstitutionType,
//     array: true,
//     nullable: true,
//   })
//   applicableToInstitutionTypes: YemenInstitutionType[];

//   // Status
//   @Column({ type: 'boolean', default: true })
//   isActive: boolean;

//   @Column({ type: 'boolean', default: false })
//   isSystemRule: boolean;

//   // Statistics
//   @Column({ type: 'int', default: 0 })
//   triggerCount: number;

//   @Column({ type: 'timestamptz', nullable: true })
//   lastTriggeredAt: Date;

//   @Column({ type: 'int', default: 0 })
//   falsePositiveCount: number;

//   // Relationships
//   // @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
//   // @JoinColumn({ name: 'createdBy' })
//   // creator: User;
// }

// @Entity('notification_templates')
// export class NotificationTemplate extends BaseEntity {
//   // Template Identification
//   @Column({ type: 'varchar', length: 100, unique: true })
//   templateKey: string;

//   @Column({ type: 'varchar', length: 200 })
//   templateName: string;

//   @Column({ type: 'varchar', length: 200, nullable: true })
//   templateNameAr: string;

//   @Column({ type: 'text', nullable: true })
//   description: string;

//   // Content
//   @Column({ type: 'text', nullable: true })
//   subjectTemplate: string;

//   @Column({ type: 'text', nullable: true })
//   subjectTemplateAr: string;

//   @Column({ type: 'text' })
//   bodyTemplate: string;

//   @Column({ type: 'text', nullable: true })
//   bodyTemplateAr: string;

//   @Column({ type: 'text', nullable: true })
//   bodyHtmlTemplate: string;

//   // Channels
//   @Column('varchar', { array: true, default: ['in_app'] })
//   channels: string[];

//   // Categories
//   @Column({ type: 'varchar', length: 50, nullable: true })
//   category: string;

//   @Column({ type: 'varchar', length: 50, nullable: true })
//   subcategory: string;

//   // Yemen Context
//   @Column({ type: 'boolean', default: true })
//   requiresArabic: boolean;

//   // Metadata
//   @Column({ type: 'boolean', default: true })
//   isActive: boolean;

//   @Column({ type: 'int', default: 1 })
//   version: number;
// }

// @Entity('system_configurations')
// @Index('idx_system_configurations_key_env', ['configKey', 'environment'])
// @Index('idx_system_configurations_group', ['configGroup'])
// export class SystemConfiguration extends BaseEntity {
//   // Configuration Identification
//   @Column({ type: 'varchar', length: 100 })
//   configKey: string;

//   @Column({ type: 'varchar', length: 50, default: 'general' })
//   configGroup: string;

//   @Column({ type: 'text', nullable: true })
//   description: string;

//   @Column({ type: 'text', nullable: true })
//   descriptionAr: string;

//   // Value
//   @Column({ type: 'jsonb' })
//   configValue: Record<string, any>;

//   @Column({ type: 'jsonb', nullable: true })
//   configValueAr: Record<string, any>;

//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'string',
//     enum: ['string', 'number', 'boolean', 'array', 'object', 'json'],
//   })
//   dataType: string;

//   // Security
//   @Column({ type: 'boolean', default: false })
//   isEncrypted: boolean;

//   @Column({ type: 'boolean', default: false })
//   isSensitive: boolean;

//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'public',
//     enum: ['public', 'internal', 'admin', 'system'],
//   })
//   accessLevel: string;

//   // Validation
//   @Column({ type: 'jsonb', nullable: true })
//   validationRules: Record<string, any>;

//   @Column({ type: 'jsonb', nullable: true })
//   allowedValues: Record<string, any>;

//   // Versioning
//   @Column({ type: 'int', default: 1 })
//   version: number;

//   @Column({ type: 'jsonb', nullable: true })
//   previousValue: Record<string, any>;

//   @Column({ type: 'text', nullable: true })
//   changeReason: string;

//   // Environment Scope
//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'production',
//     enum: ['development', 'staging', 'production', 'all'],
//   })
//   environment: string;

//   // Yemen Context
//   @Column({
//     type: 'enum',
//     enum: YemenGovernorate,
//     array: true,
//     nullable: true,
//   })
//   appliesToGovernorates: YemenGovernorate[];

//   @Column({
//     type: 'enum',
//     enum: YemenInstitutionType,
//     array: true,
//     nullable: true,
//   })
//   appliesToInstitutionTypes: YemenInstitutionType[];

//   // Relationships
//   // @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
//   // @JoinColumn({ name: 'updatedBy' })
//   // updater: User;
// }

// @Entity('yemen_legal_frameworks')
// export class YemenLegalFramework extends BaseEntity {
//   // Legal Document
//   @Column({ type: 'varchar', length: 500 })
//   lawNameAr: string;

//   @Column({ type: 'varchar', length: 500, nullable: true })
//   lawNameEn: string;

//   @Column({ type: 'varchar', length: 100, nullable: true })
//   lawNumber: string;

//   @Column({ type: 'varchar', length: 200, nullable: true })
//   issuingAuthority: string;

//   @Column({ type: 'date', nullable: true })
//   issueDate: Date;

//   @Column({ type: 'date', nullable: true })
//   effectiveDate: Date;

//   // Applicability
//   @Column({
//     type: 'enum',
//     enum: YemenInstitutionType,
//     array: true,
//     nullable: true,
//   })
//   applicableTo: YemenInstitutionType[];

//   @Column('text', { array: true, nullable: true })
//   relevantArticles: string[];

//   // Requirements
//   @Column({ type: 'text', nullable: true })
//   requirementsSummary: string;

//   @Column({ type: 'date', nullable: true })
//   complianceDeadline: Date;

//   @Column({ type: 'text', nullable: true })
//   penalties: string;

//   // Document References
//   @Column({ type: 'varchar', length: 100, nullable: true })
//   officialGazetteNumber: string;

//   @Column({ type: 'date', nullable: true })
//   gazetteDate: Date;

//   @Column({ type: 'text', nullable: true })
//   documentUrl: string;

//   // Status
//   @Column({ type: 'boolean', default: true })
//   isActive: boolean;
// }

// @Entity('emergency_protocols')
// @Index('idx_emergency_protocols_active', ['isActive'])
// @Index('idx_emergency_protocols_severity', ['severityLevel'])
// export class EmergencyProtocol extends BaseEntity {
//   // Protocol Details
//   @Column({ type: 'varchar', length: 200 })
//   protocolName: string;

//   @Column({ type: 'varchar', length: 200, nullable: true })
//   protocolNameAr: string;

//   @Column({ type: 'jsonb' })
//   triggerConditions: Record<string, any>;

//   @Column({ type: 'varchar', length: 20, nullable: true })
//   severityLevel: string;

//   // Actions
//   @Column({ type: 'jsonb', nullable: true })
//   automatedActions: Record<string, any>;

//   @Column({ type: 'text', nullable: true })
//   manualActions: string;

//   @Column({ type: 'text', nullable: true })
//   manualActionsAr: string;

//   @Column({ type: 'text', nullable: true })
//   communicationTemplate: string;

//   @Column({ type: 'text', nullable: true })
//   communicationTemplateAr: string;

//   // Yemen Context
//   @Column({
//     type: 'enum',
//     enum: YemenGovernorate,
//     array: true,
//     nullable: true,
//   })
//   applicableGovernorates: YemenGovernorate[];

//   @Column({
//     type: 'enum',
//     enum: YemenInstitutionType,
//     array: true,
//     nullable: true,
//   })
//   applicableInstitutionTypes: YemenInstitutionType[];

//   // Activation
//   @Column({ type: 'boolean', default: true })
//   isActive: boolean;

//   @Column({ type: 'timestamptz', nullable: true })
//   lastActivated: Date;

//   @Column({ type: 'int', default: 0 })
//   activationCount: number;

//   // Relationships
//   // @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
//   // @JoinColumn({ name: 'createdBy' })
//   // creator: User;

//   // @OneToMany(() => EmergencyAccessLog, (log) => log.protocol)
//   // accessLogs: EmergencyAccessLog[];
// }

// @Entity('emergency_access_logs')
// export class EmergencyAccessLog extends BaseEntity {
//   @Column({ type: 'uuid', nullable: true })
//   protocolId: string;

//   // Access Details
//   @Column({ type: 'uuid', nullable: true })
//   accessedBy: string;

//   @Column({ type: 'text', nullable: true })
//   reason: string;

//   // Data Accessed
//   @Column('text', { array: true, nullable: true })
//   tablesAccessed: string[];

//   @Column({ type: 'int', nullable: true })
//   recordsAccessed: number;

//   @Column({ type: 'text', nullable: true })
//   queryLog: string;

//   // Verification
//   @Column({ type: 'uuid', nullable: true })
//   verifiedBy: string;

//   @Column({ type: 'timestamptz', nullable: true })
//   verifiedAt: Date;

//   @Column({ type: 'text', nullable: true })
//   verificationNotes: string;

//   // // Relationships
//   // @ManyToOne(() => EmergencyProtocol, (protocol) => protocol.accessLogs, {
//   //   nullable: true,
//   //   onDelete: 'SET NULL',
//   // })
//   // @JoinColumn({ name: 'protocolId' })
//   // protocol: EmergencyProtocol;

//   // @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
//   // @JoinColumn({ name: 'accessedBy' })
//   // accessor: User;

//   // @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
//   // @JoinColumn({ name: 'verifiedBy' })
//   // verifier: User;
// }

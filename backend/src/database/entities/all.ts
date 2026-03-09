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


// ======================================================


// /**
//  * ============================================================================
//  * ENCRYPTION TRANSFORMER & DECORATOR
//  * ============================================================================
//  * Provides AES-256-GCM encryption for sensitive fields at rest.
//  * Handles both strings and JSON objects transparently.
//  */

// import {
//   Entity,
//   Column,
//   PrimaryGeneratedColumn,
//   CreateDateColumn,
//   UpdateDateColumn,
//   DeleteDateColumn,
//   ManyToOne,
//   OneToMany,
//   OneToOne,
//   JoinColumn,
//   Index,
//   Unique,
//   Check,
//   ValueTransformer,
//   ColumnOptions,
//   PrimaryColumn,
// } from 'typeorm';
// import * as crypto from 'crypto';

// /** Encryption key – in production, use a KMS or secure environment variable. */
// const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || '32_byte_key_for_data_encryption_change_me';
// const keyBuffer = crypto.createHash('sha256').update(ENCRYPTION_KEY).digest(); // always 32 bytes
// const ALGORITHM = 'aes-256-gcm';

// /**
//  * Value transformer that encrypts data when stored and decrypts when retrieved.
//  * Automatically stringifies non‑string values to JSON before encryption.
//  */
// export class EncryptionTransformer implements ValueTransformer {
//   /**
//    * Encrypts a value before writing to the database.
//    * @param value – any JavaScript value (string, object, array, etc.)
//    * @returns Buffer containing IV + encrypted data + auth tag, or null if value is null/undefined.
//    */
//   to(value: any): Buffer | null {
//     if (value === null || value === undefined) return null;
//     const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
//     const iv = crypto.randomBytes(16);
//     const cipher = crypto.createCipheriv(ALGORITHM, keyBuffer, iv);
//     const encrypted = Buffer.concat([
//       cipher.update(stringValue, 'utf8'),
//       cipher.final(),
//     ]);
//     const authTag = cipher.getAuthTag();
//     return Buffer.concat([iv, encrypted, authTag]);
//   }

//   /**
//    * Decrypts a value after reading from the database.
//    * @param value – Buffer containing IV + encrypted data + auth tag
//    * @returns Original value (parsed from JSON if applicable, otherwise string).
//    */
//   from(value: Buffer): any {
//     if (!value) return null;
//     const iv = value.slice(0, 16);
//     const authTag = value.slice(-16);
//     const encrypted = value.slice(16, -16);
//     const decipher = crypto.createDecipheriv(ALGORITHM, keyBuffer, iv);
//     decipher.setAuthTag(authTag);
//     const decrypted = Buffer.concat([
//       decipher.update(encrypted),
//       decipher.final(),
//     ]);
//     const stringValue = decrypted.toString('utf8');
//     try {
//       return JSON.parse(stringValue);
//     } catch {
//       return stringValue;
//     }
//   }
// }

// /**
//  * Decorator that marks a property as encrypted using the EncryptionTransformer.
//  * @param options – standard TypeORM column options (optional)
//  */
// export function EncryptedColumn(options?: ColumnOptions): PropertyDecorator {
//   return Column({
//     type: 'bytea',
//     transformer: new EncryptionTransformer(),
//     nullable: true,
//     ...options,
//   });
// }

// // ============================================================================
// // ENUMS
// // ============================================================================
// // All enums used across the schema, with JSDoc descriptions.

// /** Account lifecycle status. */
// export enum AccountStatus {
//   PENDING_VERIFICATION = 'PENDING_VERIFICATION',
//   ACTIVE = 'ACTIVE',
//   SUSPENDED = 'SUSPENDED',
//   LOCKED = 'LOCKED',
//   DEACTIVATED = 'DEACTIVATED',
//   UNDER_REVIEW = 'UNDER_REVIEW',
//   BANNED = 'BANNED',
// }

// /** Level of Yemeni identity verification. */
// export enum YemeniVerificationLevel {
//   NONE = 'NONE',
//   BASIC = 'BASIC',
//   ACADEMIC = 'ACADEMIC',
//   FULL = 'FULL',
//   GOVERNMENT = 'GOVERNMENT',
// }

// /** Lifecycle status of a bounty program. */
// export enum ProgramStatus {
//   DRAFT = 'DRAFT',
//   ACTIVE = 'ACTIVE',
//   PAUSED = 'PAUSED',
//   CLOSED = 'CLOSED',
//   ARCHIVED = 'ARCHIVED',
// }

// /** Who can see/participate in a bounty program. */
// export enum ProgramVisibility {
//   PUBLIC = 'PUBLIC',
//   PRIVATE = 'PRIVATE',
//   YEMENI_ONLY = 'YEMENI_ONLY',
//   ACADEMIC_ONLY = 'ACADEMIC_ONLY',
//   INVITE_ONLY = 'INVITE_ONLY',
// }

// /** Workflow status of a vulnerability report. */
// export enum ReportStatus {
//   NEW = 'NEW',
//   TRIAGED = 'TRIAGED',
//   ACCEPTED = 'ACCEPTED',
//   IN_PROGRESS = 'IN_PROGRESS',
//   RESOLVED = 'RESOLVED',
//   CLOSED = 'CLOSED',
//   DUPLICATE = 'DUPLICATE',
//   NOT_APPLICABLE = 'NOT_APPLICABLE',
//   INFORMATIVE = 'INFORMATIVE',
//   OUT_OF_SCOPE = 'OUT_OF_SCOPE',
//   DISPUTED = 'DISPUTED',
//   RETRACTED = 'RETRACTED',
// }

// /** Severity levels for vulnerabilities (CVSS or custom). */
// export enum Severity {
//   CRITICAL = 'CRITICAL',
//   HIGH = 'HIGH',
//   MEDIUM = 'MEDIUM',
//   LOW = 'LOW',
//   INFORMATIONAL = 'INFORMATIONAL',
//   NONE = 'NONE',
// }

// /** Status of a bounty reward. */
// export enum BountyStatus {
//   PENDING = 'PENDING',
//   APPROVED = 'APPROVED',
//   REJECTED = 'REJECTED',
//   PAID = 'PAID',
//   CANCELLED = 'CANCELLED',
//   DISPUTED = 'DISPUTED',
//   ON_HOLD = 'ON_HOLD',
//   ESCALATED = 'ESCALATED',
// }

// /** Supported payment methods (Yemeni specific). */
// export enum PaymentMethodType {
//   BANK_TRANSFER_YEMEN = 'BANK_TRANSFER_YEMEN',
//   WESTERN_UNION = 'WESTERN_UNION',
//   CRYPTO = 'CRYPTO',
//   YEMENI_MOBILE_WALLET = 'YEMENI_MOBILE_WALLET',
//   BANK_TRANSFER_INTERNATIONAL = 'BANK_TRANSFER_INTERNATIONAL',
// }

// /** Detailed status of a payment transaction. */
// export enum PaymentTransactionStatus {
//   DRAFT = 'DRAFT',
//   PENDING_APPROVAL = 'PENDING_APPROVAL',
//   YEMENI_COMPLIANCE_CHECK = 'YEMENI_COMPLIANCE_CHECK',
//   APPROVED = 'APPROVED',
//   PROCESSING = 'PROCESSING',
//   WAITING_YEMENI_BANK = 'WAITING_YEMENI_BANK',
//   COMPLETED = 'COMPLETED',
//   FAILED = 'FAILED',
//   REFUNDED = 'REFUNDED',
//   CANCELLED = 'CANCELLED',
//   UNDER_INVESTIGATION = 'UNDER_INVESTIGATION',
// }

// /** Support ticket status. */
// export enum SupportTicketStatus {
//   OPEN = 'OPEN',
//   IN_PROGRESS = 'IN_PROGRESS',
//   WAITING_ON_USER = 'WAITING_ON_USER',
//   RESOLVED = 'RESOLVED',
//   CLOSED = 'CLOSED',
// }

// /** Categories for support tickets. */
// export enum SupportTicketCategory {
//   ACCOUNT = 'ACCOUNT',
//   REPORT = 'REPORT',
//   BOUNTY = 'BOUNTY',
//   PAYMENT = 'PAYMENT',
//   TECHNICAL = 'TECHNICAL',
//   OTHER = 'OTHER',
// }

// /** Dispute resolution status. */
// export enum DisputeStatus {
//   OPEN = 'OPEN',
//   IN_REVIEW = 'IN_REVIEW',
//   ESCALATED = 'ESCALATED',
//   RESOLVED = 'RESOLVED',
//   CLOSED = 'CLOSED',
// }

// /** Priority levels for disputes. */
// export enum DisputePriority {
//   LOW = 'LOW',
//   MEDIUM = 'MEDIUM',
//   HIGH = 'HIGH',
// }

// /** Status of a background job. */
// export enum JobStatus {
//   PENDING = 'PENDING',
//   QUEUED = 'QUEUED',
//   RUNNING = 'RUNNING',
//   COMPLETED = 'COMPLETED',
//   FAILED = 'FAILED',
//   CANCELLED = 'CANCELLED',
//   RETRYING = 'RETRYING',
// }

// /** Types of background jobs. */
// export enum JobType {
//   EXPORT_REPORTS = 'EXPORT_REPORTS',
//   EXPORT_BOUNTIES = 'EXPORT_BOUNTIES',
//   GENERATE_REGULATORY_REPORT = 'GENERATE_REGULATORY_REPORT',
//   BULK_UPDATE_REPORTS = 'BULK_UPDATE_REPORTS',
//   BULK_APPROVE_BOUNTIES = 'BULK_APPROVE_BOUNTIES',
//   BULK_PAY_BOUNTIES = 'BULK_PAY_BOUNTIES',
//   VERIFY_DOCUMENTS = 'VERIFY_DOCUMENTS',
//   COMPLIANCE_CHECK = 'COMPLIANCE_CHECK',
//   NOTIFICATION_DISPATCH = 'NOTIFICATION_DISPATCH',
//   WEBHOOK_DELIVERY = 'WEBHOOK_DELIVERY',
//   CLEANUP_FILES = 'CLEANUP_FILES',
//   OTHER = 'OTHER',
//   SCAN_FILE = 'SCAN_FILE',
//   REINDEX_AUDIT = 'REINDEX_AUDIT',
//   RESCREEN_USER = 'RESCREEN_USER',
//   RESCREEN_INSTITUTION = 'RESCREEN_INSTITUTION',
//   EVALUATE_ANOMALY_RULES = 'EVALUATE_ANOMALY_RULES',
//   EXPORT_AUDIT_LOGS = 'EXPORT_AUDIT_LOGS',
//   EXPORT_SECURITY_EVENTS = 'EXPORT_SECURITY_EVENTS',
//   RUN_MIGRATION = 'RUN_MIGRATION',
//   ROLLBACK_MIGRATION = 'ROLLBACK_MIGRATION',
// }

// /** Categories for file uploads. */
// export enum FileCategory {
//   AVATAR = 'AVATAR',
//   INSTITUTION_LOGO = 'INSTITUTION_LOGO',
//   REPORT_ATTACHMENT = 'REPORT_ATTACHMENT',
//   COMMENT_ATTACHMENT = 'COMMENT_ATTACHMENT',
//   DISPUTE_EVIDENCE = 'DISPUTE_EVIDENCE',
//   TICKET_ATTACHMENT = 'TICKET_ATTACHMENT',
//   VERIFICATION_DOCUMENT = 'VERIFICATION_DOCUMENT',
//   PAYMENT_PROOF = 'PAYMENT_PROOF',
//   EXPORT_FILE = 'EXPORT_FILE',
//   OTHER = 'OTHER',
// }

// /** Malware scan status for uploaded files. */
// export enum FileScanStatus {
//   PENDING = 'PENDING',
//   SCANNING = 'SCANNING',
//   CLEAN = 'CLEAN',
//   INFECTED = 'INFECTED',
//   FAILED = 'FAILED',
// }

// /** Types of actions recorded in audit logs. */
// export enum AuditAction {
//   CREATE = 'CREATE',
//   UPDATE = 'UPDATE',
//   DELETE = 'DELETE',
//   VIEW = 'VIEW',
//   LOGIN = 'LOGIN',
//   LOGOUT = 'LOGOUT',
//   ASSIGN = 'ASSIGN',
//   REVOKE = 'REVOKE',
//   APPROVE = 'APPROVE',
//   REJECT = 'REJECT',
//   SUBMIT = 'SUBMIT',
//   PAY = 'PAY',
//   EXPORT = 'EXPORT',
//   DOWNLOAD = 'DOWNLOAD',
//   OTHER = 'OTHER',
// }

// /** Entity types that can be audited. */
// export enum AuditEntityType {
//   USER = 'USER',
//   INSTITUTION = 'INSTITUTION',
//   PROGRAM = 'PROGRAM',
//   REPORT = 'REPORT',
//   BOUNTY = 'BOUNTY',
//   PAYMENT = 'PAYMENT',
//   ROLE = 'ROLE',
//   PERMISSION = 'PERMISSION',
//   DISPUTE = 'DISPUTE',
//   TICKET = 'TICKET',
//   WEBHOOK = 'WEBHOOK',
//   API_KEY = 'API_KEY',
//   OAUTH_CLIENT = 'OAUTH_CLIENT',
//   CONFIG = 'CONFIG',
//   OTHER = 'OTHER',
// }

// /** Categories for security events. */
// export enum SecurityEventCategory {
//   AUTHENTICATION = 'AUTHENTICATION',
//   AUTHORIZATION = 'AUTHORIZATION',
//   DATA_ACCESS = 'DATA_ACCESS',
//   DATA_MODIFICATION = 'DATA_MODIFICATION',
//   SYSTEM = 'SYSTEM',
//   NETWORK = 'NETWORK',
//   COMPLIANCE = 'COMPLIANCE',
// }

// /** Severity levels for security events. */
// export enum SecurityEventSeverity {
//   CRITICAL = 'CRITICAL',
//   HIGH = 'HIGH',
//   MEDIUM = 'MEDIUM',
//   LOW = 'LOW',
//   INFO = 'INFO',
// }

// /** Status of a security event investigation. */
// export enum SecurityEventStatus {
//   OPEN = 'OPEN',
//   INVESTIGATING = 'INVESTIGATING',
//   CONTAINED = 'CONTAINED',
//   RESOLVED = 'RESOLVED',
//   FALSE_POSITIVE = 'FALSE_POSITIVE',
// }

// /** Frequency of automated backups. */
// export enum BackupFrequency {
//   HOURLY = 'HOURLY',
//   DAILY = 'DAILY',
//   WEEKLY = 'WEEKLY',
//   MONTHLY = 'MONTHLY',
//   CUSTOM = 'CUSTOM',
// }

// /** Type of database backup. */
// export enum BackupType {
//   FULL = 'FULL',
//   INCREMENTAL = 'INCREMENTAL',
//   DIFFERENTIAL = 'DIFFERENTIAL',
// }

// /** Status of a backup job. */
// export enum BackupStatus {
//   IN_PROGRESS = 'IN_PROGRESS',
//   COMPLETED = 'COMPLETED',
//   FAILED = 'FAILED',
//   VERIFYING = 'VERIFYING',
//   RESTORING = 'RESTORING',
//   VERIFIED = 'VERIFIED',
//   RESTORED = 'RESTORED',
// }

// /** Actions taken by data retention policies. */
// export enum DataRetentionAction {
//   ARCHIVE = 'ARCHIVE',
//   DELETE = 'DELETE',
//   ANONYMIZE = 'ANONYMIZE',
//   ENCRYPT = 'ENCRYPT',
//   REVIEW = 'REVIEW',
// }

// /** Status of a compliance record (e.g., GDPR request). */
// export enum ComplianceRecordStatus {
//   PENDING = 'PENDING',
//   PROCESSING = 'PROCESSING',
//   COMPLETED = 'COMPLETED',
//   FAILED = 'FAILED',
//   CANCELLED = 'CANCELLED',
// }

// /** Types of compliance records. */
// export enum ComplianceRecordType {
//   GDPR_REQUEST = 'GDPR_REQUEST',
//   DATA_RETENTION = 'DATA_RETENTION',
//   AUDIT_TRAIL = 'AUDIT_TRAIL',
//   INCIDENT_REPORT = 'INCIDENT_REPORT',
//   POLICY_ACKNOWLEDGMENT = 'POLICY_ACKNOWLEDGMENT',
//   YEMENI_REGULATORY = 'YEMENI_REGULATORY',
// }

// /** Risk level associated with a permission. */
// export enum PermissionRiskLevel {
//   CRITICAL = 'CRITICAL',
//   HIGH = 'HIGH',
//   MEDIUM = 'MEDIUM',
//   LOW = 'LOW',
//   INFO = 'INFO',
// }

// /** Scope of a role or permission assignment. */
// export enum ScopeType {
//   GLOBAL = 'GLOBAL',
//   INSTITUTION = 'INSTITUTION',
//   PROGRAM = 'PROGRAM',
// }

// /** Entity types that can be searched. */
// export enum SearchEntityType {
//   REPORT = 'REPORT',
//   USER = 'USER',
//   INSTITUTION = 'INSTITUTION',
//   PROGRAM = 'PROGRAM',
//   BOUNTY = 'BOUNTY',
//   DISPUTE = 'DISPUTE',
//   TICKET = 'TICKET',
// }

// /** Export file formats. */
// export enum ExportFormat {
//   CSV = 'CSV',
//   JSON = 'JSON',
//   EXCEL = 'EXCEL',
//   PDF = 'PDF',
// }

// /** Status of a bulk operation. */
// export enum BulkOperationStatus {
//   PENDING = 'PENDING',
//   PROCESSING = 'PROCESSING',
//   COMPLETED = 'COMPLETED',
//   FAILED = 'FAILED',
//   CANCELLED = 'CANCELLED',
// }

// /** Channels for sending notifications. */
// export enum NotificationChannel {
//   EMAIL = 'EMAIL',
//   SMS = 'SMS',
//   PUSH = 'PUSH',
//   IN_APP = 'IN_APP',
//   TELEGRAM = 'TELEGRAM',
//   WEBHOOK = 'WEBHOOK',
// }

// /** Predefined notification template keys. */
// export enum NotificationTemplateKey {
//   WELCOME_EMAIL = 'WELCOME_EMAIL',
//   EMAIL_VERIFICATION = 'EMAIL_VERIFICATION',
//   PASSWORD_RESET = 'PASSWORD_RESET',
//   REPORT_SUBMITTED = 'REPORT_SUBMITTED',
//   REPORT_STATUS_CHANGED = 'REPORT_STATUS_CHANGED',
//   COMMENT_ADDED = 'COMMENT_ADDED',
//   BOUNTY_AWARDED = 'BOUNTY_AWARDED',
//   PAYMENT_RECEIVED = 'PAYMENT_RECEIVED',
//   DISPUTE_UPDATE = 'DISPUTE_UPDATE',
//   INSTITUTION_INVITE = 'INSTITUTION_INVITE',
//   PROGRAM_INVITE = 'PROGRAM_INVITE',
//   YEMENI_COMPLIANCE_UPDATE = 'YEMENI_COMPLIANCE_UPDATE',
//   SYSTEM_ALERT = 'SYSTEM_ALERT',
// }

// /** Payment gateway providers. */
// export enum PaymentGatewayProvider {
//   BANK_YEMEN = 'BANK_YEMEN',
//   WESTERN_UNION = 'WESTERN_UNION',
//   CRYPTO = 'CRYPTO',
//   MOBILE_WALLET = 'MOBILE_WALLET',
//   STRIPE = 'STRIPE',
//   PAYPAL = 'PAYPAL',
// }

// /** Types of institutions. */
// export enum InstitutionType {
//   GOVERNMENT = 'GOVERNMENT',
//   MILITARY = 'MILITARY',
//   EDUCATION = 'EDUCATION',
//   HEALTHCARE = 'HEALTHCARE',
//   FINANCIAL = 'FINANCIAL',
//   TELECOM = 'TELECOM',
//   ENERGY = 'ENERGY',
//   TRANSPORTATION = 'TRANSPORTATION',
//   CRITICAL_INFRASTRUCTURE = 'CRITICAL_INFRASTRUCTURE',
//   PRIVATE_CORPORATION = 'PRIVATE_CORPORATION',
//   NGO = 'NGO',
//   OTHER = 'OTHER',
// }

// /** Types of assets in a bug bounty program. */
// export enum AssetType {
//   WEB = 'WEB',
//   MOBILE = 'MOBILE',
//   API = 'API',
//   NETWORK = 'NETWORK',
//   HARDWARE = 'HARDWARE',
//   SOCIAL = 'SOCIAL',
//   CLOUD = 'CLOUD',
//   IOT = 'IOT',
//   PHYSICAL = 'PHYSICAL',
//   OTHER = 'OTHER',
// }

// /** Methods used to verify Yemeni academic status. */
// export enum VerificationMethod {
//   EMAIL_DOMAIN = 'EMAIL_DOMAIN',
//   STUDENT_PORTAL = 'STUDENT_PORTAL',
//   MANUAL = 'MANUAL',
//   MINISTRY_DATABASE = 'MINISTRY_DATABASE',
//   UNIVERSITY_SEAL = 'UNIVERSITY_SEAL',
// }

// /** Types of anomaly detection rules. */
// export enum AnomalyRuleType {
//   THRESHOLD = 'THRESHOLD',
//   PATTERN = 'PATTERN',
//   MACHINE_LEARNING = 'MACHINE_LEARNING',
//   COMPOSITE = 'COMPOSITE',
//   YEMENI_COMPLIANCE = 'YEMENI_COMPLIANCE',
// }

// /** States of an encryption key. */
// export enum KeyState {
//   CREATING = 'CREATING',
//   ACTIVE = 'ACTIVE',
//   ROTATING = 'ROTATING',
//   INACTIVE = 'INACTIVE',
//   DELETED = 'DELETED',
// }

// /** Verification status of an institution. */
// export enum InstitutionVerificationStatus {
//   PENDING = 'PENDING',
//   VERIFIED = 'VERIFIED',
//   REJECTED = 'REJECTED',
//   SUSPENDED = 'SUSPENDED',
//   BANNED = 'BANNED',
// }

// /** Roles of members within an institution. */
// export enum InstitutionMembershipType {
//   OWNER = 'OWNER',
//   ADMIN = 'ADMIN',
//   SECURITY_TEAM = 'SECURITY_TEAM',
//   REVIEWER = 'REVIEWER',
//   MEMBER = 'MEMBER',
//   VIEWER = 'VIEWER',
// }

// /** Disclosure status of a vulnerability report. */
// export enum DisclosureStatus {
//   PRIVATE = 'PRIVATE',
//   DISCLOSED = 'DISCLOSED',
//   PLANNED_DISCLOSURE = 'PLANNED_DISCLOSURE',
//   NEVER_DISCLOSE = 'NEVER_DISCLOSE',
//   COORDINATED = 'COORDINATED',
// }

// /** Sensitivity levels for reports or data. */
// export enum SensitivityLevel {
//   NORMAL = 'NORMAL',
//   CONFIDENTIAL = 'CONFIDENTIAL',
//   SECRET = 'SECRET',
//   TOP_SECRET = 'TOP_SECRET',
// }

// /** Types of bank accounts. */
// export enum BankAccountType {
//   SAVINGS = 'SAVINGS',
//   CHECKING = 'CHECKING',
//   CURRENT = 'CURRENT',
//   SALARY = 'SALARY',
// }

// /** Types of national IDs. */
// export enum NationalIdType {
//   YEMENI_NATIONAL_ID = 'YEMENI_NATIONAL_ID',
//   PASSPORT = 'PASSPORT',
//   RESIDENCE_PERMIT = 'RESIDENCE_PERMIT',
// }

// /** Levels of Know Your Customer verification. */
// export enum KycLevel {
//   BASIC = 'BASIC',
//   ENHANCED = 'ENHANCED',
//   FULL = 'FULL',
// }

// /** Status of academic verification. */
// export enum AcademicVerificationStatus {
//   PENDING = 'PENDING',
//   VERIFIED = 'VERIFIED',
//   REJECTED = 'REJECTED',
//   EXPIRED = 'EXPIRED',
//   REVOKED = 'REVOKED',
// }

// /** Types of regulatory reports. */
// export enum RegulatoryReportType {
//   MONTHLY_TRANSACTIONS = 'MONTHLY_TRANSACTIONS',
//   QUARTERLY_COMPLIANCE = 'QUARTERLY_COMPLIANCE',
//   ANNUAL_AUDIT = 'ANNUAL_AUDIT',
//   SUSPICIOUS_ACTIVITY = 'SUSPICIOUS_ACTIVITY',
//   DATA_BREACH = 'DATA_BREACH',
//   PAYMENT_DISCREPANCY = 'PAYMENT_DISCREPANCY',
//   UPON_REQUEST = 'UPON_REQUEST',
// }

// /** Status of a regulatory report submission. */
// export enum RegulatoryReportStatus {
//   DRAFT = 'DRAFT',
//   READY = 'READY',
//   SUBMITTED = 'SUBMITTED',
//   ACKNOWLEDGED = 'ACKNOWLEDGED',
//   REJECTED = 'REJECTED',
// }

// /** Security clearance levels for users. */
// export enum SecurityLevel {
//   STANDARD = 'STANDARD',
//   ELEVATED = 'ELEVATED',
//   HIGH = 'HIGH',
//   CRITICAL = 'CRITICAL',
// }

// /** Source of a vulnerability report submission. */
// export enum ReportSource {
//   WEB = 'WEB',
//   API = 'API',
//   EMAIL = 'EMAIL',
//   IMPORT = 'IMPORT',
//   MOBILE = 'MOBILE',
// }

// /** Visibility of a report comment. */
// export enum CommentType {
//   PUBLIC = 'PUBLIC',
//   INTERNAL = 'INTERNAL',
//   ADMIN_ONLY = 'ADMIN_ONLY',
//   SYSTEM = 'SYSTEM',
// }

// /** Moderation status of a comment. */
// export enum ModerationStatus {
//   PENDING = 'PENDING',
//   APPROVED = 'APPROVED',
//   REJECTED = 'REJECTED',
//   EDITED = 'EDITED',
// }

// /** Access level of a file attachment. */
// export enum AttachmentAccessLevel {
//   PRIVATE = 'PRIVATE',
//   INTERNAL = 'INTERNAL',
//   PUBLIC = 'PUBLIC',
// }

// /** Roles in report collaboration. */
// export enum CollaborationRole {
//   OWNER = 'OWNER',
//   CO_AUTHOR = 'CO_AUTHOR',
//   REVIEWER = 'REVIEWER',
// }

// /** Status of a collaboration invitation. */
// export enum CollaborationStatus {
//   PENDING = 'PENDING',
//   ACTIVE = 'ACTIVE',
//   DECLINED = 'DECLINED',
//   REMOVED = 'REMOVED',
// }

// /** Types of messages in conversations. */
// export enum MessageType {
//   TEXT = 'TEXT',
//   ATTACHMENT = 'ATTACHMENT',
// }

// // ============================================================================
// // BASE ENTITY
// // ============================================================================

// /**
//  * Abstract base entity that provides common fields for all tables.
//  * Includes UUID primary key, creation/update timestamps, and soft delete.
//  */
// export abstract class BaseEntityExtended {
//   /** Unique UUID primary key. */
//   @PrimaryGeneratedColumn('uuid')
//   id: string;

//   /** Timestamp when the record was created. */
//   @CreateDateColumn({ type: 'timestamptz' })
//   createdAt: Date;

//   /** Timestamp when the record was last updated. */
//   @UpdateDateColumn({ type: 'timestamptz' })
//   updatedAt: Date;

//   /** Soft delete timestamp (null if not deleted). */
//   @DeleteDateColumn({ type: 'timestamptz', nullable: true })
//   deletedAt?: Date;
// }

// // ============================================================================
// // SECURITY & CONFIGURATION TABLES
// // ============================================================================
// /**
//  * System‑wide configuration settings (feature flags, limits, etc.).
//  * Stores dynamic security configurations and feature flags.
//  * Each configuration is versioned and can be tied to Yemeni regulations.
//  */

// @Entity('configurations')
// @Index(['configKey'], { unique: true })
// @Index(['category', 'isActive'])
// export class Configuration extends BaseEntityExtended {

//   /** 'security', 'system', 'compliance', etc*/
//  @Column({ length: 100, default: 'system' })
//  category: string;

//   /** Unique configuration key. */
//   @Column({ unique: true, length: 255 })
//   configKey: string;

//   /** Configuration value (JSONB for flexibility). */
//   @Column({ type: 'jsonb' })
//   configValue: any;

//   /** Grouping category for the configuration (e.g., 'security', 'compliance'). */
//   @Column({ default: 'security', length: 100 })
//   configGroup: string;

//   /** Human‑readable description of the configuration. */
//   @Column({ type: 'text', nullable: true })
//   description: string;

//   /** Reference to a Yemeni regulation if applicable. */
//   @Column({ nullable: true, length: 100 })
//   yemeniRegulationReference: string;

//   /** Whether this configuration requires approval from the Yemeni ministry. */
//   @Column({ default: false })
//   requiresMinistryApproval: boolean;

//   /** Access level required to view/modify this configuration. */
//   @Column({ default: 'system', length: 50 })
//   accessLevel: string;

//   /** Version number of this configuration. */
//   @Column({ default: 1 })
//   version: number;

//   /** Previous value (used for auditing changes). */
//   @Column({ type: 'jsonb', nullable: true })
//   previousValue: any;

//   /** Justification for the latest change. */
//   @Column({ type: 'text', nullable: true })
//   changeJustification: string;

//   /** User who last changed this configuration. */
//   @Column({ nullable: true, length: 255 })
//   changedBy: string;

//   /** Timestamp from which this configuration becomes effective. */
//   @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
//   effectiveFrom: Date;

//   /** Timestamp until which this configuration is effective (null = indefinite). */
//   @Column({ type: 'timestamptz', nullable: true })
//   effectiveUntil: Date;

//   /** Whether this configuration is currently active. */
//   @Column({ default: true })
//   isActive: boolean;


//   @Column({ default: false })
//   yemeniApproved: boolean;

//   // System-specific fields
//   @Column({ length: 20, default: 'PRODUCTION' })
//   environment: string;

//   @Column({ length: 20, default: 'STRING' })
//   dataType: string;

//   @Column({ default: false })
//   isEncrypted: boolean;

//   @Column({ default: false })
//   isSensitive: boolean;

//   @Column({ type: 'jsonb', nullable: true })
//   validationRules: any;

//   @Column({ type: 'uuid', nullable: true })
//   updatedByUserId: string;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'updatedByUserId' })
//   updatedBy?: User;
// }



// /**
//  * Tracks encryption keys managed by a Key Management Service (KMS).
//  * Used for key rotation and compliance with Yemeni encryption standards.
//  */
// @Entity('encryption_key_references')
// @Index(['kmsKeyId'], { unique: true })
// @Index(['keyAlias'])
// @Index(['keyState'])
// @Index(['nextRotationAt'])
// export class EncryptionKeyReference extends BaseEntityExtended {
//   /** Unique identifier of the key in the KMS. */
//   @Column({ unique: true, length: 255 })
//   kmsKeyId: string;

//   /** Human‑readable alias for the key. */
//   @Column({ length: 255 })
//   keyAlias: string;

//   /** Optional description of the key's purpose. */
//   @Column({ type: 'text', nullable: true })
//   keyDescription: string;

//   /** Specifications of the key (algorithm, size, origin, Yemeni approval status). */
//   @Column({ type: 'jsonb', default: { algorithm: 'AES-256-GCM', keySize: 256, origin: 'KMS', yemeniApproved: true } })
//   keySpec: any;

//   /** Current state of the key (active, rotating, inactive, etc.). */
//   @Column({ enum: KeyState, default: KeyState.ACTIVE })
//   keyState: KeyState;

//   /** Number of days between key rotations. */
//   @Column({ default: 90 })
//   rotationIntervalDays: number;

//   /** Timestamp when the key was activated. */
//   @Column({ type: 'timestamptz', nullable: true })
//   activatedAt: Date;

//   /** Timestamp of the last rotation. */
//   @Column({ type: 'timestamptz', nullable: true })
//   lastRotatedAt: Date;

//   /** Generated column indicating the next scheduled rotation date. */
//   @Column({ type: 'timestamptz', generatedType: 'STORED', asExpression: `COALESCE(last_rotated_at, activated_at) + (rotation_interval_days || ' days')::INTERVAL` })
//   nextRotationAt: Date;

//   /** List of database tables encrypted with this key. */
//   @Column('simple-array', { nullable: true })
//   encryptedTables: string[];

//   /** Timestamp when the key was last used for encryption/decryption. */
//   @Column({ type: 'timestamptz', nullable: true })
//   lastUsedAt: Date;

//   /** Yemeni certificate ID if the key is certified by Yemeni authorities. */
//   @Column({ nullable: true, length: 100 })
//   yemeniCertificateId: string;

//   /** Entity that certified the key for use in Yemen. */
//   @Column({ nullable: true, length: 255 })
//   certifiedBy: string;

//   /** Expiry date of the Yemeni certification. */
//   @Column({ type: 'date', nullable: true })
//   certificationExpiry: Date;
// }

// // ============================================================================
// // YEMENI COMPLIANCE TABLES
// // ============================================================================

// /**
//  * Reference table of Yemeni universities for academic verification.
//  */
// @Entity('yemeni_universities')
// @Index(['name'])
// @Index(['governorate'])
// export class YemeniUniversity {
//   @PrimaryGeneratedColumn('uuid')
//   id: string;

//   /** University name in English. */
//   @Column({ length: 255 })
//   name: string;

//   /** University name in Arabic. */
//   @Column({ length: 200 })
//   nameArabic: string;

//   /** Governorate where the university is located. */
//   @Column({ length: 100 })
//   governorate: string;

//   /** City where the university is located. */
//   @Column({ length: 100 })
//   city: string;

//   /** Type of university (e.g., PUBLIC, PRIVATE). */
//   @Column({ default: 'PUBLIC', length: 50 })
//   universityType: string;

//   /** Accreditation status (e.g., ACCREDITED, PROVISIONAL). */
//   @Column({ default: 'ACCREDITED', length: 50 })
//   accreditationStatus: string;

//   /** Whether the university has a dedicated security department. */
//   @Column({ default: false })
//   hasSecurityDepartment: boolean;

//   /** Whether the university runs its own bug bounty program. */
//   @Column({ default: false })
//   hasBugBountyProgram: boolean;

//   /** Email address for security contact at the university. */
//   @Column({ nullable: true, length: 255 })
//   securityContactEmail: string;

//   /** Official email domain used by the university (e.g., @university.edu.ye). */
//   @Column({ nullable: true, length: 255 })
//   officialEmailDomain: string;

//   /** University website URL. */
//   @Column({ nullable: true, length: 255 })
//   website: string;

//   /** University phone number. */
//   @Column({ nullable: true, length: 50 })
//   phone: string;

//   /** Whether this university record is active. */
//   @Column({ default: true })
//   isActive: boolean;

//   @CreateDateColumn({ type: 'timestamptz' })
//   createdAt: Date;

//   @UpdateDateColumn({ type: 'timestamptz' })
//   updatedAt: Date;
// }

// /**
//  * Reference table of Yemeni banks for payment compliance.
//  */
// @Entity('yemeni_banks')
// @Index(['bankCode'], { unique: true })
// @Index(['name'])
// export class YemeniBank {
//   /** Unique bank code (e.g., SWIFT-like or central bank code). */
//   @PrimaryColumn({ length: 10 })
//   bankCode: string;

//   /** Bank name in English. */
//   @Column({ length: 255 })
//   name: string;

//   /** Bank name in Arabic. */
//   @Column({ length: 255 })
//   nameArabic: string;

//   /** SWIFT/BIC code (if applicable). */
//   @Column({ nullable: true, length: 20 })
//   swiftCode: string;

//   /** Whether the bank is licensed by the Central Bank of Yemen. */
//   @Column({ default: true })
//   centralBankLicensed: boolean;

//   /** Expiry date of the bank's license. */
//   @Column({ type: 'date', nullable: true })
//   licenseExpiry: Date;

//   /** Whether the bank supports international transfers. */
//   @Column({ default: false })
//   supportsInternationalTransfers: boolean;

//   /** Whether the bank offers a mobile wallet service. */
//   @Column({ default: false })
//   hasMobileWallet: boolean;

//   /** Name of the mobile wallet service (if any). */
//   @Column({ nullable: true, length: 100 })
//   mobileWalletName: string;

//   /** City where the bank's headquarters are located. */
//   @Column({ nullable: true, length: 100 })
//   headquartersCity: string;

//   /** Bank website URL. */
//   @Column({ nullable: true, length: 255 })
//   website: string;

//   /** Customer service phone number. */
//   @Column({ nullable: true, length: 50 })
//   customerService: string;

//   /** Whether the bank is AML compliant. */
//   @Column({ default: true })
//   amlCompliant: boolean;

//   /** Whether the bank requires KYC for account opening. */
//   @Column({ default: true })
//   kycRequired: boolean;

//   /** Whether this bank record is active. */
//   @Column({ default: true })
//   isActive: boolean;

//   @CreateDateColumn({ type: 'timestamptz' })
//   createdAt: Date;

//   @UpdateDateColumn({ type: 'timestamptz' })
//   updatedAt: Date;
// }

// /**
//  * Yemeni public holidays and their impact on business/banking operations.
//  */
// @Entity('yemeni_holidays')
// @Index(['holidayDate'])
// @Index(['gregorianYear'])
// export class YemeniHoliday extends BaseEntityExtended {
//   /** Holiday name in English. */
//   @Column({ length: 255 })
//   holidayName: string;

//   /** Holiday name in Arabic. */
//   @Column({ length: 255 })
//   holidayNameArabic: string;

//   /** Date of the holiday. */
//   @Column({ type: 'date' })
//   holidayDate: Date;

//   /** Hijri date (if applicable). */
//   @Column({ nullable: true, length: 50 })
//   hijriDate: string;

//   /** Gregorian year of the holiday. */
//   @Column()
//   gregorianYear: number;

//   /** Type of holiday (e.g., RELIGIOUS, NATIONAL). */
//   @Column({ length: 50 })
//   holidayType: string;

//   /** Subtype (e.g., EID_FITR, EID_ADHA). */
//   @Column({ nullable: true, length: 50 })
//   holidaySubtype: string;

//   /** Duration in days (1 for single-day holidays). */
//   @Column({ default: 1 })
//   durationDays: number;

//   /** Whether the holiday recurs annually. */
//   @Column({ default: true })
//   isRecurring: boolean;

//   /** Whether banking operations are affected. */
//   @Column({ default: true })
//   affectsBanking: boolean;

//   /** Whether government offices are closed. */
//   @Column({ default: true })
//   affectsGovernment: boolean;

//   /** Whether general business operations are affected. */
//   @Column({ default: true })
//   affectsBusiness: boolean;

//   /** List of governorates where the holiday applies (empty = nationwide). */
//   @Column('simple-array', { nullable: true })
//   governorates: string[];

//   /** List of cities where the holiday applies (empty = all). */
//   @Column('simple-array', { nullable: true })
//   cities: string[];

//   /** Expected delay in business days caused by this holiday. */
//   @Column({ default: 2 })
//   expectedDelayDays: number;

//   /** Alternative working days (e.g., if holiday falls on weekend). */
//   @Column('simple-array', { nullable: true })
//   alternativeWorkingDays: string[];
// }

// /**
//  * Records academic verification attempts for Yemeni students/researchers.
//  */
// @Entity('yemeni_academic_verification')
// @Index(['userId'])
// @Index(['universityId'])
// @Index(['verificationStatus'])
// @Unique(['userId', 'universityId'])
// export class YemeniAcademicVerification extends BaseEntityExtended {
//   @Column({ type: 'uuid' })
//   @Index()
//   userId: string;

//   @Column({ type: 'uuid' })
//   @Index()
//   universityId: string;

//   /** Hashed student ID (for privacy). */
//   @Column({ length: 255 })
//   studentIdHash: string;

//   /** Type of student ID used (e.g., UNIVERSITY_ID, MINISTRY_ID). */
//   @Column({ default: 'UNIVERSITY_ID', length: 50 })
//   studentIdType: string;

//   /** Academic program name (e.g., Computer Science). */
//   @Column({ nullable: true, length: 255 })
//   academicProgram: string;

//   /** Year of enrollment. */
//   @Column({ nullable: true })
//   enrollmentYear: number;

//   /** Expected graduation year. */
//   @Column({ nullable: true })
//   expectedGraduationYear: number;

//   /** Method used for verification (EMAIL_DOMAIN, MANUAL, etc.). */
//   @Column({ default: 'EMAIL_DOMAIN', length: 50 })
//   verificationMethod: string;

//   /** Current status of the verification. */
//   @Column({ enum: AcademicVerificationStatus, default: AcademicVerificationStatus.PENDING })
//   verificationStatus: AcademicVerificationStatus;

//   /** Hashed verification token (if email verification used). */
//   @Column({ nullable: true, length: 255 })
//   verificationTokenHash: string;

//   /** Official email address used for verification. */
//   @Column({ nullable: true, length: 255 })
//   officialEmail: string;

//   /** Whether the email domain was verified. */
//   @Column({ default: false })
//   emailDomainVerified: boolean;

//   /** Reference ID from the Ministry of Higher Education (if applicable). */
//   @Column({ nullable: true, length: 100 })
//   ministryReferenceId: string;

//   /** Name of university contact who performed manual verification. */
//   @Column({ nullable: true, length: 255 })
//   universityContactName: string;

//   /** Email of university contact. */
//   @Column({ nullable: true, length: 255 })
//   universityContactEmail: string;

//   /** References to uploaded documents (JSON array). */
//   @Column({ type: 'jsonb', default: [] })
//   documentReferences: any;

//   /** Timestamp when verification was completed. */
//   @Column({ type: 'timestamptz', nullable: true })
//   verificationCompletedAt: Date;

//   /** Timestamp when verification expires (if applicable). */
//   @Column({ type: 'timestamptz', nullable: true })
//   verificationExpiresAt: Date;

//   /** Timestamp of last verification (for periodic re-verification). */
//   @Column({ type: 'timestamptz', nullable: true })
//   lastVerifiedAt: Date;

//   /** User ID of the person who verified this record (staff). */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   verifiedByUserId: string;

//   /** Internal notes about the verification. */
//   @Column({ type: 'text', nullable: true })
//   verificationNotes: string;

//   /** Whether this verification record is active. */
//   @Column({ default: true })
//   isActive: boolean;

//   // Relations
//   @ManyToOne(() => User, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'userId' })
//   user: User;

//   @ManyToOne(() => YemeniUniversity)
//   @JoinColumn({ name: 'universityId' })
//   university: YemeniUniversity;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'verifiedByUserId' })
//   verifiedBy?: User;
// }

// /**
//  * Compliance records for users/institutions regarding Yemeni banking regulations.
//  * Tracks KYC/AML status, transaction limits, and sanctions screening.
//  */
// @Entity('yemeni_banking_compliance')
// @Index(['userId'])
// @Index(['bankCode'])
// @Index(['complianceStatus'])
// export class YemeniBankingCompliance extends BaseEntityExtended {
//   @Column({ type: 'uuid' })
//   @Index()
//   userId: string;

//   /** Bank code (references YemeniBank). */
//   @Column({ length: 10 })
//   bankCode: string;

//   /** Type of bank account (SAVINGS, CHECKING, etc.). */
//   @Column({ default: 'SAVINGS', length: 50 })
//   accountType: string;

//   /** Hashed bank account number. */
//   @Column({ length: 255 })
//   accountNumberHash: string;

//   /** Hashed account holder name. */
//   @Column({ nullable: true, length: 255 })
//   accountHolderNameHash: string;

//   /** City where the bank branch is located. */
//   @Column({ nullable: true, length: 100 })
//   branchCity: string;

//   /** Branch code (if applicable). */
//   @Column({ nullable: true, length: 50 })
//   branchCode: string;

//   /** Hashed national ID number. */
//   @Column({ length: 255 })
//   nationalIdHash: string;

//   /** Type of national ID used. */
//   @Column({ default: 'YEMENI_NATIONAL_ID', length: 50 })
//   nationalIdType: string;

//   /** Whether the account is registered with the Central Bank of Yemen. */
//   @Column({ default: false })
//   centralBankRegistered: boolean;

//   /** Reference number from Central Bank registration. */
//   @Column({ nullable: true, length: 100 })
//   centralBankReference: string;

//   /** Whether the user is registered for tax purposes. */
//   @Column({ default: false })
//   taxRegistered: boolean;

//   /** Hashed tax number. */
//   @Column({ nullable: true, length: 255 })
//   taxNumberHash: string;

//   /** URL to tax certificate document. */
//   @Column({ nullable: true, length: 500 })
//   taxCertificateUrl: string;

//   /** Whether AML check passed. */
//   @Column({ default: false })
//   amlCheckPassed: boolean;

//   /** Date of last AML check. */
//   @Column({ type: 'date', nullable: true })
//   amlCheckDate: Date;

//   /** Reference ID for AML check. */
//   @Column({ nullable: true, length: 100 })
//   amlCheckReference: string;

//   /** Whether KYC process is completed. */
//   @Column({ default: false })
//   kycCompleted: boolean;

//   /** Timestamp of KYC completion. */
//   @Column({ type: 'timestamptz', nullable: true })
//   kycCompletedAt: Date;

//   /** KYC level achieved. */
//   @Column({ enum: KycLevel, default: KycLevel.BASIC })
//   kycLevel: KycLevel;

//   /** Whether sanctions screening passed. */
//   @Column({ default: false })
//   sanctionsCheckPassed: boolean;

//   /** Date of last sanctions screening. */
//   @Column({ type: 'date', nullable: true })
//   sanctionsCheckDate: Date;

//   /** Monthly payment limit in USD. */
//   @Column({ type: 'decimal', precision: 12, scale: 2, default: 5000.00 })
//   @Check(`"monthlyPaymentLimitUsd" >= 0`)
//   monthlyPaymentLimitUsd: number;

//   /** Single transaction limit in USD. */
//   @Column({ type: 'decimal', precision: 12, scale: 2, default: 1000.00 })
//   @Check(`"singleTransactionLimitUsd" >= 0`)
//   singleTransactionLimitUsd: number;

//   /** Annual payment limit in USD. */
//   @Column({ type: 'decimal', precision: 12, scale: 2, default: 50000.00 })
//   @Check(`"annualPaymentLimitUsd" >= 0`)
//   annualPaymentLimitUsd: number;

//   /** Overall compliance status (e.g., PENDING, APPROVED, REJECTED). */
//   @Column({ default: 'PENDING', length: 50 })
//   complianceStatus: string;

//   /** Whether this compliance record is active. */
//   @Column({ default: true })
//   isActive: boolean;

//   /** Timestamp when compliance was granted. */
//   @Column({ type: 'timestamptz', nullable: true })
//   activatedAt: Date;

//   /** Timestamp when compliance was deactivated. */
//   @Column({ type: 'timestamptz', nullable: true })
//   deactivatedAt: Date;

//   /** User ID of the compliance officer handling this record. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   complianceOfficerId: string;

//   /** Timestamp of last compliance review. */
//   @Column({ type: 'timestamptz', nullable: true })
//   lastComplianceReview: Date;

//   /** Timestamp of next scheduled compliance review. */
//   @Column({ type: 'timestamptz', nullable: true })
//   nextComplianceReview: Date;

//   /** Internal compliance notes. */
//   @Column({ type: 'text', nullable: true })
//   complianceNotes: string;

//   /** Reason for rejection (if complianceStatus = REJECTED). */
//   @Column({ type: 'text', nullable: true })
//   rejectionReason: string;

//   // Relations
//   @ManyToOne(() => User, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'userId' })
//   user: User;

//   @ManyToOne(() => YemeniBank)
//   @JoinColumn({ name: 'bankCode', referencedColumnName: 'bankCode' })
//   bank: YemeniBank;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'complianceOfficerId' })
//   complianceOfficer?: User;
// }

// /**
//  * Regulatory reports submitted to Yemeni authorities.
//  * Used for compliance with Central Bank and other regulators.
//  */
// @Entity('yemeni_regulatory_reports')
// @Index(['reportType', 'reportingPeriodStart', 'reportingPeriodEnd'])
// @Index(['submissionStatus'])
// export class YemeniRegulatoryReport extends BaseEntityExtended {
//   /** Type of report (e.g., MONTHLY_TRANSACTIONS, SUSPICIOUS_ACTIVITY). */
//   @Column({ length: 100 })
//   reportType: string;

//   /** Start of the reporting period. */
//   @Column({ type: 'date' })
//   reportingPeriodStart: Date;

//   /** End of the reporting period. */
//   @Column({ type: 'date' })
//   reportingPeriodEnd: Date;

//   /** Year of the report. */
//   @Column()
//   reportYear: number;

//   /** Month of the report (if applicable). */
//   @Column({ nullable: true })
//   reportMonth: number;

//   /** Quarter of the report (if applicable). */
//   @Column({ nullable: true })
//   reportQuarter: number;

//   /** Actual report data (JSON). */
//   @Column({ type: 'jsonb' })
//   reportData: any;

//   /** Hash of the report data for integrity verification. */
//   @Column({ length: 64 })
//   reportHash: string;

//   /** Format of the report (JSON, CSV, PDF, etc.). */
//   @Column({ default: 'JSON', length: 20 })
//   reportFormat: string;

//   /** Target authority (e.g., 'Central Bank of Yemen', 'Ministry of Finance'). */
//   @Column({ length: 255 })
//   targetAuthority: string;

//   /** Specific department within the authority. */
//   @Column({ nullable: true, length: 255 })
//   authorityDepartment: string;

//   /** Contact person at the authority. */
//   @Column({ nullable: true, length: 255 })
//   authorityContact: string;

//   /** Submission status (DRAFT, SUBMITTED, ACKNOWLEDGED, etc.). */
//   @Column({ default: 'DRAFT', length: 50 })
//   submissionStatus: string;

//   /** Timestamp when the report was submitted. */
//   @Column({ type: 'timestamptz', nullable: true })
//   submittedAt: Date;

//   /** Method used for submission (e.g., 'EMAIL', 'PORTAL', 'API'). */
//   @Column({ nullable: true, length: 50 })
//   submissionMethod: string;

//   /** Reference ID provided by the authority upon submission. */
//   @Column({ nullable: true, length: 100 })
//   authorityReferenceId: string;

//   /** Confirmation message or receipt from authority. */
//   @Column({ type: 'text', nullable: true })
//   submissionConfirmation: string;

//   /** Whether this is a resubmission of a previous report. */
//   @Column({ default: false })
//   isResubmission: boolean;

//   /** ID of the original report if this is a resubmission. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   originalReportId: string;

//   /** Reason for resubmission. */
//   @Column({ type: 'text', nullable: true })
//   resubmissionReason: string;

//   /** User ID of the person who generated the report. */
//   @Column({ type: 'uuid' })
//   @Index()
//   generatedByUserId: string;

//   /** User ID of the person who reviewed the report before submission. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   reviewedByUserId: string;

//   /** Timestamp of review. */
//   @Column({ type: 'timestamptz', nullable: true })
//   reviewedAt: Date;

//   /** User ID of the person who submitted the report. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   submittedByUserId: string;

//   /** Retention period in years (regulatory requirement). */
//   @Column({ default: 7 })
//   retentionPeriodYears: number;

//   /** Archival status (LIVE, ARCHIVED, PURGED). */
//   @Column({ default: 'LIVE', length: 20 })
//   archivalStatus: string;

//   // Relations
//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'generatedByUserId' })
//   generatedBy?: User;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'reviewedByUserId' })
//   reviewedBy?: User;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'submittedByUserId' })
//   submittedBy?: User;

//   @ManyToOne(() => YemeniRegulatoryReport, { nullable: true })
//   @JoinColumn({ name: 'originalReportId' })
//   originalReport?: YemeniRegulatoryReport;
// }

// // ============================================================================
// // CORE PLATFORM TABLES
// // ============================================================================

// /**
//  * Platform users – researchers, institution staff, admins, etc.
//  * Contains both standard and Yemeni-specific fields.
//  */
// @Entity('users')
// @Index(['username'], { unique: true })
// @Index(['email'], { unique: true })
// @Index(['accountStatus'])
// @Index(['yemeniVerificationLevel'])
// @Index(['lastLoginAt'])
// export class User extends BaseEntityExtended {
//   /** Unique username (alphanumeric, max 50 chars). */
//   @Column({ unique: true, length: 50 })
//   username: string;

//   /** Encrypted email address. Use emailHash for lookups. */
//   @EncryptedColumn()
//   email: string;

//   /** SHA‑256 hash of the lowercase email – for fast unique lookups. */
//   @Column({ unique: true, length: 64})
//   emailHash?: string;

//   /** Bcrypt hash of the user's password. */
//   @Column({ length: 255 })
//   passwordHash: string;

//   /** Version of the password hash (for algorithm upgrades). */
//   @Column({ default: 1 })
//   passwordVersion: number;

//   /** Timestamp of last password change. */
//   @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
//   passwordChangedAt: Date;

//   /** Timestamp when password expires (null = never). */
//   @Column({ type: 'timestamptz', nullable: true })
//   passwordExpiresAt: Date;

//   /** Array of previous password hashes (to prevent reuse). */
//   @Column('jsonb', { nullable: true })
//   previousPasswordsHash:  Array<{ hash: string; changedAt: Date }>;

//   /** Whether multi-factor authentication is enabled. */
//   @Column({ default: false })
//   mfaEnabled: boolean;

//   /** Type of MFA (e.g., 'TOTP', 'SMS', 'WEBAUTHN'). */
//   @Column({ nullable: true, length: 50 })
//   mfaType: string;

//   /** Hashed MFA secret (for TOTP) – hash only. */
//   @Column({ nullable: true, length: 64 })
//   mfaSecretHash: string;

//   /** Hashed backup codes (for account recovery). */
//   @Column('simple-array', { nullable: true })
//   mfaBackupCodesHash: string[];

//   /** WebAuthn credentials stored as encrypted JSON array. */
//   @EncryptedColumn()
//   webauthnCredentials: any;

//   /** Current Yemeni verification level. */
//   @Column({ enum: YemeniVerificationLevel, default: YemeniVerificationLevel.NONE })
//   yemeniVerificationLevel: YemeniVerificationLevel;

//   /** Whether the user is Yemeni-verified (composite flag). */
//   @Column({ default: false })
//   yemeniVerified: boolean;

//   /** Timestamp when Yemeni verification was granted. */
//   @Column({ type: 'timestamptz', nullable: true })
//   yemeniVerifiedAt: Date;

//   /** User ID of the verifier (staff). */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   yemeniVerifiedBy: string;

//   /** Hashed full name (PII protection). */
//   @Column({ nullable: true, length: 255 })
//   fullNameHash: string;

//   /** Hashed date of birth. */
//   @Column({ nullable: true, length: 255 })
//   dateOfBirthHash: string;

//   /** Country code for phone number (default Yemen +967). */
//   @Column({ length: 3, default: '967' })
//   phoneCountryCode: string;

//   /** Hashed phone number. */
//   @Column({ nullable: true, length: 255 })
//   phoneNumberHash: string;

//   /** Whether the phone number has been verified. */
//   @Column({ default: false })
//   phoneVerified: boolean;

//   /** Timestamp of phone verification. */
//   @Column({ type: 'timestamptz', nullable: true })
//   phoneVerifiedAt: Date;

//   /** ISO 3166-1 alpha-2 country code. */
//   @Column({ length: 2, default: 'YE' })
//   countryCode: string;

//   /** Governorate within Yemen (if applicable). */
//   @Column({ nullable: true, length: 100 })
//   governorate: string;

//   /** City within Yemen (if applicable). */
//   @Column({ nullable: true, length: 100 })
//   city: string;

//   /** IANA timezone (default Asia/Aden). */
//   @Column({ default: 'Asia/Aden', length: 50 })
//   timezone: string;

//   /** Preferred language (e.g., 'ar_YE', 'en_US'). */
//   @Column({ default: 'ar_YE', length: 10 })
//   preferredLanguage: string;

//   /** Whether the user is a Yemeni student. */
//   @Column({ default: false })
//   isYemeniStudent: boolean;

//   /** Whether the user is a Yemeni academic/researcher. */
//   @Column({ default: false })
//   isYemeniAcademic: boolean;

//   /** Whether the user is a Yemeni professional. */
//   @Column({ default: false })
//   isYemeniProfessional: boolean;

//   /** URL to profile image (public CDN). */
//   @Column({ nullable: true, length: 500 })
//   profileImageUrl: string;

//   /** Biography (English). */
//   @Column({ type: 'text', nullable: true })
//   biography: string;

//   /** Biography (Arabic). */
//   @Column({ type: 'text', nullable: true })
//   biographyArabic: string;

//   /** Personal website URL. */
//   @Column({ nullable: true, length: 500 })
//   websiteUrl: string;

//   /** GitHub username (public). */
//   @Column({ nullable: true, length: 100 })
//   githubUsername: string;

//   /** LinkedIn profile URL. */
//   @Column({ nullable: true, length: 500 })
//   linkedinUrl: string;

//   /** Twitter/X username. */
//   @Column({ nullable: true, length: 100 })
//   twitterUsername: string;

//   /** Areas of expertise (JSON array). */
//   @Column({ type: 'jsonb', nullable: true })
//   areasOfExpertise: string[];

//   /** Certifications (JSON array). */
//   @Column({ type: 'jsonb', nullable: true })
//   certifications: string[];

//   /** Security tools used (JSON array). */
//   @Column({ type: 'jsonb', nullable: true })
//   toolsUsed: string[];

//   /** Years of professional experience. */
//   @Column({ nullable: true })
//   yearsOfExperience: number;

//   /** Whether the user accepted Yemen-specific terms. */
//   @Column({ default: false })
//   acceptedYemeniTerms: boolean;

//   /** Version of Yemeni terms accepted. */
//   @Column({ default: 1 })
//   yemeniTermsVersion: number;

//   /** Timestamp of acceptance. */
//   @Column({ type: 'timestamptz', nullable: true })
//   yemeniTermsAcceptedAt: Date;

//   /** Consent for data localization within Yemen. */
//   @Column({ default: false })
//   dataLocalizationConsent: boolean;

//   /** Timestamp of consent. */
//   @Column({ type: 'timestamptz', nullable: true })
//   consentGivenAt: Date;

//   /** Account status (active, suspended, banned, etc.). */
//   @Column({ enum: AccountStatus, default: AccountStatus.PENDING_VERIFICATION })
//   accountStatus: AccountStatus;

//   /** Reason for current account status. */
//   @Column({ type: 'text', nullable: true })
//   accountStatusReason: string;

//   /** Timestamp when status last changed. */
//   @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
//   accountStatusChangedAt: Date;

//   /** Security level (affects session policies). */
//   @Column({ enum: SecurityLevel, default: SecurityLevel.STANDARD })
//   securityLevel: SecurityLevel;

//   /** Risk score (0-100) for fraud/abuse detection. */
//   @Column({ default: 0 })
//   @Check(`"riskScore" >= 0`)
//   riskScore: number;

//   /** Timestamp of last risk assessment. */
//   @Column({ type: 'timestamptz', nullable: true })
//   riskAssessmentDate: Date;

//   /** Last login timestamp. */
//   @Column({ type: 'timestamptz', nullable: true })
//   lastLoginAt: Date;

//   /** IP address of last login. */
//   @Column({ type: 'inet', nullable: true })
//   lastLoginIp: string;

//   /** Country code of last login (derived from IP). */
//   @Column({ length: 2, nullable: true })
//   lastLoginCountry: string;

//   /** User agent of last login. */
//   @Column({ type: 'text', nullable: true })
//   lastLoginUserAgent: string;

//   /** Number of consecutive failed login attempts. */
//   @Column({ default: 0 })
//   failedLoginAttempts: number;

//   /** Timestamp of last failed login. */
//   @Column({ type: 'timestamptz', nullable: true })
//   lastFailedLogin: Date;

//   /** If account is locked, timestamp until lock expires. */
//   @Column({ type: 'timestamptz', nullable: true })
//   accountLockedUntil: Date;

//   /** Counters for Yemeni-specific statistics. */
//   @Column({ default: 0 })
//   yemeniReportsSubmitted: number;

//   @Column({ default: 0 })
//   yemeniReportsAccepted: number;

//   @Column({ default: 0 })
//   yemeniInstitutionsHelped: number;

//   @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
//   @Check(`"yemeniBountyEarned" >= 0`)
//   yemeniBountyEarned: number;

//   /** Global reputation score. */
//   @Column({ default: 0 })
//   reputationScore: number;

//   /** Total bounty earned (all currencies converted to USD). */
//   @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
//   @Check(`"totalBountyEarned" >= 0`)
//   totalBountyEarned: number;

//   /** Global report statistics. */
//   @Column({ default: 0 })
//   reportsSubmitted: number;

//   @Column({ default: 0 })
//   reportsAccepted: number;

//   @Column({ default: 0 })
//   reportsAwarded: number;

//   /** Average severity of submitted reports. */
//   @Column({ type: 'decimal', precision: 3, scale: 1, nullable: true })
//   averageSeverityScore: number;

//   /** How the user registered. */
//   @Column({ enum: ReportSource, default: ReportSource.WEB })
//   registrationMethod: ReportSource;

//   /** IP address used during registration. */
//   @Column({ type: 'inet', nullable: true })
//   registrationIp: string;

//   /** Country code derived from registration IP. */
//   @Column({ length: 2, nullable: true })
//   registrationCountry: string;

//   /** User agent during registration. */
//   @Column({ type: 'text', nullable: true })
//   registrationUserAgent: string;

//   /** User ID who invited this user (if any). */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   invitedByUserId: string;

//   /** Hashed invitation token. */
//   @Column({ nullable: true, length: 255 })
//   invitationTokenHash: string;

//   /** Last seen timestamp (for presence). */
//   @Column({ type: 'timestamptz', nullable: true })
//   lastSeenAt: Date;

//   // Relations
//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'yemeniVerifiedBy' })
//   yemeniVerifiedByUser?: User;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'invitedByUserId' })
//   invitedBy?: User;
// }

// // ============================================================================
// // ROLES & PERMISSIONS
// // ============================================================================

// /**
//  * System roles (e.g., ADMIN, REVIEWER, RESEARCHER).
//  */
// @Entity('system_roles')
// @Index(['roleCode'], { unique: true })
// export class SystemRole extends BaseEntityExtended {
//   /** Unique role code (e.g., 'ADMIN', 'REVIEWER'). */
//   @Column({ unique: true, length: 50 })
//   roleCode: string;

//   /** Role name (English). */
//   @Column({ length: 100 })
//   roleName: string;

//   /** Role name (Arabic). */
//   @Column({ nullable: true, length: 100 })
//   roleNameArabic: string;

//   /** Description (English). */
//   @Column({ type: 'text', nullable: true })
//   description: string;

//   /** Description (Arabic). */
//   @Column({ type: 'text', nullable: true })
//   descriptionArabic: string;

//   /** Whether this is a built‑in system role (cannot be deleted). */
//   @Column({ default: false })
//   isSystemRole: boolean;

//   /** Whether this role is assigned by default to new users. */
//   @Column({ default: false })
//   isDefaultRole: boolean;

//   /** Precedence level (higher = more privileged). */
//   @Column({ default: 100 })
//   precedenceLevel: number;

//   /** Whether Yemeni verification is required to hold this role. */
//   @Column({ default: false })
//   requiresYemeniVerification: boolean;

//   /** Minimum Yemeni verification level required. */
//   @Column({ default: 'NONE', length: 50 })
//   verificationLevelRequired: string;

//   /** Whether the role is active. */
//   @Column({ default: true })
//   isActive: boolean;

//   /** Timestamp when role was deprecated (null if active). */
//   @Column({ type: 'timestamptz', nullable: true })
//   deprecatedAt: Date;
// }

// /**
//  * Individual permissions (e.g., 'reports:create', 'users:manage').
//  */
// @Entity('permissions')
// @Index(['permissionCode'], { unique: true })
// export class Permission extends BaseEntityExtended {
//   /** Unique permission code (e.g., 'reports:create'). */
//   @Column({ unique: true, length: 100 })
//   permissionCode: string;

//   /** Permission name (English). */
//   @Column({ length: 100 })
//   permissionName: string;

//   /** Permission name (Arabic). */
//   @Column({ nullable: true, length: 100 })
//   permissionNameArabic: string;

//   /** Description (English). */
//   @Column({ type: 'text', nullable: true })
//   description: string;

//   /** Description (Arabic). */
//   @Column({ type: 'text', nullable: true })
//   descriptionArabic: string;

//   /** Category grouping (e.g., 'REPORTS', 'USERS'). */
//   @Column({ length: 50 })
//   permissionCategory: string;

//   /** Risk level associated with granting this permission. */
//   @Column({ enum: PermissionRiskLevel, default: PermissionRiskLevel.MEDIUM })
//   riskLevel: PermissionRiskLevel;

//   /** Whether Yemeni approval is required to grant this permission. */
//   @Column({ default: false })
//   requiresYemeniApproval: boolean;

//   /** Reference to Yemeni regulation if applicable. */
//   @Column({ nullable: true, length: 100 })
//   yemeniRegulationReference: string;

//   /** Whether the permission is active. */
//   @Column({ default: true })
//   isActive: boolean;

//   /** Timestamp when permission was deprecated. */
//   @Column({ type: 'timestamptz', nullable: true })
//   deprecatedAt: Date;
// }

// /**
//  * Many-to-many relationship between roles and permissions.
//  */
// @Entity('role_permissions')
// @Index(['roleId', 'permissionId'], { unique: true })
// @Index(['permissionId'])
// export class RolePermission extends BaseEntityExtended {
//   @Column({ type: 'uuid' })
//   @Index()
//   roleId: string;

//   @Column({ type: 'uuid' })
//   @Index()
//   permissionId: string;

//   /** Timestamp when the permission was granted to the role. */
//   @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
//   grantedAt: Date;

//   /** User ID of the granter. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   grantedByUserId: string;

//   /** Reason for granting this permission. */
//   @Column({ type: 'text', nullable: true })
//   grantReason: string;

//   /** Scope type (global, institution, program). */
//   @Column({ enum: ScopeType, default: ScopeType.GLOBAL })
//   scopeType: ScopeType;

//   /** Scope ID (if scopeType is not GLOBAL). */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   scopeId: string;

//   /** Whether this permission is inherited from another role. */
//   @Column({ default: false })
//   isInherited: boolean;

//   /** Role ID from which it is inherited (if applicable). */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   inheritedFromRoleId: string;

//   /** Expiration date of this permission grant. */
//   @Column({ type: 'timestamptz', nullable: true })
//   expiresAt: Date;

//   /** Whether the grant is active. */
//   @Column({ default: true })
//   isActive: boolean;

//   @ManyToOne(() => SystemRole)
//   @JoinColumn({ name: 'roleId' })
//   role: SystemRole;

//   @ManyToOne(() => Permission)
//   @JoinColumn({ name: 'permissionId' })
//   permission: Permission;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'grantedByUserId' })
//   grantedBy?: User;
// }

// /**
//  * Assignment of roles to users (with optional scope).
//  */
// @Entity('user_roles')
// @Index(['userId', 'roleId'], { unique: true })
// @Index(['roleId'])
// export class UserRole extends BaseEntityExtended {
//   @Column({ type: 'uuid' })
//   @Index()
//   userId: string;

//   @Column({ type: 'uuid' })
//   @Index()
//   roleId: string;

//   /** Timestamp when the role was assigned. */
//   @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
//   assignedAt: Date;

//   /** User ID of the assigner. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   assignedByUserId: string;

//   /** Reason for assignment. */
//   @Column({ type: 'text', nullable: true })
//   assignmentReason: string;

//   /** Scope type. */
//   @Column({ enum: ScopeType, default: ScopeType.GLOBAL })
//   scopeType: ScopeType;

//   /** Scope ID. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   scopeId: string;

//   /** Expiration date of the role assignment. */
//   @Column({ type: 'timestamptz', nullable: true })
//   expiresAt: Date;

//   /** Whether the assignment is active. */
//   @Column({ default: true })
//   isActive: boolean;

//   /** Whether this assignment requires approval before becoming active. */
//   @Column({ default: false })
//   requiresApproval: boolean;

//   /** User ID of the approver. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   approvedByUserId: string;

//   /** Timestamp of approval. */
//   @Column({ type: 'timestamptz', nullable: true })
//   approvedAt: Date;

//   /** Approval notes. */
//   @Column({ type: 'text', nullable: true })
//   approvalNotes: string;

//   /** Whether Yemeni approval is required for this assignment. */
//   @Column({ default: false })
//   yemeniApprovalRequired: boolean;

//   /** User ID of Yemeni approver. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   yemeniApprovedByUserId: string;

//   /** Timestamp of Yemeni approval. */
//   @Column({ type: 'timestamptz', nullable: true })
//   yemeniApprovedAt: Date;

//   @ManyToOne(() => User)
//   @JoinColumn({ name: 'userId' })
//   user: User;

//   @ManyToOne(() => SystemRole)
//   @JoinColumn({ name: 'roleId' })
//   role: SystemRole;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'assignedByUserId' })
//   assignedBy?: User;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'approvedByUserId' })
//   approvedBy?: User;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'yemeniApprovedByUserId' })
//   yemeniApprovedBy?: User;
// }

// /**
//  * Direct permission grants to users (overrides role-based permissions).
//  */
// @Entity('user_permissions')
// @Index(['userId', 'permissionId'], { unique: true })
// @Index(['permissionId'])
// export class UserPermission extends BaseEntityExtended {
//   @Column({ type: 'uuid' })
//   @Index()
//   userId: string;

//   @Column({ type: 'uuid' })
//   @Index()
//   permissionId: string;

//   /** Timestamp when granted. */
//   @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
//   grantedAt: Date;

//   /** User ID of the granter. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   grantedByUserId: string;

//   /** Reason for grant. */
//   @Column({ type: 'text', nullable: true })
//   grantReason: string;

//   /** Scope type. */
//   @Column({ enum: ScopeType, default: ScopeType.GLOBAL })
//   scopeType: ScopeType;

//   /** Scope ID. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   scopeId: string;

//   /** Whether this is an ALLOW grant (true) or DENY (false). */
//   @Column({ default: true })
//   isAllow: boolean;

//   /** Whether this is a DENY (kept for compatibility). */
//   @Column({ default: false })
//   isDeny: boolean;

//   /** Precedence (higher overrides lower). */
//   @Column({ default: 100 })
//   precedence: number;

//   /** Expiration date. */
//   @Column({ type: 'timestamptz', nullable: true })
//   expiresAt: Date;

//   /** Whether the grant is active. */
//   @Column({ default: true })
//   isActive: boolean;

//   @ManyToOne(() => User)
//   @JoinColumn({ name: 'userId' })
//   user: User;

//   @ManyToOne(() => Permission)
//   @JoinColumn({ name: 'permissionId' })
//   permission: Permission;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'grantedByUserId' })
//   grantedBy?: User;
// }

// // ============================================================================
// // SESSIONS & ACTIVITIES
// // ============================================================================

// /**
//  * User sessions (refresh tokens, device info).
//  */
// @Entity('user_sessions')
// @Index(['userId'])
// @Index(['refreshTokenHash'])
// @Index(['deviceId'])
// @Index(['refreshTokenExpiresAt'])
// export class UserSession extends BaseEntityExtended {
//   @Column({ type: 'uuid' })
//   @Index()
//   userId: string;

//   /** Hashed refresh token. */
//   @Column({ length: 255 })
//   refreshTokenHash: string;

//   /** Unique device identifier (generated client-side). */
//   @Column({ length: 64 })
//   deviceId: string;

//   /** Device information (OS, browser, etc.) as JSON. */
//   @Column({ type: 'jsonb', nullable: true })
//   deviceInfo: any;

//   /** IP address at session creation. */
//   @Column({ type: 'inet' })
//   ipAddress: string;

//   /** Country code derived from IP. */
//   @Column({ nullable: true, length: 2 })
//   ipCountry: string;

//   /** User agent string. */
//   @Column({ type: 'text', nullable: true })
//   userAgent: string;

//   /** Timestamp when the session was issued. */
//   @Column({ type: 'timestamptz' })
//   issuedAt: Date;

//   /** Timestamp when the refresh token expires. */
//   @Column({ type: 'timestamptz' })
//   refreshTokenExpiresAt: Date;

//   /** Last activity timestamp (updated on each request). */
//   @Column({ type: 'timestamptz', nullable: true })
//   lastActivityAt: Date;

//   /** Whether the session is revoked. */
//   @Column({ default: false })
//   isRevoked: boolean;

//   /** Timestamp of revocation. */
//   @Column({ type: 'timestamptz', nullable: true })
//   revokedAt: Date;

//   /** Reason for revocation. */
//   @Column({ nullable: true, length: 255 })
//   revocationReason: string;

//   /** User ID of the revoker (if admin action). */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   revokedByUserId: string;

//   @ManyToOne(() => User)
//   @JoinColumn({ name: 'userId' })
//   user: User;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'revokedByUserId' })
//   revokedBy?: User;
// }

// /**
//  * Granular activity logs per session (for audit and analytics).
//  */
// @Entity('session_activities')
// @Index(['sessionId'])
// @Index(['userId'])
// @Index(['userId', 'occurredAt'])
// @Index(['occurredAt'])
// export class SessionActivity extends BaseEntityExtended {
//   @Column({ type: 'uuid' })
//   @Index()
//   sessionId: string;

//   @Column({ type: 'uuid' })
//   @Index()
//   userId: string;

//   /** Type of activity (e.g., 'API_CALL', 'PAGE_VIEW'). */
//   @Column({ length: 50 })
//   activityType: string;

//   /** Endpoint accessed. */
//   @Column({ nullable: true, length: 255 })
//   endpoint: string;

//   /** HTTP method (GET, POST, etc.). */
//   @Column({ nullable: true, length: 10 })
//   httpMethod: string;

//   /** Type of resource accessed. */
//   @Column({ nullable: true, length: 50 })
//   resourceType: string;

//   /** ID of the resource (if applicable). */
//   @Column({ type: 'uuid', nullable: true })
//   resourceId: string;

//   /** Request ID for tracing. */
//   @Column({ nullable: true, length: 100 })
//   requestId: string;

//   /** Request size in bytes. */
//   @Column({ nullable: true })
//   requestSizeBytes: number;

//   /** HTTP response status. */
//   @Column({ nullable: true })
//   responseStatus: number;

//   /** Response size in bytes. */
//   @Column({ nullable: true })
//   responseSizeBytes: number;

//   /** Response time in milliseconds. */
//   @Column({ nullable: true })
//   responseTimeMs: number;

//   /** IP address of the request. */
//   @Column({ type: 'inet', nullable: true })
//   ipAddress: string;

//   /** Country code derived from IP. */
//   @Column({ nullable: true, length: 2 })
//   countryCode: string;

//   /** User agent of the request. */
//   @Column({ type: 'text', nullable: true })
//   userAgent: string;

//   /** Error code if any. */
//   @Column({ nullable: true, length: 50 })
//   errorCode: string;

//   /** Error message if any. */
//   @Column({ type: 'text', nullable: true })
//   errorMessage: string;

//   /** Whether this activity involved Yemeni data (for compliance). */
//   @Column({ default: false })
//   isYemeniAccess: boolean;

//   /** Timestamp of the activity. */
//   @Column({ type: 'timestamptz' })
//   occurredAt: Date;

//   @ManyToOne(() => UserSession, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'sessionId' })
//   session: UserSession;
// }

// // ============================================================================
// // INSTITUTIONS & MEMBERSHIPS
// // ============================================================================

// /**
//  * Organizations (companies, government entities, universities) running bug bounty programs.
//  */
// @Entity('institutions')
// @Index(['name'])
// @Index(['institutionType'])
// @Index(['verificationStatus'])
// export class Institution extends BaseEntityExtended {
//   /** Institution name (English). */
//   @Column({ length: 200 })
//   name: string;

//   /** Institution name (Arabic). */
//   @Column({ length: 200, nullable: true })
//   nameArabic: string;

//   /** Legal name (English). */
//   @Column({ length: 200, nullable: true })
//   legalName: string;

//   /** Legal name (Arabic). */
//   @Column({ length: 200, nullable: true })
//   legalNameArabic: string;

//   /** Description (English). */
//   @Column({ type: 'text', nullable: true })
//   description: string;

//   /** Description (Arabic). */
//   @Column({ type: 'text', nullable: true })
//   descriptionArabic: string;

//   /** General contact email. */
//   @Column({ nullable: true, length: 255 })
//   contactEmail: string;

//   /** Dedicated security contact email. */
//   @Column({ nullable: true, length: 255 })
//   securityEmail: string;

//   /** Website URL. */
//   @Column({ nullable: true, length: 500 })
//   websiteUrl: string;

//   /** Country code (default YE). */
//   @Column({ length: 2, default: 'YE' })
//   countryCode: string;

//   /** Governorate (if in Yemen). */
//   @Column({ nullable: true, length: 100 })
//   governorate: string;

//   /** City. */
//   @Column({ nullable: true, length: 100 })
//   city: string;

//   /** Physical address (English). */
//   @Column({ type: 'text', nullable: true })
//   address: string;

//   /** Physical address (Arabic). */
//   @Column({ type: 'text', nullable: true })
//   addressArabic: string;

//   /** Type of institution. */
//   @Column({ enum: InstitutionType })
//   institutionType: InstitutionType;

//   /** Industry sector (e.g., 'Banking', 'Telecom'). */
//   @Column({ nullable: true, length: 100 })
//   sector: string;

//   /** Sub‑sector. */
//   @Column({ nullable: true, length: 100 })
//   subSector: string;

//   /** Yemeni commercial registration number. */
//   @Column({ nullable: true, length: 50 })
//   yemeniRegistrationNumber: string;

//   /** Yemeni tax number. */
//   @Column({ nullable: true, length: 50 })
//   yemeniTaxNumber: string;

//   /** Ministry affiliation (e.g., 'Ministry of Telecommunications'). */
//   @Column({ nullable: true, length: 100 })
//   yemeniMinistryAffiliation: string;

//   /** Verification status by platform. */
//   @Column({ enum: InstitutionVerificationStatus, default: InstitutionVerificationStatus.PENDING })
//   verificationStatus: InstitutionVerificationStatus;

//   /** Additional verification data (JSON). */
//   @Column({ type: 'jsonb', nullable: true })
//   verificationData: any;

//   /** Timestamp of verification. */
//   @Column({ type: 'timestamptz', nullable: true })
//   verifiedAt: Date;

//   /** User ID of the verifier. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   verifiedByUserId: string;

//   /** Verification notes. */
//   @Column({ type: 'text', nullable: true })
//   verificationNotes: string;

//   /** Security maturity level (e.g., 'BASIC', 'ADVANCED'). */
//   @Column({ default: 'BASIC', length: 20 })
//   securityMaturityLevel: string;

//   /** Compliance frameworks adopted (e.g., ['ISO27001', 'NIST']). */
//   @Column({ type: 'jsonb', nullable: true })
//   complianceFrameworks: string[];

//   /** Security certifications held. */
//   @Column({ type: 'jsonb', nullable: true })
//   securityCertifications: string[];

//   /** Whether the institution currently runs a bounty program. */
//   @Column({ default: false })
//   hasBountyProgram: boolean;

//   /** Minimum bounty amount (USD). */
//   @Column({ type: 'decimal', precision: 10, scale: 2, default: 50.00 })
//   @Check(`"minBountyAmount" >= 0`)
//   minBountyAmount: number;

//   /** Maximum bounty amount (USD). */
//   @Column({ type: 'decimal', precision: 10, scale: 2, default: 10000.00 })
//   @Check(`"maxBountyAmount" >= 0 AND "maxBountyAmount" >= "minBountyAmount"`)
//   maxBountyAmount: number;

//   /** Default bounty currency. */
//   @Column({ length: 3, default: 'USD' })
//   bountyCurrency: string;

//   /** Accepted payment methods (array). */
//   @Column({ type: 'jsonb', default: ['BANK_TRANSFER_YEMEN'] })
//   acceptedPaymentMethods: string[];

//   /** Standard payment terms in days (e.g., 30 days after report acceptance). */
//   @Column({ default: 30 })
//   paymentTermsDays: number;

//   /** Whether auto‑payment is enabled (for approved bounties). */
//   @Column({ default: false })
//   autoPaymentEnabled: boolean;

//   /** Yemeni bank code for institutional payouts. */
//   @Column({ nullable: true, length: 10 })
//   yemeniBankCode: string;

//   /** Hashed Yemeni bank account number. */
//   @Column({ nullable: true, length: 255 })
//   yemeniBankAccountHash: string;

//   /** Overall status of the institution (ACTIVE, SUSPENDED, etc.). */
//   @Column({ default: 'ACTIVE', length: 20 })
//   status: string;

//   /** Counters. */
//   @Column({ default: 0 })
//   totalPrograms: number;

//   @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
//   totalBountiesPaid: number;

//   @Column({ default: 0 })
//   totalReports: number;

//   @Column({ default: 0 })
//   totalYemeniResearchers: number;

//   /** User ID of the creator. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   createdByUserId: string;

//   /** User ID of last modifier. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   lastModifiedByUserId: string;

//   // Relations
//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'verifiedByUserId' })
//   verifiedBy?: User;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'createdByUserId' })
//   createdBy?: User;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'lastModifiedByUserId' })
//   lastModifiedBy?: User;

//   @ManyToOne(() => YemeniBank, { nullable: true })
//   @JoinColumn({ name: 'yemeniBankCode', referencedColumnName: 'bankCode' })
//   yemeniBank?: YemeniBank;
// }

// /**
//  * Members of an institution (staff, security team, etc.).
//  */
// @Entity('institution_members')
// @Unique(['institutionId', 'userId'])
// @Index(['institutionId'])
// @Index(['userId'])
// @Index(['membershipType'])
// export class InstitutionMember extends BaseEntityExtended {
//   @Column({ type: 'uuid' })
//   @Index()
//   institutionId: string;

//   @Column({ type: 'uuid' })
//   @Index()
//   userId: string;

//   /** Membership type (role within the institution). */
//   @Column({ enum: InstitutionMembershipType, default: InstitutionMembershipType.MEMBER })
//   membershipType: InstitutionMembershipType;

//   /** Job title (English). */
//   @Column({ nullable: true, length: 100 })
//   title: string;

//   /** Job title (Arabic). */
//   @Column({ nullable: true, length: 100 })
//   titleArabic: string;

//   /** Department. */
//   @Column({ nullable: true, length: 100 })
//   department: string;

//   /** Granular permissions (may be derived from membershipType). */
//   @Column({ default: false })
//   canManagePrograms: boolean;

//   @Column({ default: false })
//   canManageMembers: boolean;

//   @Column({ default: true })
//   canViewReports: boolean;

//   @Column({ default: false })
//   canTriageReports: boolean;

//   @Column({ default: false })
//   canPayBounties: boolean;

//   @Column({ default: false })
//   canManageSettings: boolean;

//   /** Whether Yemeni approval is required for this membership. */
//   @Column({ default: false })
//   requiresYemeniApproval: boolean;

//   /** Whether Yemeni approval has been granted. */
//   @Column({ default: false })
//   yemeniApproved: boolean;

//   /** User ID of Yemeni approver. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   yemeniApprovedByUserId: string;

//   /** Timestamp of Yemeni approval. */
//   @Column({ type: 'timestamptz', nullable: true })
//   yemeniApprovedAt: Date;

//   /** Membership status (ACTIVE, PENDING, REMOVED). */
//   @Column({ default: 'ACTIVE', length: 20 })
//   membershipStatus: string;

//   /** Hashed invitation token (if invited via email). */
//   @Column({ nullable: true, length: 255 })
//   invitationTokenHash: string;

//   /** Timestamp when invitation was sent. */
//   @Column({ type: 'timestamptz', nullable: true })
//   invitationSentAt: Date;

//   /** Timestamp when invitation was accepted. */
//   @Column({ type: 'timestamptz', nullable: true })
//   invitationAcceptedAt: Date;

//   /** User ID of the inviter. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   invitedByUserId: string;

//   /** Email address to which invitation was sent. */
//   @Column({ nullable: true, length: 255 })
//   invitationEmail: string;

//   /** Timestamp when the member joined (accepted). */
//   @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
//   joinedAt: Date;

//   /** Timestamp when membership was removed. */
//   @Column({ type: 'timestamptz', nullable: true })
//   removedAt: Date;

//   @ManyToOne(() => Institution)
//   @JoinColumn({ name: 'institutionId' })
//   institution: Institution;

//   @ManyToOne(() => User)
//   @JoinColumn({ name: 'userId' })
//   user: User;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'invitedByUserId' })
//   invitedBy?: User;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'yemeniApprovedByUserId' })
//   yemeniApprovedBy?: User;
// }

// // ============================================================================
// // BOUNTY PROGRAMS
// // ============================================================================

// /**
//  * A bug bounty program run by an institution.
//  */
// @Entity('bounty_programs')
// @Index(['institutionId'])
// @Index(['slug'], { unique: true })
// @Index(['programStatus'])
// @Index(['visibility'])
// export class BountyProgram extends BaseEntityExtended {
//   @Column({ type: 'uuid' })
//   @Index()
//   institutionId: string;

//   /** Program name (English). */
//   @Column({ length: 255 })
//   name: string;

//   /** Program name (Arabic). */
//   @Column({ nullable: true, length: 255 })
//   nameArabic: string;

//   /** URL‑friendly slug (unique). */
//   @Column({ unique: true, length: 100 })
//   slug: string;

//   /** Full description (English). */
//   @Column({ type: 'text', nullable: true })
//   description: string;

//   /** Full description (Arabic). */
//   @Column({ type: 'text', nullable: true })
//   descriptionArabic: string;

//   /** Short description (English). */
//   @Column({ type: 'text', nullable: true })
//   shortDescription: string;

//   /** Short description (Arabic). */
//   @Column({ type: 'text', nullable: true })
//   shortDescriptionArabic: string;

//   /** Scope document (English). */
//   @Column({ type: 'text', nullable: true })
//   scopeDocument: string;

//   /** Scope document (Arabic). */
//   @Column({ type: 'text', nullable: true })
//   scopeDocumentArabic: string;

//   /** In‑scope assets (JSON). */
//   @Column({ type: 'jsonb', nullable: true })
//   inScopeAssets: any;

//   /** Out‑of‑scope assets (JSON). */
//   @Column({ type: 'jsonb', nullable: true })
//   outOfScopeAssets: any;

//   /** Rules of engagement (English). */
//   @Column({ type: 'text', nullable: true })
//   rulesOfEngagement: string;

//   /** Rules of engagement (Arabic). */
//   @Column({ type: 'text', nullable: true })
//   rulesOfEngagementArabic: string;

//   /** Testing guidelines (English). */
//   @Column({ type: 'text', nullable: true })
//   testingGuidelines: string;

//   /** Testing guidelines (Arabic). */
//   @Column({ type: 'text', nullable: true })
//   testingGuidelinesArabic: string;

//   /** Prohibited actions (English). */
//   @Column({ type: 'text', nullable: true })
//   prohibitedActions: string;

//   /** Prohibited actions (Arabic). */
//   @Column({ type: 'text', nullable: true })
//   prohibitedActionsArabic: string;

//   /** Legal terms (English). */
//   @Column({ type: 'text', nullable: true })
//   legalTerms: string;

//   /** Legal terms (Arabic). */
//   @Column({ type: 'text', nullable: true })
//   legalTermsArabic: string;

//   /** Whether safe harbor policy is included. */
//   @Column({ default: true })
//   safeHarborPolicy: boolean;

//   /** Whether the program is compliant with Yemeni laws. */
//   @Column({ default: true })
//   yemeniLawsCompliant: boolean;

//   /** Applicable Yemeni laws (array). */
//   @Column({ type: 'jsonb', nullable: true })
//   applicableYemeniLaws: string[];

//   /** Whether Yemeni residency is required for researchers. */
//   @Column({ default: false })
//   requiresYemeniResidency: boolean;

//   /** Whether ministry approval is required. */
//   @Column({ default: false })
//   yemeniMinistryApproval: boolean;

//   /** Reference ID of ministry approval. */
//   @Column({ nullable: true, length: 100 })
//   ministryApprovalReference: string;

//   /** Bounty table (mapping severity to reward amounts). */
//   @Column({ type: 'jsonb', nullable: true })
//   bountyTable: any;

//   /** Default currency for bounties. */
//   @Column({ length: 3, default: 'USD' })
//   currency: string;

//   /** Whether Yemeni Rial is accepted. */
//   @Column({ default: true })
//   acceptYemeniRial: boolean;

//   /** Exchange rate between USD and YER (if applicable). */
//   @Column({ type: 'decimal', precision: 10, scale: 4, nullable: true })
//   @Check(`"rialExchangeRate" > 0`)
//   rialExchangeRate: number;

//   /** Accepted payment methods for this program. */
//   @Column({ type: 'jsonb', default: ['BANK_TRANSFER_YEMEN'] })
//   acceptedPaymentMethods: string[];

//   /** Whether a Yemeni bank account is required for payout. */
//   @Column({ default: true })
//   requireYemeniBankAccount: boolean;

//   /** Whether tax documentation is required. */
//   @Column({ default: false })
//   requireTaxDocument: boolean;

//   /** Threshold above which tax documentation is required (USD). */
//   @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
//   @Check(`"taxDocumentThresholdUsd" >= 0`)
//   taxDocumentThresholdUsd: number;

//   /** Whether anonymous reports are allowed. */
//   @Column({ default: false })
//   allowAnonymousReports: boolean;

//   /** Whether PGP encryption is required for communication. */
//   @Column({ default: false })
//   requirePgpEncryption: boolean;

//   /** Whether VPN use is required. */
//   @Column({ default: false })
//   requireVpn: boolean;

//   /** Whether 2FA is required for researchers. */
//   @Column({ default: true })
//   require2faForResearchers: boolean;

//   /** Whether auto‑triage is enabled (AI‑assisted). */
//   @Column({ default: false })
//   autoTriageEnabled: boolean;

//   /** Current program status. */
//   @Column({ enum: ProgramStatus, default: ProgramStatus.DRAFT })
//   programStatus: ProgramStatus;

//   /** Visibility of the program. */
//   @Column({ enum: ProgramVisibility, default: ProgramVisibility.PRIVATE })
//   visibility: ProgramVisibility;

//   /** Whether the program targets Yemeni students. */
//   @Column({ default: false })
//   targetYemeniStudents: boolean;

//   /** List of targeted Yemeni universities (if any). */
//   @Column({ type: 'jsonb', nullable: true })
//   targetYemeniUniversities: string[];

//   /** List of targeted governorates within Yemen. */
//   @Column({ type: 'jsonb', nullable: true })
//   yemeniGovernorateTarget: string[];

//   /** Program start date. */
//   @Column({ type: 'timestamptz', nullable: true })
//   startDate: Date;

//   /** Program end date (null = ongoing). */
//   @Column({ type: 'timestamptz', nullable: true })
//   endDate: Date;

//   /** Whether to exclude Yemeni holidays from deadlines. */
//   @Column({ default: true })
//   excludeYemeniHolidays: boolean;

//   /** Grace period (days) after a holiday. */
//   @Column({ default: 7 })
//   holidayGracePeriodDays: number;

//   /** Counters. */
//   @Column({ default: 0 })
//   totalReports: number;

//   @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
//   totalBountiesPaid: number;

//   @Column({ nullable: true, length: 20 })
//   averageSeverity: string;

//   @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
//   acceptanceRate: number;

//   @Column({ nullable: true })
//   averageTimeToTriage: number;

//   @Column({ nullable: true })
//   averageTimeToResolution: number;

//   @Column({ default: 0 })
//   totalYemeniResearchers: number;

//   @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
//   totalYemeniBountiesPaid: number;

//   @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
//   yemeniAcceptanceRate: number;

//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   createdByUserId: string;

//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   lastModifiedByUserId: string;

//   @ManyToOne(() => Institution)
//   @JoinColumn({ name: 'institutionId' })
//   institution: Institution;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'createdByUserId' })
//   createdBy?: User;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'lastModifiedByUserId' })
//   lastModifiedBy?: User;
// }


// @Entity('groups')
// export class Group extends BaseEntityExtended {
//   @Column({ length: 255 })
//   name: string;

//   @Column({ type: 'uuid' })
//   institutionId: string;

//   @ManyToOne(() => Institution)
//   @JoinColumn({ name: 'institutionId' })
//   institution: Institution;
// }

// /**
//  * Explicit access grants to a bounty program (for users, groups, or institutions).
//  */
// @Entity('program_access')
// @Index(['programId', 'userId', 'groupId', 'institutionId'])
// @Index(['userId'])
// @Index(['groupId'])
// @Index(['institutionId'])
// export class ProgramAccess extends BaseEntityExtended {
//   @Column({ type: 'uuid' })
//   @Index()
//   programId: string;

//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   userId: string;

//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   groupId: string;

//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   institutionId: string;

//   /** Type of access (VIEW, SUBMIT, REVIEW, MANAGE, OWNER). */
//   @Column({ length: 50 })
//   accessType: string;

//   /** Whether Yemeni approval is required. */
//   @Column({ default: false })
//   requiresYemeniApproval: boolean;

//   /** Whether Yemeni approval has been granted. */
//   @Column({ default: false })
//   yemeniApproved: boolean;

//   /** User ID of Yemeni approver. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   yemeniApprovedBy: string;

//   /** Timestamp of Yemeni approval. */
//   @Column({ type: 'timestamptz', nullable: true })
//   yemeniApprovedAt: Date;

//   /** Timestamp when access was granted. */
//   @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
//   grantedAt: Date;

//   /** User ID of the granter. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   grantedBy: string;

//   /** Reason for granting access. */
//   @Column({ nullable: true, length: 255 })
//   grantReason: string;

//   /** Expiration date. */
//   @Column({ type: 'timestamptz', nullable: true })
//   expiresAt: Date;

//   /** Whether the grant is active. */
//   @Column({ default: true })
//   isActive: boolean;

//   @ManyToOne(() => BountyProgram, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'programId' })
//   program: BountyProgram;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'userId' })
//   user?: User;

//   @ManyToOne(() => Group, { nullable: true })
//   @JoinColumn({ name: 'groupId' })
//   group?: Group;

//   // Note: group and institution relations would need corresponding entities.
// }

// // ============================================================================
// // VULNERABILITY REPORTS
// // ============================================================================

// /**
//  * A vulnerability report submitted by a researcher.
//  */
// @Entity('vulnerability_reports')
// @Index(['reportId'], { unique: true })
// @Index(['reporterId'])
// @Index(['institutionId'])
// @Index(['programId'])
// @Index(['status'])
// @Index(['severity'])
// @Index(['createdAt'])
// export class VulnerabilityReport extends BaseEntityExtended {
//   /** Publicly visible report ID (e.g., 'BUG-2025-0001'). */
//   @Column({ unique: true, length: 50 })
//   reportId: string;

//   /** Internal tracking ID used by the institution. */
//   @Column({ nullable: true, length: 100 })
//   internalId: string;

//   @Column({ type: 'uuid' })
//   @Index()
//   reporterId: string;

//   /** Whether the report is anonymous (reporter identity hidden). */
//   @Column({ default: false })
//   isAnonymous: boolean;

//   /** Whether the reporter allows contact for clarification. */
//   @Column({ default: true })
//   allowContact: boolean;

//   /** Source of submission (web, API, email, etc.). */
//   @Column({ enum: ReportSource, default: ReportSource.WEB })
//   reportSource: ReportSource;

//   @Column({ type: 'uuid' })
//   @Index()
//   institutionId: string;

//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   programId: string;

//   /** Type of asset affected. */
//   @Column({ enum: AssetType })
//   assetType: AssetType;

//   /** Name of the asset (e.g., 'Main Website'). */
//   @Column({ nullable: true, length: 255 })
//   assetName: string;

//   /** URL of the asset. */
//   @Column({ nullable: true, length: 500 })
//   assetUrl: string;

//   /** IP address of the asset (if applicable). */
//   @Column({ type: 'inet', nullable: true })
//   assetIp: string;

//   /** Domain of the asset. */
//   @Column({ length: 253, nullable: true })
//   assetDomain: string;

//   /** Technologies used by the asset (JSON array). */
//   @Column({ type: 'jsonb', nullable: true })
//   assetTechnology: string[];

//   /** Report title (short summary). */
//   @Column({ length: 500 })
//   title: string;

//   /** Type of vulnerability (e.g., 'SQL Injection'). */
//   @Column({ length: 100 })
//   vulnerabilityType: string;

//   /** CWE identifier (if known). */
//   @Column({ nullable: true })
//   cweId: number;

//   /** CVSS vector string. */
//   @Column({ nullable: true, length: 50 })
//   cvssVector: string;

//   /** CVSS score (0-10). */
//   @Column({ type: 'decimal', precision: 3, scale: 1, nullable: true })
//   @Check(`"cvssScore" >= 0 AND "cvssScore" <= 10`)
//   cvssScore: number;

//   /** Severity derived from CVSS. */
//   @Column({ nullable: true, length: 20 })
//   cvssSeverity: string;

//   /** Custom severity assigned by the institution (if different). */
//   @Column({ enum: Severity, default: Severity.MEDIUM })
//   customSeverity: Severity;

//   /** Reason for overriding severity. */
//   @Column({ type: 'text', nullable: true })
//   severityOverrideReason: string;

//   /** Impact description (English). */
//   @Column({ type: 'text', nullable: true })
//   impactDescription: string;

//   /** Attack scenario (English). */
//   @Column({ type: 'text', nullable: true })
//   attackScenario: string;

//   /** Business impact (English). */
//   @Column({ type: 'text', nullable: true })
//   businessImpact: string;

//   /** Technical impact (English). */
//   @Column({ type: 'text', nullable: true })
//   technicalImpact: string;

//   /** Number of affected users (as string, e.g., '100-1000'). */
//   @Column({ nullable: true, length: 50 })
//   affectedUsersCount: string;

//   /** Step‑by‑step reproduction steps. */
//   @Column({ type: 'text' })
//   stepsToReproduce: string;

//   /** Proof of concept description. */
//   @Column({ type: 'text', nullable: true })
//   pocDescription: string;

//   /** URLs to screenshots (simple array). */
//   @Column('simple-array', { nullable: true })
//   screenshotsUrls: string[];

//   /** URL to a video PoC. */
//   @Column({ nullable: true, length: 500 })
//   videoUrl: string;

//   /** Suggested fix (if known). */
//   @Column({ type: 'text', nullable: true })
//   suggestedFix: string;

//   /** External references (URLs). */
//   @Column('simple-array', { nullable: true })
//   references: string[];

//   /** Current status of the report. */
//   @Column({ enum: ReportStatus, default: ReportStatus.NEW })
//   status: ReportStatus;

//   /** User ID of the assigned triager/reviewer. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   assignedToUserId: string;

//   /** User ID of the triager who first triaged. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   triagedByUserId: string;

//   /** Triage priority (e.g., HIGH, MEDIUM, LOW). */
//   @Column({ default: 'MEDIUM', length: 20 })
//   triagePriority: string;

//   /** Timestamp of triage. */
//   @Column({ type: 'timestamptz', nullable: true })
//   triagedAt: Date;

//   /** Timestamp of resolution (fix confirmed). */
//   @Column({ type: 'timestamptz', nullable: true })
//   resolvedAt: Date;

//   /** Timestamp of closure. */
//   @Column({ type: 'timestamptz', nullable: true })
//   closedAt: Date;

//   /** Disclosure status. */
//   @Column({ enum: DisclosureStatus, default: DisclosureStatus.PRIVATE })
//   disclosureStatus: DisclosureStatus;

//   /** Planned disclosure date (if coordinated). */
//   @Column({ type: 'timestamptz', nullable: true })
//   plannedDisclosureDate: Date;

//   /** Notes about disclosure. */
//   @Column({ type: 'text', nullable: true })
//   disclosureNotes: string;

//   /** Counters. */
//   @Column({ default: 0 })
//   viewCount: number;

//   @Column({ default: 0 })
//   commentCount: number;

//   @Column({ default: 0 })
//   attachmentCount: number;

//   /** Timestamp of last view. */
//   @Column({ type: 'timestamptz', nullable: true })
//   lastViewedAt: Date;

//   /** Whether the report contains sensitive data. */
//   @Column({ default: false })
//   isSensitive: boolean;

//   /** Sensitivity level. */
//   @Column({ enum: SensitivityLevel, default: SensitivityLevel.NORMAL })
//   sensitivityLevel: SensitivityLevel;

//   /** Reason for classification. */
//   @Column({ type: 'text', nullable: true })
//   classificationReason: string;

//   /** Whether the report contains Yemeni data (for compliance). */
//   @Column({ default: false })
//   containsYemeniData: boolean;

//   /** Types of Yemeni data involved (e.g., ['NATIONAL_ID', 'BANK_ACCOUNT']). */
//   @Column('simple-array', { nullable: true })
//   yemeniDataTypes: string[];

//   /** Whether Yemeni approval is required for this report. */
//   @Column({ default: false })
//   requiresYemeniApproval: boolean;

//   /** Whether Yemeni approval has been granted. */
//   @Column({ default: false })
//   yemeniApproved: boolean;

//   /** User ID of Yemeni approver. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   yemeniApprovedByUserId: string;

//   /** Timestamp of Yemeni approval. */
//   @Column({ type: 'timestamptz', nullable: true })
//   yemeniApprovedAt: Date;

//   /** ID of the report this is a duplicate of. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   duplicateOfReportId: string;

//   /** Number of duplicates. */
//   @Column({ default: 0 })
//   duplicateCount: number;

//   /** Validation score (e.g., from community voting). */
//   @Column({ default: 0 })
//   validationScore: number;

//   /** Whether the report has been validated. */
//   @Column({ default: false })
//   isValidated: boolean;

//   /** User ID of the validator. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   validatedByUserId: string;

//   /** User ID of last modifier. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   lastModifiedByUserId: string;

//   // Relations
//   @ManyToOne(() => User)
//   @JoinColumn({ name: 'reporterId' })
//   reporter: User;

//   @ManyToOne(() => Institution)
//   @JoinColumn({ name: 'institutionId' })
//   institution: Institution;

//   @ManyToOne(() => BountyProgram)
//   @JoinColumn({ name: 'programId' })
//   program: BountyProgram;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'assignedToUserId' })
//   assignedTo?: User;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'triagedByUserId' })
//   triagedBy?: User;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'yemeniApprovedByUserId' })
//   yemeniApprovedBy?: User;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'validatedByUserId' })
//   validatedBy?: User;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'lastModifiedByUserId' })
//   lastModifiedBy?: User;

//   @ManyToOne(() => VulnerabilityReport, { nullable: true })
//   @JoinColumn({ name: 'duplicateOfReportId' })
//   duplicateOf?: VulnerabilityReport;
// }

// /**
//  * Comments on vulnerability reports (public, internal, admin-only).
//  */
// @Entity('report_comments')
// @Index(['reportId'])
// @Index(['userId'])
// @Index(['parentCommentId'])
// export class ReportComment extends BaseEntityExtended {
//   @Column({ type: 'uuid' })
//   @Index()
//   reportId: string;

//   @Column({ type: 'uuid' })
//   @Index()
//   userId: string;

//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   parentCommentId: string;

//   /** Comment content (plain text or markdown). */
//   @Column({ type: 'text' })
//   content: string;

//   /** Rendered HTML version (if markdown). */
//   @Column({ type: 'text', nullable: true })
//   contentHtml: string;

//   /** Visibility of the comment. */
//   @Column({ enum: CommentType, default: CommentType.PUBLIC })
//   commentType: CommentType;

//   /** Whether the content is markdown. */
//   @Column({ default: true })
//   isMarkdown: boolean;

//   /** Attachments (JSON array). */
//   @Column({ type: 'jsonb', nullable: true })
//   attachments: any;

//   /** Mentioned users (IDs). */
//   @Column({ type: 'jsonb', nullable: true })
//   mentionedUsers: string[];

//   /** Mentioned teams/groups (IDs). */
//   @Column({ type: 'jsonb', nullable: true })
//   mentionedTeams: string[];

//   /** Moderation status. */
//   @Column({ enum: ModerationStatus, default: ModerationStatus.APPROVED })
//   moderationStatus: ModerationStatus;

//   /** User ID of moderator. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   moderatedByUserId: string;

//   /** Timestamp of moderation. */
//   @Column({ type: 'timestamptz', nullable: true })
//   moderatedAt: Date;

//   /** Reason for moderation action. */
//   @Column({ type: 'text', nullable: true })
//   moderationReason: string;

//   /** Whether the comment has been edited. */
//   @Column({ default: false })
//   edited: boolean;

//   /** Edit history (JSON array). */
//   @Column({ type: 'jsonb', nullable: true })
//   editHistory: any;

//   /** Reason for last edit. */
//   @Column({ length: 200, nullable: true })
//   editReason: string;

//   /** Timestamp of last edit. */
//   @Column({ type: 'timestamptz', nullable: true })
//   lastEditedAt: Date;

//   /** Reactions (e.g., { like: 5, thumbsUp: 2 }). */
//   @Column({ type: 'jsonb', default: {} })
//   reactions: any;

//   /** Whether the comment contains Yemeni data (compliance). */
//   @Column({ default: false })
//   containsYemeniData: boolean;

//   /** Whether Yemeni review is required. */
//   @Column({ default: false })
//   requiresYemeniReview: boolean;

//   /** Whether Yemeni review has been performed. */
//   @Column({ default: false })
//   yemeniReviewed: boolean;

//   @ManyToOne(() => VulnerabilityReport, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'reportId' })
//   report: VulnerabilityReport;

//   @ManyToOne(() => User)
//   @JoinColumn({ name: 'userId' })
//   user: User;

//   @ManyToOne(() => ReportComment, { nullable: true, onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'parentCommentId' })
//   parent: ReportComment;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'moderatedByUserId' })
//   moderatedBy?: User;
// }

// /**
//  * File attachments for reports and comments.
//  */
// @Entity('report_attachments')
// @Index(['reportId'])
// @Index(['commentId'])
// @Index(['uploadedByUserId'])
// export class ReportAttachment extends BaseEntityExtended {
//   @Column({ type: 'uuid' })
//   @Index()
//   reportId: string;

//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   commentId: string;

//   /** Name of the file in storage. */
//   @Column({ length: 500 })
//   fileName: string;

//   /** Original filename as uploaded. */
//   @Column({ length: 500 })
//   originalName: string;

//   /** File size in bytes. */
//   @Column({ type: 'bigint' })
//   fileSizeBytes: number;

//   /** MIME type. */
//   @Column({ nullable: true, length: 100 })
//   mimeType: string;

//   /** File extension. */
//   @Column({ length: 50, nullable: true })
//   fileExtension: string;

//   /** Storage provider (e.g., 'S3', 'LOCAL'). */
//   @Column({ length: 50, default: 'S3' })
//   storageProvider: string;

//   /** Storage bucket/container. */
//   @Column({ length: 255, nullable: true })
//   storageBucket: string;

//   /** Storage key (path). */
//   @Column({ length: 500 })
//   storageKey: string;

//   /** Storage region. */
//   @Column({ length: 50, nullable: true })
//   storageRegion: string;

//   /** Public URL (if applicable). */
//   @Column({ type: 'text', nullable: true })
//   storageUrl: string;

//   /** Expiration timestamp for signed URLs. */
//   @Column({ type: 'timestamptz', nullable: true })
//   storageUrlExpiresAt: Date;

//   /** SHA‑256 hash of file content. */
//   @Column({ length: 64 })
//   hashSha256: string;

//   /** MD5 hash (optional). */
//   @Column({ length: 32, nullable: true })
//   hashMd5: string;

//   /** Whether malware scan was performed. */
//   @Column({ default: false })
//   isMalwareScanned: boolean;

//   /** Result of malware scan (CLEAN, INFECTED, etc.). */
//   @Column({ nullable: true, length: 50 })
//   malwareScanResult: string;

//   /** Timestamp of malware scan. */
//   @Column({ type: 'timestamptz', nullable: true })
//   malwareScanDate: Date;

//   /** VirusTotal report (if integrated). */
//   @Column({ type: 'jsonb', nullable: true })
//   virusTotalReport: any;

//   /** Whether the file contains PII. */
//   @Column({ default: false })
//   containsPii: boolean;

//   /** Types of PII detected. */
//   @Column({ type: 'jsonb', nullable: true })
//   piiTypes: string[];

//   /** Whether the file contains secrets (API keys, passwords). */
//   @Column({ default: false })
//   containsSecrets: boolean;

//   /** Types of secrets detected. */
//   @Column({ type: 'jsonb', nullable: true })
//   secretTypes: string[];

//   /** Whether the file contains Yemeni data. */
//   @Column({ default: false })
//   containsYemeniData: boolean;

//   /** Types of Yemeni data. */
//   @Column({ type: 'jsonb', nullable: true })
//   yemeniDataTypes: string[];

//   /** Whether Yemeni approval is required for this attachment. */
//   @Column({ default: false })
//   requiresYemeniApproval: boolean;

//   /** Access level of the attachment. */
//   @Column({ enum: AttachmentAccessLevel, default: AttachmentAccessLevel.PRIVATE })
//   accessLevel: AttachmentAccessLevel;

//   @Column({ type: 'uuid' })
//   @Index()
//   uploadedByUserId: string;

//   /** Timestamp of upload. */
//   @Column({ type: 'timestamptz' })
//   uploadedAt: Date;

//   /** Optional description. */
//   @Column({ type: 'text', nullable: true })
//   description: string;

//   /** Soft delete flag. */
//   @Column({ default: false })
//   isDeleted: boolean;


//   @Check(`("reportId" IS NOT NULL AND "commentId" IS NULL) OR ("reportId" IS NULL AND "commentId" IS NOT NULL)`)
//   @ManyToOne(() => VulnerabilityReport, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'reportId' })
//   report: VulnerabilityReport;

//   @ManyToOne(() => ReportComment, { onDelete: 'CASCADE', nullable: true })
//   @JoinColumn({ name: 'commentId' })
//   comment: ReportComment;

//   @ManyToOne(() => User)
//   @JoinColumn({ name: 'uploadedByUserId' })
//   uploadedBy: User;
// }

// // ============================================================================
// // BOUNTIES & PAYMENTS
// // ============================================================================

// /**
//  * Bounty awarded for a vulnerability report.
//  */
// @Entity('bounties')
// @Index(['reportId'], { unique: true })
// @Index(['bountyStatus'])
// @Index(['approvedByUserId'])
// export class Bounty extends BaseEntityExtended {
//   @Column({ type: 'uuid' })
//   @Index()
//   reportId: string;

//   /** Base bounty amount (USD). */
//   @Column({ type: 'decimal', precision: 15, scale: 2 })
//   @Check(`"baseAmount" >= 0`)
//   baseAmount: number;

//   /** Bonus amount (USD). */
//   @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
//   @Check(`"bonusAmount" >= 0`)
//   bonusAmount: number;

//   /** Total amount (base + bonus), generated column. */
//   @Column({ type: 'decimal', precision: 15, scale: 2, generatedType: 'STORED', asExpression: 'base_amount + bonus_amount' })
//   totalAmount: number;

//   /** Currency of the bounty (usually USD). */
//   @Column({ length: 3, default: 'USD' })
//   currency: string;

//   /** Amount in Yemeni Rial (if applicable). */
//   @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
//   yemeniRialAmount: number;

//   /** Exchange rate used for conversion. */
//   @Column({ type: 'decimal', precision: 10, scale: 4, nullable: true })
//   exchangeRate: number;

//   /** Date of exchange rate. */
//   @Column({ type: 'date', nullable: true })
//   exchangeRateDate: Date;

//   /** Status of the bounty. */
//   @Column({ enum: BountyStatus, default: BountyStatus.PENDING })
//   bountyStatus: BountyStatus;

//   /** User ID who approved the bounty. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   approvedByUserId: string;

//   /** Timestamp of approval. */
//   @Column({ type: 'timestamptz', nullable: true })
//   approvedAt: Date;

//   /** Approval notes. */
//   @Column({ type: 'text', nullable: true })
//   approvalNotes: string;

//   /** Whether Yemeni compliance approval has been obtained. */
//   @Column({ default: false })
//   yemeniComplianceApproved: boolean;

//   /** User ID of Yemeni compliance officer. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   yemeniComplianceOfficerId: string;

//   /** Timestamp of Yemeni compliance approval. */
//   @Column({ type: 'timestamptz', nullable: true })
//   yemeniComplianceApprovedAt: Date;

//   /** Notes from Yemeni compliance. */
//   @Column({ type: 'text', nullable: true })
//   yemeniComplianceNotes: string;

//   /** User ID who rejected the bounty. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   rejectedByUserId: string;

//   /** Timestamp of rejection. */
//   @Column({ type: 'timestamptz', nullable: true })
//   rejectedAt: Date;

//   /** Reason for rejection. */
//   @Column({ type: 'text', nullable: true })
//   rejectionReason: string;

//   /** Payment method used. */
//   @Column({ nullable: true, length: 50 })
//   paymentMethod: string;

//   /** Payment reference (e.g., transaction ID). */
//   @Column({ nullable: true, length: 255 })
//   paymentReference: string;

//   /** User ID who processed the payment. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   paidByUserId: string;

//   /** Timestamp of payment. */
//   @Column({ type: 'timestamptz', nullable: true })
//   paidAt: Date;

//   /** URL to payment proof document. */
//   @Column({ nullable: true, length: 500 })
//   paymentProofUrl: string;

//   /** Transaction ID from payment provider. */
//   @Column({ nullable: true, length: 255 })
//   transactionId: string;

//   @OneToOne(() => VulnerabilityReport)
//   @JoinColumn({ name: 'reportId' })
//   report: VulnerabilityReport;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'approvedByUserId' })
//   approver?: User;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'yemeniComplianceOfficerId' })
//   complianceOfficer?: User;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'paidByUserId' })
//   payer?: User;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'rejectedByUserId' })
//   rejecter?: User;
// }

// /**
//  * Detailed payment transaction for a bounty.
//  */
// @Entity('bounty_payments')
// @Index(['bountyId'])
// @Index(['hackerId'])
// @Index(['institutionId'])
// @Index(['paymentStatus'])
// export class BountyPayment extends BaseEntityExtended {
//   @Column({ type: 'uuid' })
//   @Index()
//   bountyId: string;

//   @Column({ type: 'uuid' })
//   @Index()
//   hackerId: string;

//   @Column({ type: 'uuid' })
//   @Index()
//   institutionId: string;

//   /** Requested amount (in requestedCurrency). */
//   @Column({ type: 'decimal', precision: 15, scale: 2 })
//   @Check(`"requestedAmount" >= 0`)
//   requestedAmount: number;

//   /** Currency of requested amount. */
//   @Column({ length: 3, default: 'USD' })
//   requestedCurrency: string;

//   /** Approved amount (in approvedCurrency). */
//   @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
//   @Check(`"approvedAmount" >= 0`)
//   approvedAmount: number;

//   /** Amount actually paid (in paidCurrency). */
//   @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
//   @Check(`"paidAmount" >= 0`)
//   paidAmount: number;

//   /** Exchange rate used for conversion to YER (if applicable). */
//   @Column({ type: 'decimal', precision: 10, scale: 4, nullable: true })
//   @Check(`"exchangeRate" > 0`)
//   exchangeRate: number;

//   /** Amount in Yemeni Rial (if paid in YER). */
//   @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
//   yemeniRialAmount: number;

//   /** Date of exchange rate. */
//   @Column({ type: 'date', nullable: true })
//   exchangeRateDate: Date;

//   /** Provider of exchange rate. */
//   @Column({ nullable: true, length: 50 })
//   exchangeRateProvider: string;

//   /** Payment method used. */
//   @Column({ length: 50 })
//   paymentMethod: string;

//   /** Payment provider (e.g., BANK_YEMEN, WESTERN_UNION). */
//   @Column({ nullable: true, length: 50 })
//   paymentProvider: string;

//   /** Yemeni bank transaction reference. */
//   @Column({ nullable: true, length: 255 })
//   yemeniBankTransactionRef: string;

//   /** Central Bank of Yemen reference (if reported). */
//   @Column({ nullable: true, length: 255 })
//   yemeniCentralBankRef: string;

//   /** Hashed Western Union MTCN. */
//   @Column({ nullable: true, length: 255 })
//   westernUnionMtcnHash: string;

//   /** Whether Yemeni tax was deducted. */
//   @Column({ default: false })
//   yemeniTaxDeducted: boolean;

//   /** Tax amount deducted. */
//   @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
//   @Check(`"taxAmount" >= 0`)
//   taxAmount: number;

//   /** Tax percentage applied. */
//   @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
//   @Check(`"taxPercentage" >= 0 AND "taxPercentage" <= 100`)
//   taxPercentage: number;

//   /** URL to tax certificate. */
//   @Column({ nullable: true, length: 500 })
//   taxCertificateUrl: string;

//   /** Whether Central Bank approval was obtained. */
//   @Column({ default: false })
//   centralBankApprovalObtained: boolean;

//   /** Central Bank approval reference. */
//   @Column({ nullable: true, length: 100 })
//   centralBankApprovalRef: string;

//   /** Whether the payment was reported to Yemeni authorities. */
//   @Column({ default: false })
//   reportedToYemeniAuthorities: boolean;

//   /** ID of the regulatory report (if applicable). */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   regulatoryReportId: string;

//   /** Results of compliance checks. */
//   @Column({ nullable: true })
//   yemeniSanctionsCheckPassed: boolean;

//   @Column({ nullable: true })
//   yemeniPepCheckPassed: boolean;

//   @Column({ nullable: true })
//   yemeniAmlCheckPassed: boolean;

//   /** Payment transaction status. */
//   @Column({ enum: PaymentTransactionStatus, default: PaymentTransactionStatus.DRAFT })
//   paymentStatus: PaymentTransactionStatus;

//   /** Reason for hold (if status = ON_HOLD). */
//   @Column({ type: 'text', nullable: true })
//   yemeniHoldReason: string;

//   /** Yemeni compliance notes. */
//   @Column({ type: 'text', nullable: true })
//   yemeniComplianceNotes: string;

//   /** Timestamps. */
//   @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
//   requestedAt: Date;

//   @Column({ type: 'timestamptz', nullable: true })
//   yemeniComplianceCheckAt: Date;

//   @Column({ type: 'timestamptz', nullable: true })
//   approvedAt: Date;

//   @Column({ type: 'timestamptz', nullable: true })
//   processedAt: Date;

//   @Column({ type: 'timestamptz', nullable: true })
//   completedAt: Date;

//   /** Number of Yemeni business days taken. */
//   @Column({ nullable: true })
//   yemeniBusinessDaysTaken: number;

//   /** Internal notes. */
//   @Column({ type: 'text', nullable: true })
//   internalNotes: string;

//   /** Notes for the hacker. */
//   @Column({ type: 'text', nullable: true })
//   hackerNotes: string;

//   /** User ID of compliance officer handling this payment. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   yemeniComplianceOfficerId: string;

//   /** User ID of auditor. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   yemeniAuditorId: string;

//   @ManyToOne(() => Bounty)
//   @JoinColumn({ name: 'bountyId' })
//   bounty: Bounty;

//   @ManyToOne(() => User)
//   @JoinColumn({ name: 'hackerId' })
//   hacker: User;

//   @ManyToOne(() => Institution)
//   @JoinColumn({ name: 'institutionId' })
//   institution: Institution;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'yemeniComplianceOfficerId' })
//   complianceOfficer?: User;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'yemeniAuditorId' })
//   auditor?: User;

//   @ManyToOne(() => YemeniRegulatoryReport, { nullable: true })
//   @JoinColumn({ name: 'regulatoryReportId' })
//   regulatoryReport?: YemeniRegulatoryReport;
// }

// // ============================================================================
// // AUDIT & SECURITY MONITORING TABLES
// // ============================================================================

// /**
//  * Immutable audit log with hash chaining for integrity.
//  */
// @Entity('audit_logs')
// @Index(['entityType', 'entityId'])
// @Index(['userId'])
// @Index(['logDate'])
// @Index(['blockNumber'], { unique: true })
// export class AuditLog {
//   @PrimaryGeneratedColumn('uuid')
//   id: string;

//   /** SHA‑256 hash of this log entry (for integrity). */
//   @Column({ length: 64 })
//   logHash: string;

//   /** Hash of the previous log entry (to form a chain). */
//   @Column({ length: 64, nullable: true })
//   previousLogHash: string;

//   /** Sequential block number (for ordering). */
//   @Column({ type: 'bigint' })
//   blockNumber: number;

//   /** Action performed (e.g., 'CREATE', 'UPDATE'). */
//   @Column({ length: 50 })
//   action: string;

//   /** Action type (e.g., 'REPORT_CREATE'). */
//   @Column({ length: 50 })
//   actionType: string;

//   /** Type of entity affected. */
//   @Column({ length: 50 })
//   entityType: string;

//   /** ID of the entity. */
//   @Column({ type: 'uuid' })
//   entityId: string;

//   /** User ID who performed the action. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   userId: string;

//   /** IP address of the user. */
//   @Column({ type: 'inet', nullable: true })
//   userIp: string;

//   /** User agent of the user. */
//   @Column({ type: 'text', nullable: true })
//   userAgent: string;

//   /** Session ID. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   sessionId: string;

//   /** Path/resource accessed. */
//   @Column({ nullable: true, length: 255 })
//   resourcePath: string;

//   /** HTTP method. */
//   @Column({ nullable: true, length: 10 })
//   httpMethod: string;

//   /** Hash of old values (if update). */
//   @Column({ length: 64, nullable: true })
//   oldValuesHash: string;

//   /** Hash of new values. */
//   @Column({ length: 64, nullable: true })
//   newValuesHash: string;

//   /** Hash of diff between old and new. */
//   @Column({ length: 64, nullable: true })
//   diffHash: string;

//   /** Request ID for tracing. */
//   @Column({ nullable: true, length: 100 })
//   requestId: string;

//   /** HTTP response status. */
//   @Column({ nullable: true })
//   responseStatus: number;

//   /** Response time in milliseconds. */
//   @Column({ nullable: true })
//   responseTimeMs: number;

//   /** Security level of the action. */
//   @Column({ default: 'LOW', length: 20 })
//   securityLevel: string;

//   /** Whether this audit log requires Yemeni audit. */
//   @Column({ default: false })
//   requiresYemeniAudit: boolean;

//   /** Reference for Yemeni audit. */
//   @Column({ nullable: true, length: 100 })
//   yemeniAuditReference: string;

//   @CreateDateColumn({ type: 'timestamptz' })
//   createdAt: Date;

//   /** Nanoseconds for high‑precision ordering. */
//   @Column({ type: 'int' })
//   createdAtNanos: number;

//   /** Date part for partitioning/indexing. */
//   @Column({ type: 'date' })
//   logDate: Date;

//   @Column({ type: 'jsonb', nullable: true })
//   oldValues: any;

//   @Column({ type: 'jsonb', nullable: true })
//   newValues: any;
// }

// /**
//  * Security events (suspicious activities, anomalies, etc.).
//  */
// @Entity('security_events')
// @Index(['eventType'])
// @Index(['eventCategory'])
// @Index(['severity'])
// @Index(['userId'])
// @Index(['status'])
// @Index(['createdAt'])
// export class SecurityEvent extends BaseEntityExtended {
//   /** Type of event (e.g., 'BRUTE_FORCE', 'UNAUTHORIZED_ACCESS'). */
//   @Column({ length: 100 })
//   eventType: string;

//   /** Category of the event. */
//   @Column({ enum: SecurityEventCategory })
//   eventCategory: SecurityEventCategory;

//   /** Subtype (more specific). */
//   @Column({ nullable: true, length: 100 })
//   eventSubtype: string;

//   /** Severity level. */
//   @Column({ enum: SecurityEventSeverity, default: SecurityEventSeverity.MEDIUM })
//   severity: SecurityEventSeverity;

//   /** Confidence score (0-1) that this is a true positive. */
//   @Column({ type: 'decimal', precision: 3, scale: 2, default: 1.00 })
//   @Check(`"confidenceScore" >= 0 AND "confidenceScore" <= 1`)
//   confidenceScore: number;

//   /** Source IP address. */
//   @Column({ type: 'inet', nullable: true })
//   sourceIp: string;

//   /** Source country code. */
//   @Column({ length: 2, nullable: true })
//   sourceCountry: string;

//   /** Source user agent. */
//   @Column({ type: 'text', nullable: true })
//   sourceUserAgent: string;

//   /** User ID involved (if any). */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   userId: string;

//   /** Session ID involved. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   sessionId: string;

//   /** Resource affected. */
//   @Column({ nullable: true, length: 255 })
//   affectedResource: string;

//   /** Endpoint affected. */
//   @Column({ nullable: true, length: 255 })
//   affectedEndpoint: string;

//   /** Type of entity affected. */
//   @Column({ nullable: true, length: 50 })
//   affectedEntityType: string;

//   /** ID of entity affected. */
//   @Column({ type: 'uuid', nullable: true })
//   affectedEntityId: string;

//   /** Description of the event. */
//   @Column({ type: 'text', nullable: true })
//   description: string;

//   /** Raw event data (e.g., from detection system). */
//   @Column({ type: 'jsonb', nullable: true })
//   rawEvent: any;

//   /** Normalized event data. */
//   @Column({ type: 'jsonb', nullable: true })
//   normalizedEvent: any;

//   /** Indicators of compromise (JSON). */
//   @Column({ type: 'jsonb', nullable: true })
//   indicatorsOfCompromise: any;

//   /** Whether the event involves Yemeni data. */
//   @Column({ default: false })
//   involvesYemeniData: boolean;

//   /** Whether Yemeni reporting is required. */
//   @Column({ default: false })
//   requiresYemeniReporting: boolean;

//   /** Whether a report has been submitted to Yemeni authorities. */
//   @Column({ default: false })
//   yemeniReportSubmitted: boolean;

//   /** Action taken (e.g., 'BLOCKED', 'NOTIFIED'). */
//   @Column({ nullable: true, length: 255 })
//   actionTaken: string;

//   /** Whether an automated response was triggered. */
//   @Column({ default: false })
//   automatedResponse: boolean;

//   /** Details of the response. */
//   @Column({ type: 'jsonb', nullable: true })
//   responseDetails: any;

//   /** Status of the event investigation. */
//   @Column({ enum: SecurityEventStatus, default: SecurityEventStatus.OPEN })
//   status: SecurityEventStatus;

//   /** Timestamp of resolution. */
//   @Column({ type: 'timestamptz', nullable: true })
//   resolvedAt: Date;

//   /** User ID of resolver. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   resolvedByUserId: string;

//   /** Resolution notes. */
//   @Column({ type: 'text', nullable: true })
//   resolutionNotes: string;

//   /** Whether an alert was sent. */
//   @Column({ default: false })
//   alertSent: boolean;

//   /** Timestamp when alert was sent. */
//   @Column({ type: 'timestamptz', nullable: true })
//   alertSentAt: Date;

//   /** Channels through which alert was sent. */
//   @Column({ type: 'jsonb', nullable: true })
//   alertChannels: string[];

//   /** Recipients of the alert. */
//   @Column({ type: 'jsonb', nullable: true })
//   alertRecipients: string[];

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'userId' })
//   user?: User;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'resolvedByUserId' })
//   resolvedBy?: User;
// }

// /**
//  * Anomaly detection rules (used by security monitoring).
//  */
// @Entity('anomaly_rules')
// @Index(['ruleName'])
// @Index(['ruleType'])
// @Index(['isActive'])
// export class AnomalyRule extends BaseEntityExtended {
//   /** Rule name (English). */
//   @Column({ length: 255 })
//   ruleName: string;

//   /** Rule name (Arabic). */
//   @Column({ nullable: true, length: 255 })
//   ruleNameArabic: string;

//   /** Description (English). */
//   @Column({ type: 'text', nullable: true })
//   ruleDescription: string;

//   /** Description (Arabic). */
//   @Column({ type: 'text', nullable: true })
//   ruleDescriptionArabic: string;

//   /** Type of rule. */
//   @Column({ enum: AnomalyRuleType })
//   ruleType: AnomalyRuleType;

//   /** Conditions (JSON) – depends on rule type. */
//   @Column({ type: 'jsonb' })
//   conditions: any;

//   /** Time window for evaluation (PostgreSQL interval string, e.g., '1 hour'). */
//   @Column({ type: 'interval', nullable: true })
//   timeWindow: string;

//   /** Whether rule applies only to Yemeni users/data. */
//   @Column({ default: false })
//   appliesToYemeniOnly: boolean;

//   /** List of governorates to which this rule applies. */
//   @Column({ type: 'jsonb', nullable: true })
//   yemeniGovernorates: string[];

//   /** List of institution types to which this rule applies. */
//   @Column({ type: 'jsonb', nullable: true })
//   yemeniInstitutionTypes: string[];

//   /** Actions to take when rule triggers (JSON). */
//   @Column({ type: 'jsonb' })
//   actions: any;

//   /** Severity of events generated by this rule. */
//   @Column({ enum: SecurityEventSeverity, default: SecurityEventSeverity.MEDIUM })
//   severity: SecurityEventSeverity;

//   /** Whether the rule is active. */
//   @Column({ default: true })
//   isActive: boolean;

//   /** Whether this is a built‑in system rule. */
//   @Column({ default: false })
//   isSystemRule: boolean;

//   /** Number of times the rule has triggered. */
//   @Column({ default: 0 })
//   triggerCount: number;

//   /** Last trigger timestamp. */
//   @Column({ type: 'timestamptz', nullable: true })
//   lastTriggeredAt: Date;

//   /** Number of false positives. */
//   @Column({ default: 0 })
//   falsePositiveCount: number;

//   /** Number of true positives. */
//   @Column({ default: 0 })
//   truePositiveCount: number;

//   /** Reference to Yemeni regulation. */
//   @Column({ nullable: true, length: 100 })
//   yemeniRegulationReference: string;

//   /** Whether Yemeni approval is required for this rule. */
//   @Column({ default: false })
//   requiresYemeniApproval: boolean;

//   /** Whether Yemeni approval has been granted. */
//   @Column({ default: false })
//   yemeniApproved: boolean;

//   /** User ID of rule creator. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   createdByUserId: string;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'createdByUserId' })
//   createdBy?: User;
// }

// // ============================================================================
// // NOTIFICATION SYSTEM TABLES
// // ============================================================================

// /**
//  * Templates for notifications (multi‑language, multi‑channel).
//  */
// @Entity('notification_templates')
// @Index(['templateKey'], { unique: true })
// export class NotificationTemplate extends BaseEntityExtended {
//   /** Unique template key (e.g., 'WELCOME_EMAIL'). */
//   @Column({ unique: true, length: 100 })
//   templateKey: string;

//   /** Template name (English). */
//   @Column({ length: 255 })
//   templateName: string;

//   /** Template name (Arabic). */
//   @Column({ nullable: true, length: 255 })
//   templateNameArabic: string;

//   /** Description (English). */
//   @Column({ type: 'text', nullable: true })
//   description: string;

//   /** Description (Arabic). */
//   @Column({ type: 'text', nullable: true })
//   descriptionArabic: string;

//   /** Subject template (for email). */
//   @Column({ type: 'text', nullable: true })
//   subjectTemplate: string;

//   /** Subject template (Arabic). */
//   @Column({ type: 'text', nullable: true })
//   subjectTemplateArabic: string;

//   /** Body template (plain text). */
//   @Column({ type: 'text' })
//   bodyTemplate: string;

//   /** Body template (Arabic plain text). */
//   @Column({ type: 'text', nullable: true })
//   bodyTemplateArabic: string;

//   /** Body template (HTML). */
//   @Column({ type: 'text', nullable: true })
//   bodyHtmlTemplate: string;

//   /** Body template (Arabic HTML). */
//   @Column({ type: 'text', nullable: true })
//   bodyHtmlTemplateArabic: string;

//   /** Channels supported by this template. */
//   @Column('simple-array')
//   channels: NotificationChannel[];

//   /** Category of the notification (e.g., 'SECURITY', 'MARKETING'). */
//   @Column({ nullable: true, length: 50 })
//   category: string;

//   /** Whether the template is active. */
//   @Column({ default: true })
//   isActive: boolean;

//   /** Version number. */
//   @Column({ default: 1 })
//   version: number;
// }

// /**
//  * Outbound notification messages (for tracking delivery).
//  */
// @Entity('notification_messages')
// @Index(['userId'])
// @Index(['status'])
// @Index(['createdAt'])
// export class NotificationMessage extends BaseEntityExtended {
//   /** Target user (null for system‑wide). */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   userId: string;

//   /** Channel used. */
//   @Column({ enum: NotificationChannel })
//   channel: NotificationChannel;

//   /** Recipient address (email, phone, etc.). */
//   @Column({ nullable: true, length: 255 })
//   recipient: string;

//   /** Subject (if email). */
//   @Column({ nullable: true, length: 255 })
//   subject: string;

//   /** Content (plain text). */
//   @Column({ type: 'text', nullable: true })
//   content: string;

//   /** Content (HTML). */
//   @Column({ type: 'text', nullable: true })
//   htmlContent: string;

//   /** Data used to render the template (JSON). */
//   @Column({ type: 'jsonb', nullable: true })
//   data: any;

//   /** Metadata (provider, etc.). */
//   @Column({ type: 'jsonb', nullable: true })
//   metadata: any;

//   /** Delivery status (PENDING, SENT, DELIVERED, FAILED). */
//   @Column({ default: 'PENDING', length: 20 })
//   status: string;

//   /** Provider's message ID. */
//   @Column({ nullable: true, length: 255 })
//   providerMessageId: string;

//   /** Timestamp when sent. */
//   @Column({ type: 'timestamptz', nullable: true })
//   sentAt: Date;

//   /** Timestamp when delivered. */
//   @Column({ type: 'timestamptz', nullable: true })
//   deliveredAt: Date;

//   /** Timestamp when opened (if tracked). */
//   @Column({ type: 'timestamptz', nullable: true })
//   openedAt: Date;

//   /** Error message if failed. */
//   @Column({ type: 'text', nullable: true })
//   error: string;

//   /** Retry count. */
//   @Column({ default: 0 })
//   retryCount: number;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'userId' })
//   user?: User;
// }

// /**
//  * In‑app notifications for users.
//  */
// @Entity('notifications')
// @Index(['userId'])
// @Index(['isRead'])
// @Index(['userId', 'isRead', 'createdAt'])
// @Index(['createdAt'])
// export class Notification extends BaseEntityExtended {
//   @Column({ type: 'uuid' })
//   @Index()
//   userId: string;

//   /** Template key used. */
//   @Column({ length: 100 })
//   templateKey: string;

//   /** Notification title (English). */
//   @Column({ length: 500 })
//   title: string;

//   /** Notification title (Arabic). */
//   @Column({ length: 500, nullable: true })
//   titleArabic: string;

//   /** Message (English). */
//   @Column({ type: 'text' })
//   message: string;

//   /** Message (Arabic). */
//   @Column({ type: 'text', nullable: true })
//   messageArabic: string;

//   /** HTML version (English). */
//   @Column({ type: 'text', nullable: true })
//   messageHtml: string;

//   /** HTML version (Arabic). */
//   @Column({ type: 'text', nullable: true })
//   messageHtmlArabic: string;

//   /** Data payload (JSON). */
//   @Column({ type: 'jsonb', nullable: true })
//   data: any;

//   /** Channels through which this notification was sent. */
//   @Column({ type: 'jsonb', default: [] })
//   channelsSent: string[];

//   /** Delivery status per channel. */
//   @Column({ type: 'jsonb', default: {} })
//   channelStatus: any;

//   /** Whether the notification has been read. */
//   @Column({ default: false })
//   isRead: boolean;

//   /** Whether the notification is archived. */
//   @Column({ default: false })
//   isArchived: boolean;

//   /** Whether the notification includes an action. */
//   @Column({ default: false })
//   isActionable: boolean;

//   /** URL for the action. */
//   @Column({ nullable: true, length: 500 })
//   actionUrl: string;

//   /** Action label (English). */
//   @Column({ nullable: true, length: 100 })
//   actionLabel: string;

//   /** Action label (Arabic). */
//   @Column({ nullable: true, length: 100 })
//   actionLabelArabic: string;

//   /** Priority (NORMAL, HIGH). */
//   @Column({ default: 'NORMAL', length: 20 })
//   priority: string;

//   /** Timestamp when the notification was sent. */
//   @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
//   sentAt: Date;

//   /** Timestamp when delivered (in‑app). */
//   @Column({ type: 'timestamptz', nullable: true })
//   deliveredAt: Date;

//   /** Timestamp when read. */
//   @Column({ type: 'timestamptz', nullable: true })
//   readAt: Date;

//   /** Whether Yemeni approval is required (for compliance). */
//   @Column({ default: false })
//   requiresYemeniApproval: boolean;

//   /** Whether Yemeni approval has been granted. */
//   @Column({ default: false })
//   yemeniApproved: boolean;

//   /** Expiration timestamp. */
//   @Column({ type: 'timestamptz', nullable: true })
//   expiresAt: Date;

//   @ManyToOne(() => User)
//   @JoinColumn({ name: 'userId' })
//   user: User;
// }

// /**
//  * User preferences for notifications.
//  */
// @Entity('user_notification_settings')
// export class UserNotificationSettings {
//   @PrimaryColumn({ type: 'uuid' })
//   userId: string;

//   @Column({ default: true })
//   emailEnabled: boolean;

//   @Column({ default: false })
//   smsEnabled: boolean;

//   @Column({ default: false })
//   telegramEnabled: boolean;

//   @Column({ default: true })
//   inAppEnabled: boolean;

//   @Column({ default: false })
//   webhookEnabled: boolean;

//   /** Category subscriptions (JSON). */
//   @Column({ type: 'jsonb', default: { reportUpdates: true, bountyUpdates: true, systemAlerts: true, yemeniCompliance: true, marketing: false, community: true } })
//   categories: any;

//   /** Quiet hours start (HH:MM). */
//   @Column({ type: 'time', default: '22:00' })
//   quietHoursStart: string;

//   /** Quiet hours end (HH:MM). */
//   @Column({ type: 'time', default: '08:00' })
//   quietHoursEnd: string;

//   /** Whether quiet hours are enabled. */
//   @Column({ default: true })
//   quietHoursEnabled: boolean;

//   /** Whether to pause notifications on Yemeni holidays. */
//   @Column({ default: true })
//   pauseOnYemeniHolidays: boolean;

//   /** Maximum daily emails. */
//   @Column({ default: 50 })
//   maxDailyEmails: number;

//   /** Maximum daily SMS. */
//   @Column({ default: 5 })
//   maxDailySms: number;

//   @UpdateDateColumn({ type: 'timestamptz' })
//   updatedAt: Date;

//   @OneToOne(() => User)
//   @JoinColumn({ name: 'userId' })
//   user: User;
// }

// // ============================================================================
// // COMPLIANCE & REGULATORY TABLES
// // ============================================================================

// /**
//  * Records of compliance activities (GDPR requests, data retention, etc.).
//  */
// @Entity('compliance_records')
// @Index(['recordType'])
// @Index(['userId'])
// @Index(['institutionId'])
// @Index(['status'])
// export class ComplianceRecord extends BaseEntityExtended {
//   /** Type of record (GDPR_REQUEST, DATA_RETENTION, etc.). */
//   @Column({ length: 50 })
//   recordType: string;

//   /** Unique reference ID for the record. */
//   @Column({ unique: true, length: 100 })
//   referenceId: string;

//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   userId: string;

//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   institutionId: string;

//   /** Yemeni regulation reference (if applicable). */
//   @Column({ nullable: true, length: 100 })
//   yemeniRegulationReference: string;

//   /** Yemeni authority involved. */
//   @Column({ nullable: true, length: 255 })
//   yemeniAuthority: string;

//   /** Yemeni deadline (if any). */
//   @Column({ type: 'date', nullable: true })
//   yemeniDeadline: Date;

//   /** Request data (JSON). */
//   @Column({ type: 'jsonb', nullable: true })
//   requestData: any;

//   /** Response data (JSON). */
//   @Column({ type: 'jsonb', nullable: true })
//   responseData: any;

//   /** Metadata (JSON). */
//   @Column({ type: 'jsonb', nullable: true })
//   metadata: any;

//   /** Status of the record. */
//   @Column({ enum: ComplianceRecordStatus, default: ComplianceRecordStatus.PENDING })
//   status: ComplianceRecordStatus;

//   /** Timestamp when requested. */
//   @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
//   requestedAt: Date;

//   /** Timestamp when processed. */
//   @Column({ type: 'timestamptz', nullable: true })
//   processedAt: Date;

//   /** Timestamp when completed. */
//   @Column({ type: 'timestamptz', nullable: true })
//   completedAt: Date;

//   /** Due date. */
//   @Column({ type: 'timestamptz', nullable: true })
//   dueDate: Date;

//   /** User ID assigned to handle this record. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   assignedToUserId: string;

//   /** User ID who completed it. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   completedByUserId: string;

//   /** Yemeni compliance officer ID. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   yemeniComplianceOfficerId: string;

//   /** User ID who created the record. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   createdByUserId: string;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'userId' })
//   user?: User;

//   @ManyToOne(() => Institution, { nullable: true })
//   @JoinColumn({ name: 'institutionId' })
//   institution?: Institution;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'assignedToUserId' })
//   assignedTo?: User;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'completedByUserId' })
//   completedBy?: User;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'yemeniComplianceOfficerId' })
//   yemeniComplianceOfficer?: User;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'createdByUserId' })
//   createdBy?: User;
// }

// /**
//  * Data retention policies for each table.
//  */
// @Entity('data_retention_policies')
// @Index(['tableName'])
// export class DataRetentionPolicy extends BaseEntityExtended {
//   /** Policy name (English). */
//   @Column({ length: 255 })
//   policyName: string;

//   /** Policy name (Arabic). */
//   @Column({ nullable: true, length: 255 })
//   policyNameArabic: string;

//   /** Description (English). */
//   @Column({ type: 'text', nullable: true })
//   description: string;

//   /** Description (Arabic). */
//   @Column({ type: 'text', nullable: true })
//   descriptionArabic: string;

//   /** Name of the table to which the policy applies. */
//   @Column({ length: 100 })
//   tableName: string;

//   /** Retention period (PostgreSQL interval, e.g., '7 years'). */
//   @Column({ type: 'interval' })
//   retentionPeriod: string;

//   /** Action to take when retention period expires. */
//   @Column({ enum: DataRetentionAction, default: DataRetentionAction.ARCHIVE })
//   retentionAction: DataRetentionAction;

//   /** Reference to Yemeni regulation. */
//   @Column({ nullable: true, length: 100 })
//   yemeniRegulationReference: string;

//   /** Whether Yemeni retention requirements apply. */
//   @Column({ default: true })
//   yemeniRetentionRequired: boolean;

//   /** Cron schedule for recurring execution. */
//   @Column({ nullable: true, length: 100 })
//   scheduleCron: string;

//   /** Last execution timestamp. */
//   @Column({ type: 'timestamptz', nullable: true })
//   lastExecutedAt: Date;

//   /** Next scheduled execution. */
//   @Column({ type: 'timestamptz', nullable: true })
//   nextExecutionAt: Date;

//   /** Number of records processed in last run. */
//   @Column({ default: 0 })
//   recordsProcessed: number;

//   /** Batch size of last run. */
//   @Column({ nullable: true })
//   lastBatchSize: number;

//   /** Whether the policy is active. */
//   @Column({ default: true })
//   isActive: boolean;

//   /** User ID of policy creator. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   createdByUserId: string;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'createdByUserId' })
//   createdBy?: User;
// }

// // ============================================================================
// // SYSTEM MANAGEMENT TABLES
// // ============================================================================


// /**
//  * Scheduled backup jobs.
//  */
// @Entity('backup_schedules')
// @Index(['scheduleName'])
// export class BackupSchedule extends BaseEntityExtended {
//   /** Schedule name. */
//   @Column({ length: 255 })
//   scheduleName: string;

//   /** Description. */
//   @Column({ type: 'text', nullable: true })
//   description: string;

//   /** Frequency (HOURLY, DAILY, etc.). */
//   @Column({ enum: BackupFrequency })
//   frequency: BackupFrequency;

//   /** Cron expression (if CUSTOM). */
//   @Column({ nullable: true, length: 100 })
//   cronExpression: string;

//   /** Number of days to retain backups. */
//   @Column({ default: 30 })
//   retentionDays: number;

//   /** Maximum number of backups to keep. */
//   @Column({ default: 100 })
//   maxBackups: number;

//   /** Type of backup (FULL, INCREMENTAL, DIFFERENTIAL). */
//   @Column({ enum: BackupType, default: BackupType.FULL })
//   backupType: BackupType;

//   /** Specific tables to backup (empty = all). */
//   @Column({ type: 'jsonb', nullable: true })
//   tablesToBackup: string[];

//   /** Tables to exclude. */
//   @Column({ type: 'jsonb', nullable: true })
//   excludeTables: string[];

//   /** Storage provider (e.g., 'S3', 'LOCAL'). */
//   @Column({ default: 'S3', length: 50 })
//   storageProvider: string;

//   /** Storage path/prefix. */
//   @Column({ type: 'text', nullable: true })
//   storagePath: string;

//   /** Encryption key ID (if backups are encrypted). */
//   @Column({ nullable: true, length: 255 })
//   encryptionKeyId: string;

//   /** Whether to store a copy in Yemen (for compliance). */
//   @Column({ default: true })
//   storeInYemen: boolean;

//   /** Yemeni storage provider (if different). */
//   @Column({ nullable: true, length: 100 })
//   yemeniStorageProvider: string;

//   /** Whether the schedule is active. */
//   @Column({ default: true })
//   isActive: boolean;

//   /** Last run status. */
//   @Column({ nullable: true, length: 20 })
//   lastRunStatus: string;

//   /** Last run message. */
//   @Column({ type: 'text', nullable: true })
//   lastRunMessage: string;

//   /** Last run timestamp. */
//   @Column({ type: 'timestamptz', nullable: true })
//   lastRunAt: Date;

//   /** Next scheduled run. */
//   @Column({ type: 'timestamptz', nullable: true })
//   nextRunAt: Date;

//   /** User ID of creator. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   createdByUserId: string;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'createdByUserId' })
//   createdBy?: User;
// }

// /**
//  * Records of completed backups.
//  */
// @Entity('backup_records')
// @Index(['scheduleId'])
// @Index(['status'])
// export class BackupRecord extends BaseEntityExtended {
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   scheduleId: string;

//   /** Name of the backup. */
//   @Column({ length: 255 })
//   backupName: string;

//   /** Type of backup. */
//   @Column({ enum: BackupType })
//   backupType: BackupType;

//   /** Size in bytes. */
//   @Column({ type: 'bigint', nullable: true })
//   backupSizeBytes: number;

//   /** Path to the backup file. */
//   @Column({ type: 'text' })
//   backupFilePath: string;

//   /** SHA‑256 checksum. */
//   @Column({ length: 64, nullable: true })
//   checksumSha256: string;

//   /** MD5 checksum. */
//   @Column({ length: 32, nullable: true })
//   checksumMd5: string;

//   /** Whether the backup was verified. */
//   @Column({ default: false })
//   isVerified: boolean;

//   /** Whether the backup is stored in Yemen. */
//   @Column({ default: true })
//   storedInYemen: boolean;

//   /** Whether Yemeni verification was performed. */
//   @Column({ default: false })
//   yemeniVerified: boolean;

//   /** Status of the backup. */
//   @Column({ enum: BackupStatus, default: BackupStatus.IN_PROGRESS })
//   status: BackupStatus;

//   /** Start timestamp. */
//   @Column({ type: 'timestamptz' })
//   startedAt: Date;

//   /** Completion timestamp. */
//   @Column({ type: 'timestamptz', nullable: true })
//   completedAt: Date;

//   /** Duration in seconds. */
//   @Column({ nullable: true })
//   durationSeconds: number;

//   /** Timestamp of restoration (if any). */
//   @Column({ type: 'timestamptz', nullable: true })
//   restoredAt: Date;

//   /** User ID of restorer. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   restoredByUserId: string;

//   /** Restoration notes. */
//   @Column({ type: 'text', nullable: true })
//   restoreNotes: string;

//   @ManyToOne(() => BackupSchedule)
//   @JoinColumn({ name: 'scheduleId' })
//   schedule?: BackupSchedule;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'restoredByUserId' })
//   restoredBy?: User;
// }

// // ============================================================================
// // MIGRATION & VERSION HISTORY TABLES
// // ============================================================================

// /**
//  * Records of executed database migrations.
//  */
// @Entity('schema_migrations')
// @Index(['migrationName'], { unique: true })
// export class SchemaMigration extends BaseEntityExtended {
//   /** Name of the migration file. */
//   @Column({ unique: true, length: 255 })
//   migrationName: string;

//   /** Hash of the migration file content. */
//   @Column({ length: 64 })
//   migrationHash: string;

//   /** Version identifier. */
//   @Column({ length: 50 })
//   version: string;

//   /** Execution timestamp. */
//   @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
//   executedAt: Date;

//   /** Execution time in milliseconds. */
//   @Column({ nullable: true })
//   executionTimeMs: number;

//   /** User ID who executed the migration. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   executedByUserId: string;

//   /** Status (SUCCESS, FAILED). */
//   @Column({ default: 'SUCCESS', length: 20 })
//   status: string;

//   /** Error message (if failed). */
//   @Column({ type: 'text', nullable: true })
//   errorMessage: string;

//   /** Stack trace (if failed). */
//   @Column({ type: 'text', nullable: true })
//   errorStackTrace: string;

//   /** SQL to rollback the migration. */
//   @Column({ type: 'text', nullable: true })
//   rollbackSql: string;

//   /** Timestamp of rollback. */
//   @Column({ type: 'timestamptz', nullable: true })
//   rolledBackAt: Date;

//   /** Reason for rollback. */
//   @Column({ type: 'text', nullable: true })
//   rollbackReason: string;

//   /** User ID of rollback executor. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   rolledBackByUserId: string;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'executedByUserId' })
//   executedBy?: User;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'rolledBackByUserId' })
//   rolledBackBy?: User;
// }

// /**
//  * Version information for the database schema.
//  */
// @Entity('schema_versions')
// export class SchemaVersion {
//   /** Version string (e.g., '1.0.0'). */
//   @PrimaryColumn({ length: 50 })
//   version: string;

//   /** Description (English). */
//   @Column({ type: 'text', nullable: true })
//   description: string;

//   /** Description (Arabic). */
//   @Column({ type: 'text', nullable: true })
//   descriptionArabic: string;

//   /** Release date. */
//   @Column({ type: 'date' })
//   releaseDate: Date;

//   /** Whether this version is active. */
//   @Column({ default: true })
//   isActive: boolean;

//   /** Deprecation timestamp. */
//   @Column({ type: 'timestamptz', nullable: true })
//   deprecatedAt: Date;

//   /** Deprecation reason. */
//   @Column({ type: 'text', nullable: true })
//   deprecationReason: string;

//   @CreateDateColumn({ type: 'timestamptz' })
//   createdAt: Date;
// }

// // ============================================================================
// // PAYMENT & TRANSACTION TABLES (NEW)
// // ============================================================================

// /**
//  * User‑saved payment methods (bank accounts, wallets, etc.).
//  */
// @Entity('payment_methods')
// @Index(['userId'])
// @Index(['type'])
// export class PaymentMethod extends BaseEntityExtended {
//   @Column({ type: 'uuid' })
//   @Index()
//   userId: string;

//   /** Type of payment method. */
//   @Column({ enum: PaymentMethodType })
//   type: PaymentMethodType;

//   /** User‑defined label (e.g., 'My Yemen Bank Account'). */
//   @Column({ length: 255 })
//   label: string;

//   /** Encrypted details (account number, wallet address, etc.). */
//   @EncryptedColumn({nullable:false})
//   encryptedDetails: any;

//   /** Whether this is the default payment method. */
//   @Column({ default: false })
//   isDefault: boolean;

//   /** Whether the method has been verified (e.g., micro‑deposit). */
//   @Column({ default: false })
//   verified: boolean;

//   /** Verification timestamp. */
//   @Column({ type: 'timestamptz', nullable: true })
//   verifiedAt: Date;

//   @ManyToOne(() => User, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'userId' })
//   user: User;
// }

// /**
//  * Payment transactions (both incoming and outgoing).
//  */
// @Entity('payment_transactions')
// @Index(['userId'])
// @Index(['bountyId'])
// @Index(['institutionId'])
// @Index(['status'])
// @Index(['providerTransactionId'])
// export class PaymentTransaction extends BaseEntityExtended {
//   @Column({ type: 'uuid' })
//   @Index()
//   userId: string;

//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   bountyId: string;

//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   institutionId: string;

//   /** Amount in the transaction currency. */
//   @Column({ type: 'decimal', precision: 15, scale: 2 })
//   @Check(`"amount" >= 0`)
//   amount: number;

//   /** Currency code (ISO 4217). */
//   @Column({ length: 3 })
//   currency: string;

//   /** Amount in Yemeni Rial (if converted). */
//   @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
//   yemeniRialAmount: number;

//   /** Exchange rate used. */
//   @Column({ type: 'decimal', precision: 10, scale: 4, nullable: true })
//   exchangeRate: number;

//   /** Payment gateway provider. */
//   @Column({ enum: PaymentGatewayProvider })
//   provider: PaymentGatewayProvider;

//   /** Status of the transaction. */
//   @Column({ enum: PaymentTransactionStatus, default: PaymentTransactionStatus.DRAFT })
//   status: PaymentTransactionStatus;

//   /** Internal reference (e.g., invoice number). */
//   @Column({ nullable: true, length: 255 })
//   reference: string;

//   /** Provider's transaction ID. */
//   @Column({ nullable: true, length: 255 })
//   providerTransactionId: string;

//   /** Provider's status (raw). */
//   @Column({ nullable: true, length: 50 })
//   providerStatus: string;

//   /** Additional provider data. */
//   @Column({ type: 'jsonb', nullable: true })
//   providerData: any;

//   /** Full provider response (for debugging). */
//   @Column({ type: 'jsonb', nullable: true })
//   providerResponse: any;

//   /** URL to proof of payment. */
//   @Column({ nullable: true, length: 500 })
//   proofUrl: string;

//   /** Notes (internal). */
//   @Column({ type: 'text', nullable: true })
//   notes: string;

//   /** Error message if failed. */
//   @Column({ nullable: true, length: 500 })
//   error: string;

//   /** Timestamp when requested. */
//   @Column({ type: 'timestamptz' })
//   requestedAt: Date;

//   /** Timestamp when processed by provider. */
//   @Column({ type: 'timestamptz', nullable: true })
//   processedAt: Date;

//   /** Timestamp when completed. */
//   @Column({ type: 'timestamptz', nullable: true })
//   completedAt: Date;

//   /** Timestamp when failed. */
//   @Column({ type: 'timestamptz', nullable: true })
//   failedAt: Date;

//   /** Timestamp when cancelled. */
//   @Column({ type: 'timestamptz', nullable: true })
//   cancelledAt: Date;

//   /** Timestamp when refunded. */
//   @Column({ type: 'timestamptz', nullable: true })
//   refundedAt: Date;

//   /** Reason for refund. */
//   @Column({ nullable: true, length: 255 })
//   refundReason: string;

//   /** Idempotency key (to prevent duplicate processing). */
//   @Column({ nullable: true, length: 255 })
//   idempotencyKey: string;

//   /** Redirect URL (for off‑site payment). */
//   @Column({ nullable: true, length: 500 })
//   redirectUrl: string;

//   /** QR code (if applicable). */
//   @Column({ nullable: true, length: 500 })
//   qrCode: string;

//   /** Expiration timestamp. */
//   @Column({ type: 'timestamptz', nullable: true })
//   expiresAt: Date;

//   @ManyToOne(() => User)
//   @JoinColumn({ name: 'userId' })
//   user: User;

//   @ManyToOne(() => Bounty)
//   @JoinColumn({ name: 'bountyId' })
//   bounty?: Bounty;

//   @ManyToOne(() => Institution)
//   @JoinColumn({ name: 'institutionId' })
//   institution?: Institution;
// }

// // ============================================================================
// // GAMIFICATION TABLES (NEW)
// // ============================================================================

// /**
//  * Definitions of badges that users can earn.
//  */
// @Entity('badge_definitions')
// @Index(['code'], { unique: true })
// export class BadgeDefinition extends BaseEntityExtended {
//   /** Unique code (e.g., 'FIRST_REPORT'). */
//   @Column({ unique: true, length: 50 })
//   code: string;

//   /** Badge name (English). */
//   @Column({ length: 255 })
//   name: string;

//   /** Badge name (Arabic). */
//   @Column({ nullable: true, length: 255 })
//   nameArabic: string;

//   /** Description (English). */
//   @Column({ type: 'text' })
//   description: string;

//   /** Description (Arabic). */
//   @Column({ type: 'text', nullable: true })
//   descriptionArabic: string;

//   /** URL to badge image. */
//   @Column({ length: 500 })
//   imageUrl: string;

//   /** Category (e.g., 'ACHIEVEMENT', 'SKILL'). */
//   @Column({ length: 50 })
//   category: string;

//   /** Tier (e.g., 'BRONZE', 'SILVER', 'GOLD'). */
//   @Column({ nullable: true, length: 20 })
//   tier: string;

//   /** Criteria for earning the badge (JSON). */
//   @Column({ type: 'jsonb', nullable: true })
//   criteria: any;

//   /** Points awarded when earning the badge. */
//   @Column({ default: 0 })
//   points: number;

//   /** Whether the badge is active. */
//   @Column({ default: true })
//   isActive: boolean;
// }

// /**
//  * Badges earned by users.
//  */
// @Entity('user_badges')
// @Unique(['userId', 'badgeId'])
// @Index(['userId'])
// @Index(['badgeId'])
// export class UserBadge extends BaseEntityExtended {
//   @Column({ type: 'uuid' })
//   @Index()
//   userId: string;

//   @Column({ type: 'uuid' })
//   @Index()
//   badgeId: string;

//   /** Context in which the badge was earned (e.g., report ID). */
//   @Column({ type: 'jsonb', nullable: true })
//   context: any;

//   /** Whether to feature this badge on the user's profile. */
//   @Column({ default: false })
//   isFeatured: boolean;

//   /** Timestamp when earned. */
//   @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
//   earnedAt: Date;

//   @ManyToOne(() => User, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'userId' })
//   user: User;

//   @ManyToOne(() => BadgeDefinition, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'badgeId' })
//   badge: BadgeDefinition;
// }

// /**
//  * History of reputation changes.
//  */
// @Entity('reputation_history')
// @Index(['userId'])
// @Index(['createdAt'])
// export class ReputationHistory extends BaseEntityExtended {
//   @Column({ type: 'uuid' })
//   @Index()
//   userId: string;

//   /** Change in reputation points. */
//   @Column({ default: 0 })
//   change: number;

//   /** New reputation score after change. */
//   @Column({ default: 0 })
//   newScore: number;

//   /** Reason for change (e.g., 'REPORT_ACCEPTED'). */
//   @Column({ nullable: true, length: 255 })
//   reason: string;

//   /** Additional metadata (e.g., report ID). */
//   @Column({ type: 'jsonb', nullable: true })
//   metadata: any;

//   @ManyToOne(() => User, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'userId' })
//   user: User;
// }

// /**
//  * User streaks (e.g., consecutive days with activity).
//  */
// @Entity('user_streaks')
// export class UserStreak extends BaseEntityExtended {
//   @Column({ type: 'uuid', unique: true })
//   userId: string;

//   /** Current streak of consecutive days with at least one report submission. */
//   @Column({ default: 0 })
//   currentSubmissionStreak: number;

//   /** Longest submission streak achieved. */
//   @Column({ default: 0 })
//   longestSubmissionStreak: number;

//   /** Last submission date. */
//   @Column({ type: 'timestamptz', nullable: true })
//   lastSubmissionDate: Date;

//   /** Current streak of consecutive days with at least one comment. */
//   @Column({ default: 0 })
//   currentCommentStreak: number;

//   /** Longest comment streak achieved. */
//   @Column({ default: 0 })
//   longestCommentStreak: number;

//   /** Last comment date. */
//   @Column({ type: 'timestamptz', nullable: true })
//   lastCommentDate: Date;

//   @OneToOne(() => User, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'userId' })
//   user: User;
// }

// /**
//  * Level configuration (XP required per level).
//  */
// @Entity('level_configs')
// export class LevelConfig {
//   /** Level number. */
//   @PrimaryColumn()
//   level: number;

//   /** XP required to reach this level. */
//   @Column({ default: 0 })
//   requiredXp: number;

//   /** Title awarded at this level (English). */
//   @Column({ nullable: true, length: 100 })
//   title: string;

//   /** Title awarded at this level (Arabic). */
//   @Column({ nullable: true, length: 100 })
//   titleArabic: string;
// }

// // ============================================================================
// // FILE & STORAGE TABLES (NEW)
// // ============================================================================

// /**
//  * Generic file storage (replaces ReportAttachment for general use).
//  */
// @Entity('files')
// @Index(['uploadedBy'])
// @Index(['category'])
// @Index(['relatedEntityId'])
// export class FileEntity extends BaseEntityExtended {
//   /** Name of the file in storage. */
//   @Column({ length: 500 })
//   fileName: string;

//   /** Original filename. */
//   @Column({ length: 500 })
//   originalName: string;

//   /** MIME type. */
//   @Column({ length: 100 })
//   mimeType: string;

//   /** File size in bytes. */
//   @Column({ type: 'bigint' })
//   fileSize: number;

//   /** Category of the file. */
//   @Column({ enum: FileCategory })
//   category: FileCategory;

//   /** Malware scan status. */
//   @Column({ enum: FileScanStatus, default: FileScanStatus.PENDING })
//   scanStatus: FileScanStatus;

//   /** Scan error message (if any). */
//   @Column({ nullable: true, length: 255 })
//   scanError: string;

//   /** Scan completion timestamp. */
//   @Column({ type: 'timestamptz', nullable: true })
//   scanCompletedAt: Date;

//   /** Storage provider (e.g., 'S3'). */
//   @Column({ length: 50 })
//   storageProvider: string;

//   /** Storage key (path). */
//   @Column({ length: 500 })
//   storageKey: string;

//   /** Storage bucket. */
//   @Column({ nullable: true, length: 255 })
//   bucket: string;

//   /** Storage region. */
//   @Column({ nullable: true, length: 50 })
//   region: string;

//   @Column({ type: 'uuid' })
//   @Index()
//   uploadedBy: string;

//   /** Type of entity this file is related to (for polymorphic relation). */
//   @Column({ length: 50, nullable: true })
//   entityType?: string;

//   /** ID of the related entity. */
//   @Column({ type: 'uuid', nullable: true })
//   relatedEntityId?: string;

//   /** Optional description. */
//   @Column({ type: 'text', nullable: true })
//   description: string;

//   /** Soft delete flag. */
//   @Column({ default: false })
//   isDeleted: boolean;




//   @ManyToOne(() => User)
//   @JoinColumn({ name: 'uploadedBy' })
//   uploader: User;


// }

// // ============================================================================
// // JOB TABLES (NEW)
// // ============================================================================

// /**
//  * Background jobs for async processing.
//  */
// @Entity('jobs')
// @Index(['jobType', 'status'])
// @Index(['status', 'scheduledAt', 'priority'])
// export class Job extends BaseEntityExtended {
//   /** Type of job. */
//   @Column({ enum: JobType })
//   jobType: JobType;

//   /** Current status. */
//   @Column({ enum: JobStatus, default: JobStatus.PENDING })
//   status: JobStatus;

//   /** Job payload (input data). */
//   @Column({ type: 'jsonb' })
//   payload: any;

//   /** Job result (output). */
//   @Column({ type: 'jsonb', nullable: true })
//   result: any;

//   /** Error message if failed. */
//   @Column({ type: 'text', nullable: true })
//   error: string;

//   /** Priority (higher = more urgent). */
//   @Column({ default: 0 })
//   priority: number;

//   /** Scheduled execution time (null = asap). */
//   @Column({ type: 'timestamptz', nullable: true })
//   scheduledAt: Date;

//   /** Start timestamp. */
//   @Column({ type: 'timestamptz', nullable: true })
//   startedAt: Date;

//   /** Completion timestamp. */
//   @Column({ type: 'timestamptz', nullable: true })
//   completedAt: Date;

//   /** Failure timestamp. */
//   @Column({ type: 'timestamptz', nullable: true })
//   failedAt: Date;

//   /** Cancellation timestamp. */
//   @Column({ type: 'timestamptz', nullable: true })
//   cancelledAt: Date;

//   /** Number of retries so far. */
//   @Column({ default: 0 })
//   retryCount: number;

//   /** Maximum number of retries. */
//   @Column({ default: 3 })
//   maxRetries: number;

//   /** User ID who created the job. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   createdByUserId: string;

//   @ManyToOne(() => User)
//   @JoinColumn({ name: 'createdByUserId' })
//   createdBy?: User;
// }

// // ============================================================================
// // SANCTIONS SCREENING TABLES (NEW)
// // ============================================================================

// /**
//  * Records of sanctions screening for users/institutions.
//  */
// @Entity('sanctions_screenings')
// @Index(['userId'])
// @Index(['institutionId'])
// @Index(['status'])
// export class SanctionsScreening extends BaseEntityExtended {
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   userId: string;

//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   institutionId: string;

//   @Check(`("userId" IS NOT NULL) OR ("institutionId" IS NOT NULL)`)

//   /** Screening status (PENDING, COMPLETED, FAILED). */
//   @Column({ default: 'PENDING', length: 20 })
//   status: string;

//   /** Risk level (LOW, MEDIUM, HIGH). */
//   @Column({ nullable: true, length: 20 })
//   riskLevel: string;

//   /** Names of sanctions lists that matched. */
//   @Column('simple-array', { nullable: true })
//   matchedLists: string[];

//   /** Names that matched (for review). */
//   @Column('simple-array', { nullable: true })
//   matchedNames: string[];

//   /** Raw screening data. */
//   @Column({ type: 'jsonb', nullable: true })
//   rawData: any;

//   /** Error message if failed. */
//   @Column({ type: 'text', nullable: true })
//   error: string;

//   /** Screening timestamp. */
//   @Column({ type: 'timestamptz' })
//   screeningDate: Date;

//   /** Expiration timestamp (when screening must be repeated). */
//   @Column({ type: 'timestamptz', nullable: true })
//   expiresAt: Date;

//   /** Whether the result was overridden by an admin. */
//   @Column({ default: false })
//   isOverride: boolean;

//   /** Reason for override. */
//   @Column({ type: 'text', nullable: true })
//   overrideReason: string;

//   /** User ID who performed override. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   overriddenByUserId: string;

//   /** Override timestamp. */
//   @Column({ type: 'timestamptz', nullable: true })
//   overriddenAt: Date;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'userId' })
//   user?: User;

//   @ManyToOne(() => Institution, { nullable: true })
//   @JoinColumn({ name: 'institutionId' })
//   institution?: Institution;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'overriddenByUserId' })
//   overriddenBy?: User;
// }

// // ============================================================================
// // NATIONAL ID VERIFICATION (NEW)
// // ============================================================================

// /**
//  * Verification of national ID documents.
//  */
// @Entity('national_id_verifications')
// @Index(['userId'])
// @Index(['idNumber']) // Note: encrypted, so index is useless – use idNumberHash
// @Index(['status'])
// export class NationalIdVerification extends BaseEntityExtended {
//   @Column({ type: 'uuid' })
//   @Index()
//   userId: string;

//   /** Type of ID. */
//   @Column({ enum: NationalIdType, default: NationalIdType.YEMENI_NATIONAL_ID })
//   idType: NationalIdType;

//   /** Encrypted ID number. */
//   @EncryptedColumn({nullable:false})
//   idNumber: string;

//   /** Hash of ID number for lookups (SHA‑256). */
//   @Column({ length: 64, nullable: true })
//   idNumberHash?: string;

//   /** Full name as on ID (may be stored plaintext if needed). */
//   @Column({ nullable: true, length: 255 })
//   fullName: string;

//   /** Date of birth. */
//   @Column({ type: 'date', nullable: true })
//   dateOfBirth: Date;

//   /** Gender. */
//   @Column({ nullable: true, length: 10 })
//   gender: string;

//   /** Place of birth. */
//   @Column({ nullable: true, length: 255 })
//   placeOfBirth: string;

//   /** Verification status. */
//   @Column({ enum: AcademicVerificationStatus, default: AcademicVerificationStatus.PENDING })
//   status: AcademicVerificationStatus;

//   /** References to uploaded documents. */
//   @Column({ type: 'jsonb', nullable: true })
//   documents: any;

//   /** Internal notes. */
//   @Column({ type: 'text', nullable: true })
//   notes: string;

//   /** User ID of verifier. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   verifiedByUserId: string;

//   /** Verification timestamp. */
//   @Column({ type: 'timestamptz', nullable: true })
//   verifiedAt: Date;

//   @ManyToOne(() => User, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'userId' })
//   user: User;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'verifiedByUserId' })
//   verifiedBy?: User;
// }

// // ============================================================================
// // PHONE VERIFICATIONS (NEW)
// // ============================================================================

// /**
//  * Phone number verification (SMS codes).
//  */

// @Entity('phone_verifications')
// @Index(['userId'])
// @Index(['phoneNumberHash'])
// export class PhoneVerification extends BaseEntityExtended {
//   @Column({ type: 'uuid' })
//   @Index()
//   userId: string;

//   /** Hashed phone number. */
//   @Column({ length:  255  })
//   phoneNumberHash: string;

//   /** Verification code (encrypted). Consider hashing instead for better security. */
//   @EncryptedColumn()
//   code: string;
  
//   @Column({ length: 64 }) // SHA-256 hash
//   codeHash: string;

//   /** Expiration timestamp. */
//   @Column({ type: 'timestamptz' })
//   expiresAt: Date;

//   /** Number of attempts made. */
//   @Column({ default: 0 })
//   attempts: number;

//   /** Whether the code has been used. */
//   @Column({ default: false })
//   used: boolean;


//   @ManyToOne(() => User, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'userId' })
//   user: User;
// }

// // ============================================================================
// // SUPPORT & FEEDBACK TABLES (NEW)
// // ============================================================================

// /**
//  * Support tickets (user inquiries, issues).
//  */
// @Entity('support_tickets')
// @Index(['ticketNumber'], { unique: true })
// @Index(['createdByUserId'])
// @Index(['assignedToUserId'])
// @Index(['status'])
// export class SupportTicket extends BaseEntityExtended {
//   /** Human‑readable ticket number (e.g., 'SUP-2025-0001'). */
//   @Column({ length: 20, unique: true })
//   ticketNumber: string;

//   /** Subject of the ticket. */
//   @Column({ length: 200 })
//   subject: string;

//   /** Category. */
//   @Column({ enum: SupportTicketCategory })
//   category: SupportTicketCategory;

//   /** Priority. */
//   @Column({ enum: DisputePriority, default: DisputePriority.MEDIUM })
//   priority: DisputePriority;

//   /** Status. */
//   @Column({ enum: SupportTicketStatus, default: SupportTicketStatus.OPEN })
//   status: SupportTicketStatus;

//   @Column({ type: 'uuid' })
//   @Index()
//   createdByUserId: string;

//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   assignedToUserId: string;

//   /** Resolution timestamp. */
//   @Column({ type: 'timestamptz', nullable: true })
//   resolvedAt: Date;

//   /** Closure timestamp. */
//   @Column({ type: 'timestamptz', nullable: true })
//   closedAt: Date;

//   /** Number of messages in the ticket. */
//   @Column({ default: 0 })
//   messageCount: number;

//   /** Timestamp of last message. */
//   @Column({ type: 'timestamptz', nullable: true })
//   lastMessageAt: Date;

//   /** Internal notes (JSON array). */
//   @Column({ type: 'jsonb', nullable: true })
//   internalNotes: string[];

//   @ManyToOne(() => User)
//   @JoinColumn({ name: 'createdByUserId' })
//   creator: User;

//   @ManyToOne(() => User)
//   @JoinColumn({ name: 'assignedToUserId' })
//   assignee?: User;
// }

// /**
//  * Messages within a support ticket.
//  */
// @Entity('ticket_messages')
// @Index(['ticketId'])
// @Index(['userId'])
// export class TicketMessage extends BaseEntityExtended {
//   @Column({ type: 'uuid' })
//   @Index()
//   ticketId: string;

//   @Column({ type: 'uuid' })
//   @Index()
//   userId: string;

//   /** Message content. */
//   @Column({ type: 'text' })
//   content: string;

//   /** Attachments (URLs). */
//   @Column({ type: 'jsonb', nullable: true })
//   attachments: string[];

//   /** Whether the message is internal (staff‑only). */
//   @Column({ default: false })
//   isInternal: boolean;

//   @ManyToOne(() => SupportTicket, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'ticketId' })
//   ticket: SupportTicket;

//   @ManyToOne(() => User)
//   @JoinColumn({ name: 'userId' })
//   user: User;
// }

// /**
//  * Frequently Asked Questions.
//  */
// @Entity('faq')
// @Index(['category'])
// export class FAQ extends BaseEntityExtended {
//   /** Question (English). */
//   @Column({ length: 500 })
//   question: string;

//   /** Question (Arabic). */
//   @Column({ nullable: true, length: 500 })
//   questionArabic: string;

//   /** Answer (English). */
//   @Column({ type: 'text' })
//   answer: string;

//   /** Answer (Arabic). */
//   @Column({ type: 'text', nullable: true })
//   answerArabic: string;

//   /** Category. */
//   @Column({ nullable: true, length: 50 })
//   category: string;

//   /** Display order. */
//   @Column({ default: 0 })
//   order: number;
// }

// /**
//  * User feedback (ratings, comments).
//  */
// @Entity('feedback')
// @Index(['userId'])
// export class Feedback extends BaseEntityExtended {
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   userId: string;

//   /** Type of feedback (e.g., 'GENERAL', 'BUG'). */
//   @Column({ length: 50 })
//   type: string;

//   /** Feedback message. */
//   @Column({ type: 'text' })
//   message: string;

//   /** Numeric rating (1-5). */
//   @Column({ nullable: true })
//   rating: number;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'userId' })
//   user?: User;
// }

// // ============================================================================
// // COLLABORATION TABLES (NEW)
// // ============================================================================

// /**
//  * Collaborators on a vulnerability report (co‑authors, reviewers).
//  */
// @Entity('report_collaborations')
// @Unique(['reportId', 'userId'])
// @Index(['reportId'])
// @Index(['userId'])
// export class ReportCollaboration extends BaseEntityExtended {
//   @Column({ type: 'uuid' })
//   @Index()
//   reportId: string;

//   @Column({ type: 'uuid' })
//   @Index()
//   userId: string;

//   /** Role in the collaboration. */
//   @Column({ enum: CollaborationRole, default: CollaborationRole.REVIEWER })
//   role: CollaborationRole;

//   /** Status of the collaboration. */
//   @Column({ enum: CollaborationStatus, default: CollaborationStatus.PENDING })
//   status: CollaborationStatus;

//   /** User ID of the inviter. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   invitedByUserId: string;

//   /** Invitation timestamp. */
//   @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
//   invitedAt: Date;

//   /** Acceptance timestamp. */
//   @Column({ type: 'timestamptz', nullable: true })
//   acceptedAt: Date;

//   /** Expiration timestamp for the invitation. */
//   @Column({ type: 'timestamptz', nullable: true })
//   expiresAt: Date;

//   @ManyToOne(() => VulnerabilityReport, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'reportId' })
//   report: VulnerabilityReport;

//   @ManyToOne(() => User, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'userId' })
//   user: User;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'invitedByUserId' })
//   invitedBy?: User;
// }

// // ============================================================================
// // MESSAGING TABLES (NEW)
// // ============================================================================

// /**
//  * Conversations between two users.
//  */
// @Entity('conversations')
// @Unique(['participant1Id', 'participant2Id'])
// @Check(`"participant1Id" < "participant2Id"`)
// @Index(['participant1Id'])
// @Index(['participant2Id'])
// export class Conversation extends BaseEntityExtended {
//   @Column({ type: 'uuid' })
//   @Index()
//   participant1Id: string;

//   @Column({ type: 'uuid' })
//   @Index()
//   participant2Id: string;

//   /** Timestamp of last message in the conversation. */
//   @Column({ type: 'timestamptz', nullable: true })
//   lastMessageAt: Date;

//   @ManyToOne(() => User)
//   @JoinColumn({ name: 'participant1Id' })
//   participant1: User;

//   @ManyToOne(() => User)
//   @JoinColumn({ name: 'participant2Id' })
//   participant2: User;
// }

// /**
//  * Messages within a conversation.
//  */
// @Entity('messages')
// @Index(['conversationId'])
// @Index(['senderId'])
// export class Message extends BaseEntityExtended {
//   @Column({ type: 'uuid' })
//   @Index()
//   conversationId: string;

//   @Column({ type: 'uuid' })
//   @Index()
//   senderId: string;

//   /** Type of message. */
//   @Column({ enum: MessageType, default: MessageType.TEXT })
//   type: MessageType;

//   /** Message content. */
//   @Column({ type: 'text' })
//   content: string;

//   /** Attachment ID (if type = ATTACHMENT). */
//   @Column({ type: 'uuid', nullable: true })
//   attachmentId: string;

//   /** Read timestamp. */
//   @Column({ type: 'timestamptz', nullable: true })
//   readAt: Date;

//   @ManyToOne(() => Conversation, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'conversationId' })
//   conversation: Conversation;

//   @ManyToOne(() => User)
//   @JoinColumn({ name: 'senderId' })
//   sender: User;

//   @ManyToOne(() => File, { nullable: true })
//   @JoinColumn({ name: 'attachmentId' })
//   attachment?: File;
// }

// // ============================================================================
// // INTEGRATION TABLES (WEBHOOKS, API KEYS, OAUTH) (NEW)
// // ============================================================================

// /**
//  * Webhook endpoints registered by institutions.
//  */
// @Entity('webhooks')
// @Index(['institutionId'])
// @Index(['createdByUserId'])
// export class Webhook extends BaseEntityExtended {
//   @Column({ type: 'uuid' })
//   @Index()
//   institutionId: string;

//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   createdByUserId: string;

//   /** Webhook URL. */
//   @Column({ length: 500 })
//   url: string;

//   /** Description. */
//   @Column({ nullable: true, length: 255 })
//   description: string;

//   /** List of events that trigger this webhook. */
//   @Column({ type: 'jsonb', default: [] })
//   events: string[];

//   /** Hashed secret for signature verification. */
//   @Column({ nullable: true, length: 255 })
//   secret: string;

//   /** Whether the webhook is active. */
//   @Column({ default: true })
//   isActive: boolean;

//   /** Custom headers to include (JSON). */
//   @Column({ type: 'jsonb', nullable: true })
//   headers: any;

//   /** Number of consecutive failures. */
//   @Column({ default: 0 })
//   failureCount: number;

//   /** Last trigger timestamp. */
//   @Column({ type: 'timestamptz', nullable: true })
//   lastTriggeredAt: Date;

//   /** Last successful delivery timestamp. */
//   @Column({ type: 'timestamptz', nullable: true })
//   lastSuccessAt: Date;

//   /** Last failure timestamp. */
//   @Column({ type: 'timestamptz', nullable: true })
//   lastFailureAt: Date;

//   @ManyToOne(() => Institution)
//   @JoinColumn({ name: 'institutionId' })
//   institution: Institution;

//   @ManyToOne(() => User)
//   @JoinColumn({ name: 'createdByUserId' })
//   creator?: User;
// }

// /**
//  * History of webhook deliveries.
//  */
// @Entity('webhook_deliveries')
// @Index(['webhookId'])
// @Index(['success'])
// export class WebhookDelivery extends BaseEntityExtended {
//   @Column({ type: 'uuid' })
//   @Index()
//   webhookId: string;

//   /** Event that triggered the delivery. */
//   @Column({ length: 100 })
//   event: string;

//   /** Payload sent. */
//   @Column({ type: 'jsonb' })
//   payload: any;

//   /** HTTP response status. */
//   @Column({ nullable: true })
//   responseStatus: number;

//   /** Response body. */
//   @Column({ type: 'text', nullable: true })
//   responseBody: string;

//   /** Whether delivery was successful (2xx status). */
//   @Column({ default: false })
//   success: boolean;

//   /** Attempt number (for retries). */
//   @Column({ default: 1 })
//   attempt: number;

//   /** Duration in milliseconds. */
//   @Column()
//   durationMs: number;

//   @ManyToOne(() => Webhook, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'webhookId' })
//   webhook: Webhook;
// }

// /**
//  * API keys for programmatic access.
//  */
// @Entity('api_keys')
// @Index(['institutionId'])
// @Index(['createdByUserId'])
// @Index(['prefix'], { unique: true })
// export class ApiKey extends BaseEntityExtended {
//   @Column({ type: 'uuid' })
//   @Index()
//   institutionId: string;

//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   createdByUserId: string;

//   /** Key name (e.g., 'Production Key'). */
//   @Column({ length: 255 })
//   name: string;

//   /** First 8 characters of the key (for identification). */
//   @Column({ length: 8 })
//   prefix: string;

//   /** Hashed full key. */
//   @Column({ length: 255 })
//   keyHash: string;

//   /** Expiration timestamp (null = never). */
//   @Column({ type: 'timestamptz', nullable: true })
//   expiresAt: Date;

//   /** Last used timestamp. */
//   @Column({ type: 'timestamptz', nullable: true })
//   lastUsedAt: Date;

//   /** Permissions granted to this key (list of permission codes). */
//   @Column({ type: 'jsonb', nullable: true })
//   permissions: string[];

//   /** Whether the key is active. */
//   @Column({ default: true })
//   isActive: boolean;

//   @ManyToOne(() => Institution)
//   @JoinColumn({ name: 'institutionId' })
//   institution: Institution;

//   @ManyToOne(() => User)
//   @JoinColumn({ name: 'createdByUserId' })
//   creator?: User;
// }

// /**
//  * OAuth 2.0 clients for third‑party integrations.
//  */
// @Entity('oauth_clients')
// @Index(['institutionId'])
// @Index(['createdByUserId'])
// @Index(['clientId'], { unique: true })
// export class OAuthClient extends BaseEntityExtended {
//   @Column({ type: 'uuid' })
//   @Index()
//   institutionId: string;

//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   createdByUserId: string;

//   /** OAuth client ID. */
//   @Column({ unique: true, length: 100 })
//   clientId: string;

//   /** Hashed client secret. */
//   @Column({ length: 255 })
//   clientSecret: string;

//   /** Client name. */
//   @Column({ length: 255 })
//   name: string;

//   /** Allowed redirect URIs. */
//   @Column('simple-array')
//   redirectUris: string[];

//   /** Allowed grant types (e.g., 'authorization_code', 'client_credentials'). */
//   @Column('simple-array')
//   allowedGrants: string[];

//   /** URL to client logo. */
//   @Column({ nullable: true, length: 500 })
//   logoUrl: string;

//   /** Description. */
//   @Column({ type: 'text', nullable: true })
//   description: string;

//   /** Whether the client is active. */
//   @Column({ default: true })
//   isActive: boolean;

//   @ManyToOne(() => Institution)
//   @JoinColumn({ name: 'institutionId' })
//   institution: Institution;

//   @ManyToOne(() => User)
//   @JoinColumn({ name: 'createdByUserId' })
//   creator?: User;
// }
// import {
//   Entity,
//   Column,
//   OneToMany,
//   BeforeInsert,
//   BeforeUpdate,
//   Index,
// } from 'typeorm';
// import { Exclude, Expose } from 'class-transformer';
// import * as bcrypt from 'bcrypt';
// import { UserSession } from './UserSession.entity';
// import { ApiProperty } from '@nestjs/swagger';
// import { AccountStatus, SecurityLevel } from '../../common/enums/enums';
// import { BaseEntityExtended } from './base.entity';
// import { UserRole } from './UserRole.entity';
// import {  InstitutionMemberEntity } from './InstitutionMember.entity';
// import { VulnerabilityReport } from './VulnerabilityReport.entity';
// import { UserPermission } from './user-permission.entity';
// import { EncryptedColumn } from 'src/common/decorators/encrypted-column.decorator';

// @Entity('users')
// export class User extends BaseEntityExtended {
//   @ApiProperty({ description: 'User email' })
//   @Column({ unique: true, length: 255 })
//   email: string;

//   @ApiProperty({ description: 'Username' })
//   @Column({ length: 100, nullable: true })
//   username: string;

//   // Password fields
//   @Exclude()
//   @Column({ length: 255, nullable: true })
//   passwordHash: string;

//   @Column('simple-array', { default: [] })
//   previousPasswordsHash: string[];

//   @Column({ type: 'int', default: 1 })
//   passwordVersion: number;

//   @Column({ type: 'timestamptz', default: () => 'NOW()' })
//   passwordChangedAt: Date;

//   @Column({ type: 'timestamptz' })
//   passwordExpiresAt: Date;

//   @Exclude()
//   @ApiProperty({ description: 'Last password change' })
//   @Column({ type: 'timestamp', nullable: true })
//   lastPasswordChangeAt: Date;

//   // MFA
//   @Column({ type: 'boolean', default: false })
//   mfaEnabled: boolean;

//   @Column({
//     type: 'varchar',
//     length: 20,
//     nullable: true,
//     enum: ['totp', 'sms', 'email', 'webauthn'],
//   })
//   mfaType: string | null;

//   @Exclude()
//   @EncryptedColumn()
//   mfaSecret: string | null;

//   @Column('text', { array: true, nullable: true })
//   mfaBackupCodesHash: string[] | null;

//   @Column({ type: 'timestamptz', nullable: true })
//   mfaLastUsed: Date;

//   @Column('jsonb', { default: [] })
//   webauthnCredentials: any;

//   @ApiProperty({ description: 'Security clearance level', default: 1 })
//   @Column({ type: 'int', default: 1 })
//   securityClearanceLevel: number;

//   @Exclude()
//   @EncryptedColumn()
//   phoneNumber?: string;

//   @Column({ type: 'boolean', default: false })
//   emailVerified: boolean;

//   @Column({ type: 'boolean', default: false })
//   phoneVerified: boolean;

//   @Column({ type: 'timestamptz', nullable: true })
//   verifiedAt: Date;

//   @Column({ length: 5, default: 'ar_YE' })
//   preferredLanguage: string;

//   @Column({ default: false })
//   isYemeniStudent: boolean;

//   @Column({ default: false })
//   isYemeniAcademic: boolean;

//   @Column({ type: 'timestamptz', nullable: true })
//   yemeniTermsAcceptedAt: Date;

//   @Column({ type: 'text', nullable: true })
//   websiteUrl: string;

//   @Column({ length: 50, nullable: true })
//   githubUsername: string;

//   @Column({ length: 255, nullable: true })
//   linkedinUrl: string;

//   @Column({ length: 50, nullable: true })
//   twitterUsername: string;

//   @Column('simple-array', { nullable: true })
//   areasOfExpertise: string[];

//   @Column('simple-array', { nullable: true })
//   certifications: string[];

//   @Column('simple-array', { nullable: true })
//   toolsUsed: string[];

//   @Column({ nullable: true })
//   yearsOfExperience: number;

//   @Column({ default: false })
//   acceptedYemeniTerms: boolean;

//   @Column({ default: 1 })
//   yemeniTermsVersion: number;

//   // Login Security
//   @ApiProperty({ description: 'Is user active?' })
//   @Column({ default: true })
//   isActive: boolean;

//   @ApiProperty({ description: 'Last login timestamp' })
//   @Column({ type: 'timestamp', nullable: true })
//   lastLoginAt: Date;

//   @Column({ type: 'inet', nullable: true })
//   lastLoginIp: string;

//   @Exclude()
//   @ApiProperty({ description: 'Failed login attempts' })
//   @Column({ default: 0 })
//   failedLoginAttempts: number;

//   // Unified lock field – used by entity methods
//   @Column({ type: 'timestamptz', nullable: true })
//   lockedUntil: Date | null;
//   @Column({
//     type: 'enum',
//     enum: SecurityLevel,
//     default: SecurityLevel.STANDARD,
//   })
//   securityLevel: SecurityLevel;

//   @Column({ type: 'int', default: 0 })
//   riskScore: number;

//   // Account Status
//   @ApiProperty({
//     description: 'Account status',
//     enum: AccountStatus,
//     default: AccountStatus.PENDING_VERIFICATION,
//   })
//   @Index()
//   @Column({
//     type: 'enum',
//     enum: AccountStatus,
//     default: AccountStatus.PENDING_VERIFICATION,
//   })
//   accountStatus: AccountStatus;

//   @Column({ length: 20, default: 'WEB' })
//   registrationMethod: string;

//   // Reputation System
//   @ApiProperty({ description: 'Reputation score', default: 0 })
//   @Index()
//   @Column({ type: 'int', default: 0 })
//   reputationScore: number;

//   @ApiProperty({ description: 'Total bounty earned', default: 0 })
//   @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
//   totalBountyEarned: number;

//   @ApiProperty({ description: 'Reports submitted', default: 0 })
//   @Column({ type: 'int', default: 0 })
//   reportsSubmitted: number;

//   @ApiProperty({ description: 'Reports accepted', default: 0 })
//   @Column({ type: 'int', default: 0 })
//   reportsAccepted: number;

//   @OneToMany(() => UserSession, (session) => session.user, {
//     cascade: true,
//   })
//   sessions: UserSession[];

//   // Relationships
//   @OneToMany(() => UserRole, (userRole) => userRole.user)
//   roles: UserRole[];

//   @OneToMany(() => UserPermission, (userPermission) => userPermission.user)
//   userPermissions: UserPermission[];

//   @OneToMany(() => InstitutionMemberEntity, (member) => member.user)
//   institutionMemberships: InstitutionMemberEntity[];

//   @OneToMany(() => VulnerabilityReport, (report) => report.assignedTo)
//   assignedReports: VulnerabilityReport[];

//    @OneToMany(() => VulnerabilityReport, (report) => report.reporter)
//   submittedReports: VulnerabilityReport[];


  
//   @BeforeInsert()
//   @BeforeUpdate()
//   async hashPassword(): Promise<void> {
//     if (this.passwordHash && !this.passwordHash.startsWith('$2b$')) {
//       const salt = await bcrypt.genSalt(10);
//       this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
//     }
//   }

//   async validatePassword(password: string): Promise<boolean> {
//     return bcrypt.compare(password, this.passwordHash);
//   }

//   isAccountLocked(): boolean {
//     if (!this.lockedUntil) return false;
//     return new Date() < this.lockedUntil;
//   }

//   incrementFailedAttempts(maxAttempts: number = 5): void {
//     this.failedLoginAttempts += 1;
//     if (this.failedLoginAttempts >= maxAttempts) {
//       this.lockedUntil = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
//     }
//   }

//   resetFailedAttempts(): void {
//     this.failedLoginAttempts = 0;
//     this.lockedUntil = null;
//   }
// }

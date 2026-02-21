import {
  Entity,
  Column,
  OneToMany,
  BeforeInsert,
  BeforeUpdate,
  Index,
} from 'typeorm';
import { Exclude, Expose } from 'class-transformer';
import * as bcrypt from 'bcrypt';
import { UserSession } from './UserSession.entity';
import { ApiProperty } from '@nestjs/swagger';
import { AccountStatus, SecurityLevel } from '../../common/enums/enums';

import { BaseEntityExtended } from './base.entity';
import { UserRole } from './UserRole.entity';
import { InstitutionMember } from './InstitutionMember.entity';
import { VulnerabilityReport } from './VulnerabilityReport.entity';
import { UserPermission } from './user-permission.entity';
import { EncryptedColumn } from 'src/common/decorators/encrypted-column.decorator';

@Entity('users')
export class User extends BaseEntityExtended {
  @ApiProperty({ description: 'User email' })
  @Column({ unique: true, length: 255 })
  email: string;

  @ApiProperty({ description: 'First name' })
  @Column({ length: 100, nullable: true })
  username: string;

  //  password
  @Column({ type: 'int', default: 1 })
  passwordVersion: number;

  @Column({ type: 'timestamptz', default: () => 'NOW()' })
  passwordChangedAt: Date;

  @Column({ type: 'timestamptz' })
  passwordExpiresAt: Date;

  @Exclude()
  @Column({ length: 255, nullable: true })
  passwordHash: string;

  @Exclude()
  @ApiProperty({ description: 'Last password change' })
  @Column({ type: 'timestamp', nullable: true })
  lastPasswordChangeAt: Date;

  // MFA
  @Column({ type: 'boolean', default: false })
  mfaEnabled: boolean;

  @Column({
    type: 'varchar',
    length: 20,
    nullable: true,
    enum: ['totp', 'sms', 'email', 'webauthn'],
  })
  mfaType: string| null;

  @Exclude()
  @EncryptedColumn()
  mfaSecret: string| null;

  @Column('text', { array: true, nullable: true })
  backupCodesHash: string[]| null;


  @ApiProperty({ description: 'Security clearance level', default: 1 })
  @Column({ type: 'int', default: 1 })
  securityClearanceLevel: number;

  
  @Exclude()
  @EncryptedColumn()
  phoneNumber?: string;

  @Column({ type: 'boolean', default: false })
  emailVerified: boolean;

  @Column({ type: 'boolean', default: false })
  phoneVerified: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  verifiedAt: Date;

  // Login Security
  @ApiProperty({ description: 'Is user active?' })
  @Column({ default: true })
  isActive: boolean;

  @ApiProperty({ description: 'Last login timestamp' })
  @Column({ type: 'timestamp', nullable: true })
  lastLoginAt: Date;

  @Column({ type: 'inet', nullable: true })
  lastLoginIp: string;

  @Exclude()
  @ApiProperty({ description: 'Failed login attempts' })
  @Column({ default: 0 })
  failedLoginAttempts: number;

  @Column({ type: 'timestamptz', nullable: true })
  accountLockedUntil: Date;

  @Exclude()
  @ApiProperty({ description: 'Account locked until' })
  @Column({ type: 'timestamp', nullable: true })
  lockedUntil: Date | null;

  @Column({
    type: 'enum',
    enum: SecurityLevel,
    default: SecurityLevel.STANDARD,
  })
  securityLevel: SecurityLevel;

  @Column({ type: 'int', default: 0 })
  riskScore: number;

  // Account Status
  @ApiProperty({
    description: 'Account status',
    enum: AccountStatus,
    default: AccountStatus.PENDING_VERIFICATION,
  })
  @Index()
  @Column({
    type: 'enum',
    enum: AccountStatus,
    default: AccountStatus.PENDING_VERIFICATION,
  })
  accountStatus: AccountStatus;

  // Reputation System
  @ApiProperty({ description: 'Reputation score', default: 0 })
  @Index()
  @Column({ type: 'int', default: 0 })
  reputationScore: number;

  @ApiProperty({ description: 'Total bounty earned', default: 0 })
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  totalBountyEarned: number;

  @ApiProperty({ description: 'Reports submitted', default: 0 })
  @Column({ type: 'int', default: 0 })
  reportsSubmitted: number;

  @ApiProperty({ description: 'Reports accepted', default: 0 })
  @Column({ type: 'int', default: 0 })
  reportsAccepted: number;

  @Exclude() // Add this decorator
  @OneToMany(() => UserSession, (session) => session.user, {
    cascade: true,
  })
  sessions: UserSession[];

  // Relationships

  @OneToMany(() => UserRole, (userRole) => userRole.user)
  roles: UserRole[];

  @OneToMany(() => UserPermission, (userPermission) => userPermission.user)
  userPermissions: UserPermission[];

  @OneToMany(() => InstitutionMember, (member) => member.user)
  institutionMemberships: InstitutionMember[];

  @OneToMany(() => VulnerabilityReport, (report) => report.assignedTo)
  assignedReports: VulnerabilityReport[];



  @BeforeInsert()
  @BeforeUpdate()
  async hashPassword?(): Promise<void> {
    if (this.passwordHash && !this.passwordHash.startsWith('$2b$')) {
      const salt = await bcrypt.genSalt(10);
      this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
    }
  }

  async validatePassword(password: string): Promise<boolean> {
    return bcrypt.compare(password, this.passwordHash);
  }

  isAccountLocked(): boolean {
    if (!this.lockedUntil) return false;
    return new Date() < this.lockedUntil;
  }

  incrementFailedAttempts(maxAttempts: number = 5): void {
    this.failedLoginAttempts += 1;
    if (this.failedLoginAttempts >= maxAttempts) {
      this.lockedUntil = new Date(Date.now() + 15 * 60 * 1000); // Lock for 15 minutes
    }
  }

  resetFailedAttempts(): void {
    this.failedLoginAttempts = 0;
    this.lockedUntil = null;
  }
}

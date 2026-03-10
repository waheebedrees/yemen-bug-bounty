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
} from 'typeorm';
import { BaseEntityExtended } from '../base.entity';

import { User } from './user.entity';
import { SessionActivity } from './session-activity.entity';
import { Exclude } from 'class-transformer';

/**
 * User sessions (refresh tokens, device info).
 */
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

@Entity('user_sessions')
// @Index(['userId', 'isRevoked'])
export class UserSession extends BaseEntityExtended {
  @Column()
  userId: string;

  @Column()
  @Index()
  sessionTokenHash: string;

  @Column({ nullable: true })
  @Index()
  lookupKey: string;

  @Column({ nullable: true })
  parentSessionId: string;

  @Column({ default: false })
  isRememberMe: boolean;

  @Column({ default: false })
  isRisky: boolean;

  @Column({ type: 'varchar', length: 100, nullable: true })
  revocationReason: string;

  @Column({ type: 'int', default: 0 })
  riskScore: number;

  @Column('text', { array: true, nullable: true })
  riskReasons: string[];

  @Column({ default: false })
  isRevoked: boolean;

  @Column({ type: 'timestamp', nullable: true })
  lastActiveAt: Date;

  @Exclude()
  @Column({ type: 'varchar', length: 255 })
  csrfTokenHash: string;

  @Column({ type: 'timestamp' })
  expiresAt: Date;

  @Column({ nullable: true })
  terminatedAt: Date;

  @Column({ nullable: true })
  terminatedReason: string;

  @Column({ type: 'jsonb', default: {} })
  metadata: Record<string, any>;

  @Column({ type: 'timestamp', nullable: true })
  lastRotatedAt: Date;

  @Column({ type: 'jsonb' })
  deviceInfo: {
    deviceType: string;
    deviceId: string;
    ip: string;
    userAgent: string;
    browser: string;
    os: string;
    device: string;
    location?: string;
    platform?: string;
  };

  // Helper methods
  isExpired(): boolean {
    return new Date() > this.expiresAt;
  }

  isValid(): boolean {
    return !this.isRevoked && !this.isExpired();
  }

  updateLastActive(): void {
    this.lastActiveAt = new Date();
  }

  shouldRotate(): boolean {
    if (!this.lastRotatedAt) return false;
    const rotationInterval = this.isRememberMe
      ? 7 * 24 * 60 * 60 * 1000 // 7 days for remember me
      : 24 * 60 * 60 * 1000; // 1 day for regular sessions
    return Date.now() - this.lastRotatedAt.getTime() > rotationInterval;
  }

  @ManyToOne(() => UserSession)
  @JoinColumn({ name: 'parent_session_id' })
  parentSession: UserSession;

  @OneToMany(() => SessionActivity, (activity) => activity.session)
  activities: SessionActivity[];

  @ManyToOne(() => User, (user) => user.sessions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'userId' })
  user: User;
}

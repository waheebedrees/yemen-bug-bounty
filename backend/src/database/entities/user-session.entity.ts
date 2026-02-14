import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from './user.entity';
import { Exclude } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

@Entity('user_sessions')
@Index(['userId', 'isActive'])
@Index(['sessionToken'])
export class UserSession {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => User, (user) => user.sessions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ unique: true })
  sessionToken: string;

  @Column({ type: 'jsonb' })
  deviceInfo: {
    ip: string;
    userAgent: string;
    browser: string;
    os: string;
    device: string;
    location?: string;
    platform?: string;
  };

  @Column({ type: 'timestamp', nullable: true })
  lastActiveAt: Date;

  @Column({ type: 'timestamp' })
  expiresAt: Date;

  @Column({ default: true })
  isActive: boolean;

  @Column({ nullable: true })
  terminatedAt: Date;

  @Column({ nullable: true })
  terminatedReason: string;

  @Column({ type: 'jsonb', default: {} })
  metadata: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Helper methods
  isExpired(): boolean {
    return new Date() > this.expiresAt;
  }

  isValid(): boolean {
    return this.isActive && !this.isExpired();
  }

  updateLastActive(): void {
    this.lastActiveAt = new Date();
  }

  terminate(reason?: string): void {
    this.isActive = false;
    this.terminatedAt = new Date();
  }
}

@Entity('sessions')
export class Session {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @Index()
  sessionTokenHash: string; // Store only the hash, never the raw token

  @Column({ nullable: true })
  @Index()
  lookupKey: string;

  @Column()
  @Index()
  refreshTokenHash: string; // For session rotation

  @ManyToOne(() => User, (user) => user.sessions, { onDelete: 'CASCADE' })
  user: User;

  @Column()
  userId: string;

  @Column({ type: 'jsonb', nullable: true })
  deviceInfo: {
    userAgent: string;
    browser: string;
    os: string;
    device: string;
    ipAddress: string;
    location?: string;
  };

  @Column({ default: false })
  isRevoked: boolean;

  @Column({ type: 'timestamp' })
  expiresAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  lastRotatedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  lastActivityAt: Date;

  @Column({ default: false })
  isRememberMe: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Exclude()
  @Column({ type: 'varchar', length: 255, nullable: true })
  csrfTokenHash: string; // Store as plain text for easy comparison


  isExpired(): boolean {
    return new Date() > this.expiresAt;
  }

  shouldRotate(): boolean {
    if (!this.lastRotatedAt) return false;
    const rotationInterval = this.isRememberMe
      ? 7 * 24 * 60 * 60 * 1000 // 7 days for remember me
      : 24 * 60 * 60 * 1000; // 1 day for regular sessions
    return Date.now() - this.lastRotatedAt.getTime() > rotationInterval;
  }
}

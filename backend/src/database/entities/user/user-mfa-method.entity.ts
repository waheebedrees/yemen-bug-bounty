// src/database/entities/user-mfa-method.entity.ts
import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntityExtended } from '../base.entity';
import { User } from './user.entity';
import { MfaType } from 'src/common/enums';

@Entity('user_mfa_methods')
@Index(['userId', 'type'], { unique: true }) // one verified method per type per user
export class UserMfaMethod extends BaseEntityExtended {
  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'enum', enum: MfaType })
  type: MfaType;

  // Encrypted TOTP secret (only for TOTP). SMS/email methods store null.
  @Column({ type: 'text', nullable: true })
  encryptedSecret: string | null;

  // For SMS/email, you may store the contact used (phone/email) if different from user's main contact.
  // @Column({ type: 'string', nullable: true })
  // contact: string | null; // optional override

  /**
   * Encrypted contact (phone number or email). Stored as JSON string.
   */
  @Column({ type: 'text', nullable: true })
  encryptedContact: string | null;

  @Column({ default: false })
  verified: boolean; // set true after successful setup verification

  @Column({ default: true })
  isPrimary: boolean; // only one primary per user (for login)

  @Column({ type: 'timestamptz', nullable: true })
  lastUsedAt: Date;

  @Column({ default: 0 })
  useCount: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;
}

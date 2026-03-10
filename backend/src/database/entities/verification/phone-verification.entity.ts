import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  OneToOne,
  JoinColumn,
  Index,
  Unique,
  Check,
} from 'typeorm';
import { BaseEntityExtended } from '../base.entity';
import { User } from '../user/user.entity';
import { EncryptedColumn } from 'src/database/transformers/encryption.transformer';
// ============================================================================
// PHONE VERIFICATIONS (NEW)
// ============================================================================
/**
 * Phone number verification (SMS codes).
 */

@Entity('phone_verifications')
// @Index(['userId'])
// @Index(['phoneNumberHash'])
export class PhoneVerification extends BaseEntityExtended {
  @Column({ type: 'uuid' })
  @Index()
  userId: string;

  /** Hashed phone number. */
  @Column({ length: 255 })
  phoneNumberHash: string;

  /** Verification code (encrypted). Consider hashing instead for better security. */
  @EncryptedColumn()
  code: string;

  @Column({ length: 64 }) // SHA-256 hash
  codeHash: string;

  /** Expiration timestamp. */
  @Column({ type: 'timestamptz' })
  expiresAt: Date;

  /** Number of attempts made. */
  @Column({ default: 0 })
  attempts: number;

  /** Whether the code has been used. */
  @Column({ default: false })
  used: boolean;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;
}

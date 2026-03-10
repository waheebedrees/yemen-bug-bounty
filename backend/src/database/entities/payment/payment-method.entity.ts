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
  ValueTransformer,
  ColumnOptions,
  PrimaryColumn,
} from 'typeorm';
import { BaseEntityExtended } from '../base.entity';
import { PaymentMethodType } from '../../../common/enums';
import { EncryptedColumn } from 'src/database/transformers/encryption.transformer';
import { User } from '../user/user.entity';

// ============================================================================
// PAYMENT & TRANSACTION TABLES (NEW)
// ============================================================================

/**
 * User‑saved payment methods (bank accounts, wallets, etc.).
 */
@Entity('payment_methods')
// @Index(['userId'])
// @Index(['type'])
export class PaymentMethod extends BaseEntityExtended {
  @Column({ type: 'uuid' })
  // @Index()
  userId: string;

  /** Type of payment method. */
  @Column({ enum: PaymentMethodType })
  type: PaymentMethodType;

  /** User‑defined label (e.g., 'My Yemen Bank Account'). */
  @Column({ length: 255 })
  label: string;

  /** Encrypted details (account number, wallet address, etc.). */
  @EncryptedColumn({ nullable: false })
  encryptedDetails: any;

  /** Whether this is the default payment method. */
  @Column({ default: false })
  isDefault: boolean;

  /** Whether the method has been verified (e.g., micro‑deposit). */
  @Column({ default: false })
  verified: boolean;

  /** Verification timestamp. */
  @Column({ type: 'timestamptz', nullable: true })
  verifiedAt: Date;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;
}

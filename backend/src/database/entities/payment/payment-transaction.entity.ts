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
import { User } from '../user/user.entity';
import { Bounty } from '../bounty/bounty.entity';
import { Institution } from '../institution/institution.entity';
import {
  PaymentGatewayProvider,
  PaymentTransactionStatus,
} from '../../../common/enums';

/**
 * Payment transactions (both incoming and outgoing).
 */
@Entity('payment_transactions')
// @Index(['userId'])
// @Index(['bountyId'])
// @Index(['institutionId'])
// @Index(['status'])
// @Index(['providerTransactionId'])
export class PaymentTransaction extends BaseEntityExtended {
  @Column({ type: 'uuid' })
  @Index()
  userId: string;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  bountyId: string;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  institutionId: string;

  /** Amount in the transaction currency. */
  @Column({ type: 'decimal', precision: 15, scale: 2 })
  // @Check(`"amount" >= 0`)
  amount: number;

  /** Currency code (ISO 4217). */
  @Column({ length: 3 })
  currency: string;

  /** Amount in Yemeni Rial (if converted). */
  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  yemeniRialAmount: number;

  /** Exchange rate used. */
  @Column({ type: 'decimal', precision: 10, scale: 4, nullable: true })
  exchangeRate: number;

  /** Payment gateway provider. */
  @Column({ enum: PaymentGatewayProvider })
  provider: PaymentGatewayProvider;

  /** Status of the transaction. */
  @Column({
    enum: PaymentTransactionStatus,
    default: PaymentTransactionStatus.DRAFT,
  })
  status: PaymentTransactionStatus;

  /** Internal reference (e.g., invoice number). */
  @Column({ nullable: true, length: 255 })
  reference: string;

  /** Provider's transaction ID. */
  @Column({ nullable: true, length: 255 })
  providerTransactionId: string;

  /** Provider's status (raw). */
  @Column({ nullable: true, length: 50 })
  providerStatus: string;

  /** Additional provider data. */
  @Column({ type: 'jsonb', nullable: true })
  providerData: any;

  /** Full provider response (for debugging). */
  @Column({ type: 'jsonb', nullable: true })
  providerResponse: any;

  /** URL to proof of payment. */
  @Column({ nullable: true, length: 500 })
  proofUrl: string;

  /** Notes (internal). */
  @Column({ type: 'text', nullable: true })
  notes: string;

  /** Error message if failed. */
  @Column({ nullable: true, length: 500 })
  error: string;

  /** Timestamp when requested. */
  @Column({ type: 'timestamptz' })
  requestedAt: Date;

  /** Timestamp when processed by provider. */
  @Column({ type: 'timestamptz', nullable: true })
  processedAt: Date;

  /** Timestamp when completed. */
  @Column({ type: 'timestamptz', nullable: true })
  completedAt: Date;

  /** Timestamp when failed. */
  @Column({ type: 'timestamptz', nullable: true })
  failedAt: Date;

  /** Timestamp when cancelled. */
  @Column({ type: 'timestamptz', nullable: true })
  cancelledAt: Date;

  /** Timestamp when refunded. */
  @Column({ type: 'timestamptz', nullable: true })
  refundedAt: Date;

  /** Reason for refund. */
  @Column({ nullable: true, length: 255 })
  refundReason: string;

  /** Idempotency key (to prevent duplicate processing). */
  @Column({ nullable: true, length: 255 })
  idempotencyKey: string;

  /** Redirect URL (for off‑site payment). */
  @Column({ nullable: true, length: 500 })
  redirectUrl: string;

  /** QR code (if applicable). */
  @Column({ nullable: true, length: 500 })
  qrCode: string;

  /** Expiration timestamp. */
  @Column({ type: 'timestamptz', nullable: true })
  expiresAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => Bounty)
  @JoinColumn({ name: 'bountyId' })
  bounty?: Bounty;

  @ManyToOne(() => Institution)
  @JoinColumn({ name: 'institutionId' })
  institution?: Institution;
}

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
import { User } from '../user/user.entity';
import { BountyStatus } from '../../../common/enums';
import { VulnerabilityReport } from '../report/vulnerability-report.entity';

// ============================================================================
// BOUNTIES & PAYMENTS
// ============================================================================

/**
 * Bounty awarded for a vulnerability report.
 */
@Entity('bounties')
// @Index(['reportId'], { unique: true })
// @Index(['bountyStatus'])
// @Index(['approvedByUserId'])
export class Bounty extends BaseEntityExtended {
  @Column({ type: 'uuid' })
  // @Index()
  reportId: string;

  /** Base bounty amount (USD). */
  @Column({ type: 'decimal', precision: 15, scale: 2 })
  // @Check(`"baseAmount" >= 0`)
  baseAmount: number;

  /** Bonus amount (USD). */
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  // @Check(`"bonusAmount" >= 0`)
  bonusAmount: number;

  /** Total amount (base + bonus), generated column. */
  @Column({
    type: 'decimal',
    precision: 15,
    scale: 2,
    generatedType: 'STORED',
    asExpression: 'base_amount + bonus_amount',
  })
  totalAmount: number;

  /** Currency of the bounty (usually USD). */
  @Column({ length: 3, default: 'USD' })
  currency: string;

  /** Amount in Yemeni Rial (if applicable). */
  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  yemeniRialAmount: number;

  /** Exchange rate used for conversion. */
  @Column({ type: 'decimal', precision: 10, scale: 4, nullable: true })
  exchangeRate: number;

  /** Date of exchange rate. */
  @Column({ type: 'date', nullable: true })
  exchangeRateDate: Date;

  /** Status of the bounty. */
  @Column({ enum: BountyStatus, default: BountyStatus.PENDING })
  bountyStatus: BountyStatus;

  /** User ID who approved the bounty. */
  @Column({ type: 'uuid', nullable: true })
  // @Index()
  approvedByUserId: string;

  /** Timestamp of approval. */
  @Column({ type: 'timestamptz', nullable: true })
  approvedAt: Date;

  /** Approval notes. */
  @Column({ type: 'text', nullable: true })
  approvalNotes: string;

  /** Whether Yemeni compliance approval has been obtained. */
  @Column({ default: false })
  yemeniComplianceApproved: boolean;

  /** User ID of Yemeni compliance officer. */
  @Column({ type: 'uuid', nullable: true })
  // @Index()
  yemeniComplianceOfficerId: string;

  /** Timestamp of Yemeni compliance approval. */
  @Column({ type: 'timestamptz', nullable: true })
  yemeniComplianceApprovedAt: Date;

  /** Notes from Yemeni compliance. */
  @Column({ type: 'text', nullable: true })
  yemeniComplianceNotes: string;

  /** User ID who rejected the bounty. */
  @Column({ type: 'uuid', nullable: true })
  // @Index()
  rejectedByUserId: string;

  /** Timestamp of rejection. */
  @Column({ type: 'timestamptz', nullable: true })
  rejectedAt: Date;

  /** Reason for rejection. */
  @Column({ type: 'text', nullable: true })
  rejectionReason: string;

  /** Payment method used. */
  @Column({ nullable: true, length: 50 })
  paymentMethod: string;

  /** Payment reference (e.g., transaction ID). */
  @Column({ nullable: true, length: 255 })
  paymentReference: string;

  /** User ID who processed the payment. */
  @Column({ type: 'uuid', nullable: true })
  // @Index()
  paidByUserId: string;

  /** Timestamp of payment. */
  @Column({ type: 'timestamptz', nullable: true })
  paidAt: Date;

  /** URL to payment proof document. */
  @Column({ nullable: true, length: 500 })
  paymentProofUrl: string;

  /** Transaction ID from payment provider. */
  @Column({ nullable: true, length: 255 })
  transactionId: string;

  @OneToOne(() => VulnerabilityReport)
  @JoinColumn({ name: 'reportId' })
  report: VulnerabilityReport;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'approvedByUserId' })
  approver?: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'yemeniComplianceOfficerId' })
  complianceOfficer?: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'paidByUserId' })
  payer?: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'rejectedByUserId' })
  rejecter?: User;
}

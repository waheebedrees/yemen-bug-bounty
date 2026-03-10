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
import { PaymentTransactionStatus } from '../../../common/enums';
import { Bounty } from './bounty.entity';
import { Institution } from '../institution/institution.entity';
import { YemeniRegulatoryReport } from '../compliance/yemeni-regulatory-report.entity';

/**
 * Detailed payment transaction for a bounty.
 */
// @Entity('bounty_payments')
// @Index(['bountyId'])
// @Index(['hackerId'])
// @Index(['institutionId'])
// @Index(['paymentStatus'])
export class BountyPayment extends BaseEntityExtended {
  @Column({ type: 'uuid' })
  @Index()
  bountyId: string;

  @Column({ type: 'uuid' })
  @Index()
  hackerId: string;

  @Column({ type: 'uuid' })
  @Index()
  institutionId: string;

  /** Requested amount (in requestedCurrency). */
  @Column({ type: 'decimal', precision: 15, scale: 2 })
  @Check(`"requestedAmount" >= 0`)
  requestedAmount: number;

  /** Currency of requested amount. */
  @Column({ length: 3, default: 'USD' })
  requestedCurrency: string;

  /** Approved amount (in approvedCurrency). */
  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  @Check(`"approvedAmount" >= 0`)
  approvedAmount: number;

  /** Amount actually paid (in paidCurrency). */
  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  @Check(`"paidAmount" >= 0`)
  paidAmount: number;

  /** Exchange rate used for conversion to YER (if applicable). */
  @Column({ type: 'decimal', precision: 10, scale: 4, nullable: true })
  @Check(`"exchangeRate" > 0`)
  exchangeRate: number;

  /** Amount in Yemeni Rial (if paid in YER). */
  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  yemeniRialAmount: number;

  /** Date of exchange rate. */
  @Column({ type: 'date', nullable: true })
  exchangeRateDate: Date;

  /** Provider of exchange rate. */
  @Column({ nullable: true, length: 50 })
  exchangeRateProvider: string;

  /** Payment method used. */
  @Column({ length: 50 })
  paymentMethod: string;

  /** Payment provider (e.g., BANK_YEMEN, WESTERN_UNION). */
  @Column({ nullable: true, length: 50 })
  paymentProvider: string;

  /** Yemeni bank transaction reference. */
  @Column({ nullable: true, length: 255 })
  yemeniBankTransactionRef: string;

  /** Central Bank of Yemen reference (if reported). */
  @Column({ nullable: true, length: 255 })
  yemeniCentralBankRef: string;

  /** Hashed Western Union MTCN. */
  @Column({ nullable: true, length: 255 })
  westernUnionMtcnHash: string;

  /** Whether Yemeni tax was deducted. */
  @Column({ default: false })
  yemeniTaxDeducted: boolean;

  /** Tax amount deducted. */
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  @Check(`"taxAmount" >= 0`)
  taxAmount: number;

  /** Tax percentage applied. */
  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  @Check(`"taxPercentage" >= 0 AND "taxPercentage" <= 100`)
  taxPercentage: number;

  /** URL to tax certificate. */
  @Column({ nullable: true, length: 500 })
  taxCertificateUrl: string;

  /** Whether Central Bank approval was obtained. */
  @Column({ default: false })
  centralBankApprovalObtained: boolean;

  /** Central Bank approval reference. */
  @Column({ nullable: true, length: 100 })
  centralBankApprovalRef: string;

  /** Whether the payment was reported to Yemeni authorities. */
  @Column({ default: false })
  reportedToYemeniAuthorities: boolean;

  /** ID of the regulatory report (if applicable). */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  regulatoryReportId: string;

  /** Results of compliance checks. */
  @Column({ nullable: true })
  yemeniSanctionsCheckPassed: boolean;

  @Column({ nullable: true })
  yemeniPepCheckPassed: boolean;

  @Column({ nullable: true })
  yemeniAmlCheckPassed: boolean;

  /** Payment transaction status. */
  @Column({
    enum: PaymentTransactionStatus,
    default: PaymentTransactionStatus.DRAFT,
  })
  paymentStatus: PaymentTransactionStatus;

  /** Reason for hold (if status = ON_HOLD). */
  @Column({ type: 'text', nullable: true })
  yemeniHoldReason: string;

  /** Yemeni compliance notes. */
  @Column({ type: 'text', nullable: true })
  yemeniComplianceNotes: string;

  /** Timestamps. */
  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  requestedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  yemeniComplianceCheckAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  approvedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  processedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  completedAt: Date;

  /** Number of Yemeni business days taken. */
  @Column({ nullable: true })
  yemeniBusinessDaysTaken: number;

  /** Internal notes. */
  @Column({ type: 'text', nullable: true })
  internalNotes: string;

  /** Notes for the hacker. */
  @Column({ type: 'text', nullable: true })
  hackerNotes: string;

  /** User ID of compliance officer handling this payment. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  yemeniComplianceOfficerId: string;

  /** User ID of auditor. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  yemeniAuditorId: string;

  @ManyToOne(() => Bounty)
  @JoinColumn({ name: 'bountyId' })
  bounty: Bounty;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'hackerId' })
  hacker: User;

  @ManyToOne(() => Institution)
  @JoinColumn({ name: 'institutionId' })
  institution: Institution;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'yemeniComplianceOfficerId' })
  complianceOfficer?: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'yemeniAuditorId' })
  auditor?: User;

  @ManyToOne(() => YemeniRegulatoryReport, { nullable: true })
  @JoinColumn({ name: 'regulatoryReportId' })
  regulatoryReport?: YemeniRegulatoryReport;
}

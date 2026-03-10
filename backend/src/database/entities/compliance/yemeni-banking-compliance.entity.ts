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
import { KycLevel } from '../../../common/enums';
import { User } from '../user/user.entity';
import { YemeniBank } from './yemeni-bank.entity';

/**
 * Compliance records for users/institutions regarding Yemeni banking regulations.
 * Tracks KYC/AML status, transaction limits, and sanctions screening.
 */
@Entity('yemeni_banking_compliance')
// @Index(['userId'])
// @Index(['bankCode'])
// @Index(['complianceStatus'])
export class YemeniBankingCompliance extends BaseEntityExtended {
  @Column({ type: 'uuid' })
  @Index()
  userId: string;

  /** Bank code (references YemeniBank). */
  @Column({ length: 10 })
  bankCode: string;

  /** Type of bank account (SAVINGS, CHECKING, etc.). */
  @Column({ default: 'SAVINGS', length: 50 })
  accountType: string;

  /** Hashed bank account number. */
  @Column({ length: 255 })
  accountNumberHash: string;

  /** Hashed account holder name. */
  @Column({ nullable: true, length: 255 })
  accountHolderNameHash: string;

  /** City where the bank branch is located. */
  @Column({ nullable: true, length: 100 })
  branchCity: string;

  /** Branch code (if applicable). */
  @Column({ nullable: true, length: 50 })
  branchCode: string;

  /** Hashed national ID number. */
  @Column({ length: 255 })
  nationalIdHash: string;

  /** Type of national ID used. */
  @Column({ default: 'YEMENI_NATIONAL_ID', length: 50 })
  nationalIdType: string;

  /** Whether the account is registered with the Central Bank of Yemen. */
  @Column({ default: false })
  centralBankRegistered: boolean;

  /** Reference number from Central Bank registration. */
  @Column({ nullable: true, length: 100 })
  centralBankReference: string;

  /** Whether the user is registered for tax purposes. */
  @Column({ default: false })
  taxRegistered: boolean;

  /** Hashed tax number. */
  @Column({ nullable: true, length: 255 })
  taxNumberHash: string;

  /** URL to tax certificate document. */
  @Column({ nullable: true, length: 500 })
  taxCertificateUrl: string;

  /** Whether AML check passed. */
  @Column({ default: false })
  amlCheckPassed: boolean;

  /** Date of last AML check. */
  @Column({ type: 'date', nullable: true })
  amlCheckDate: Date;

  /** Reference ID for AML check. */
  @Column({ nullable: true, length: 100 })
  amlCheckReference: string;

  /** Whether KYC process is completed. */
  @Column({ default: false })
  kycCompleted: boolean;

  /** Timestamp of KYC completion. */
  @Column({ type: 'timestamptz', nullable: true })
  kycCompletedAt: Date;

  /** KYC level achieved. */
  @Column({ enum: KycLevel, default: KycLevel.BASIC })
  kycLevel: KycLevel;

  /** Whether sanctions screening passed. */
  @Column({ default: false })
  sanctionsCheckPassed: boolean;

  /** Date of last sanctions screening. */
  @Column({ type: 'date', nullable: true })
  sanctionsCheckDate: Date;

  /** Monthly payment limit in USD. */
  @Column({ type: 'decimal', precision: 12, scale: 2, default: 5000.0 })
  // @Check(`"monthlyPaymentLimitUsd" >= 0`)
  monthlyPaymentLimitUsd: number;

  /** Single transaction limit in USD. */
  @Column({ type: 'decimal', precision: 12, scale: 2, default: 1000.0 })
  // @Check(`"singleTransactionLimitUsd" >= 0`)
  singleTransactionLimitUsd: number;

  /** Annual payment limit in USD. */
  @Column({ type: 'decimal', precision: 12, scale: 2, default: 50000.0 })
  // @Check(`"annualPaymentLimitUsd" >= 0`)
  annualPaymentLimitUsd: number;

  /** Overall compliance status (e.g., PENDING, APPROVED, REJECTED). */
  @Column({ default: 'PENDING', length: 50 })
  complianceStatus: string;

  /** Whether this compliance record is active. */
  @Column({ default: true })
  isActive: boolean;

  /** Timestamp when compliance was granted. */
  @Column({ type: 'timestamptz', nullable: true })
  activatedAt: Date;

  /** Timestamp when compliance was deactivated. */
  @Column({ type: 'timestamptz', nullable: true })
  deactivatedAt: Date;

  /** User ID of the compliance officer handling this record. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  complianceOfficerId: string;

  /** Timestamp of last compliance review. */
  @Column({ type: 'timestamptz', nullable: true })
  lastComplianceReview: Date;

  /** Timestamp of next scheduled compliance review. */
  @Column({ type: 'timestamptz', nullable: true })
  nextComplianceReview: Date;

  /** Internal compliance notes. */
  @Column({ type: 'text', nullable: true })
  complianceNotes: string;

  /** Reason for rejection (if complianceStatus = REJECTED). */
  @Column({ type: 'text', nullable: true })
  rejectionReason: string;

  // Relations
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => YemeniBank)
  @JoinColumn({ name: 'bankCode', referencedColumnName: 'bankCode' })
  bank: YemeniBank;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'complianceOfficerId' })
  complianceOfficer?: User;
}

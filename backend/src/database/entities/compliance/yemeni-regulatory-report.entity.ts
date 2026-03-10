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

/**
 * Regulatory reports submitted to Yemeni authorities.
 * Used for compliance with Central Bank and other regulators.
 */
@Entity('yemeni_regulatory_reports')
// @Index(['reportType', 'reportingPeriodStart', 'reportingPeriodEnd'])
// @Index(['submissionStatus'])
export class YemeniRegulatoryReport extends BaseEntityExtended {
  /** Type of report (e.g., MONTHLY_TRANSACTIONS, SUSPICIOUS_ACTIVITY). */
  @Column({ length: 100 })
  reportType: string;

  /** Start of the reporting period. */
  @Column({ type: 'date' })
  reportingPeriodStart: Date;

  /** End of the reporting period. */
  @Column({ type: 'date' })
  reportingPeriodEnd: Date;

  /** Year of the report. */
  @Column()
  reportYear: number;

  /** Month of the report (if applicable). */
  @Column({ nullable: true })
  reportMonth: number;

  /** Quarter of the report (if applicable). */
  @Column({ nullable: true })
  reportQuarter: number;

  /** Actual report data (JSON). */
  @Column({ type: 'jsonb' })
  reportData: any;

  /** Hash of the report data for integrity verification. */
  @Column({ length: 64 })
  reportHash: string;

  /** Format of the report (JSON, CSV, PDF, etc.). */
  @Column({ default: 'JSON', length: 20 })
  reportFormat: string;

  /** Target authority (e.g., 'Central Bank of Yemen', 'Ministry of Finance'). */
  @Column({ length: 255 })
  targetAuthority: string;

  /** Specific department within the authority. */
  @Column({ nullable: true, length: 255 })
  authorityDepartment: string;

  /** Contact person at the authority. */
  @Column({ nullable: true, length: 255 })
  authorityContact: string;

  /** Submission status (DRAFT, SUBMITTED, ACKNOWLEDGED, etc.). */
  @Column({ default: 'DRAFT', length: 50 })
  submissionStatus: string;

  /** Timestamp when the report was submitted. */
  @Column({ type: 'timestamptz', nullable: true })
  submittedAt: Date;

  /** Method used for submission (e.g., 'EMAIL', 'PORTAL', 'API'). */
  @Column({ nullable: true, length: 50 })
  submissionMethod: string;

  /** Reference ID provided by the authority upon submission. */
  @Column({ nullable: true, length: 100 })
  authorityReferenceId: string;

  /** Confirmation message or receipt from authority. */
  @Column({ type: 'text', nullable: true })
  submissionConfirmation: string;

  /** Whether this is a resubmission of a previous report. */
  @Column({ default: false })
  isResubmission: boolean;

  /** ID of the original report if this is a resubmission. */
  @Column({ type: 'uuid', nullable: true })
  // @Index()
  originalReportId: string;

  /** Reason for resubmission. */
  @Column({ type: 'text', nullable: true })
  resubmissionReason: string;

  /** User ID of the person who generated the report. */
  @Column({ type: 'uuid' })
  // @Index()
  generatedByUserId: string;

  /** User ID of the person who reviewed the report before submission. */
  @Column({ type: 'uuid', nullable: true })
  // @Index()
  reviewedByUserId: string;

  /** Timestamp of review. */
  @Column({ type: 'timestamptz', nullable: true })
  reviewedAt: Date;

  /** User ID of the person who submitted the report. */
  @Column({ type: 'uuid', nullable: true })
  // @Index()
  submittedByUserId: string;

  /** Retention period in years (regulatory requirement). */
  @Column({ default: 7 })
  retentionPeriodYears: number;

  /** Archival status (LIVE, ARCHIVED, PURGED). */
  @Column({ default: 'LIVE', length: 20 })
  archivalStatus: string;

  // Relations
  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'generatedByUserId' })
  generatedBy?: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'reviewedByUserId' })
  reviewedBy?: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'submittedByUserId' })
  submittedBy?: User;

  @ManyToOne(() => YemeniRegulatoryReport, { nullable: true })
  @JoinColumn({ name: 'originalReportId' })
  originalReport?: YemeniRegulatoryReport;
}

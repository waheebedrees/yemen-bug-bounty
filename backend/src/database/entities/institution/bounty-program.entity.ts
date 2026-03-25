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
import {
  InstitutionMembershipType,
  PaymentMethodType,
  ProgramStatus,
  ProgramVisibility,
} from '../../../common/enums';
import { User } from '../user/user.entity';
import { Institution } from './institution.entity';

// ============================================================================
// BOUNTY PROGRAMS
// ============================================================================

/**
 * A bug bounty program run by an institution.
 */
@Entity('bounty_programs')
@Index(['institutionId'])
@Index(['slug'], { unique: true })
@Index(['programStatus'])
@Index(['visibility'])
export class BountyProgram extends BaseEntityExtended {
  @Column({ type: 'uuid' })
  // @Index()
  institutionId: string;

  /** Program name (English). */
  @Column({ length: 255 })
  name: string;

  /** Program name (Arabic). */
  @Column({ nullable: true, length: 255 })
  nameArabic: string;

  /** URL‑friendly slug (unique). */
  @Column({ unique: true, length: 100 })
  slug: string;

  /** Full description (English). */
  @Column({ type: 'text', nullable: true })
  description: string;

  /** Full description (Arabic). */
  @Column({ type: 'text', nullable: true })
  descriptionArabic: string;

  /** Short description (English). */
  @Column({ type: 'text', nullable: true })
  shortDescription: string;

  /** Short description (Arabic). */
  @Column({ type: 'text', nullable: true })
  shortDescriptionArabic: string;

  /** Scope document (English). */
  @Column({ type: 'text', nullable: true })
  scopeDocument: string;

  /** Scope document (Arabic). */
  @Column({ type: 'text', nullable: true })
  scopeDocumentArabic: string;

  /** In‑scope assets (JSON). */
  @Column({ type: 'jsonb', nullable: true })
  inScopeAssets: any;

  /** Out‑of‑scope assets (JSON). */
  @Column({ type: 'jsonb', nullable: true })
  outOfScopeAssets: any;

  /** Rules of engagement (English). */
  @Column({ type: 'text', nullable: true })
  rulesOfEngagement: string;

  /** Rules of engagement (Arabic). */
  @Column({ type: 'text', nullable: true })
  rulesOfEngagementArabic: string;

  /** Testing guidelines (English). */
  @Column({ type: 'text', nullable: true })
  testingGuidelines: string;

  /** Testing guidelines (Arabic). */
  @Column({ type: 'text', nullable: true })
  testingGuidelinesArabic: string;

  /** Prohibited actions (English). */
  @Column({ type: 'text', nullable: true })
  prohibitedActions: string;

  /** Prohibited actions (Arabic). */
  @Column({ type: 'text', nullable: true })
  prohibitedActionsArabic: string;

  /** Legal terms (English). */
  @Column({ type: 'text', nullable: true })
  legalTerms: string;

  /** Legal terms (Arabic). */
  @Column({ type: 'text', nullable: true })
  legalTermsArabic: string;

  /** Whether safe harbor policy is included. */
  @Column({ default: true })
  safeHarborPolicy: boolean;

  /** Whether the program is compliant with Yemeni laws. */
  @Column({ default: true })
  yemeniLawsCompliant: boolean;

  /** Applicable Yemeni laws (array). */
  @Column({ type: 'jsonb', nullable: true })
  applicableYemeniLaws: string[];

  /** Whether Yemeni residency is required for researchers. */
  @Column({ default: false })
  requiresYemeniResidency: boolean;

  /** Whether ministry approval is required. */
  @Column({ default: false })
  yemeniMinistryApproval: boolean;

  /** Reference ID of ministry approval. */
  @Column({ nullable: true, length: 100 })
  ministryApprovalReference: string;

  /** Bounty table (mapping severity to reward amounts). */
  @Column({ type: 'jsonb', nullable: true })
  bountyTable: any;

  /** Default currency for bounties. */
  @Column({ length: 3, default: 'USD' })
  currency: string;

  /** Whether Yemeni Rial is accepted. */
  @Column({ default: true })
  acceptYemeniRial: boolean;

  /** Exchange rate between USD and YER (if applicable). */
  @Column({ type: 'decimal', precision: 10, scale: 4, nullable: true })
  // @Check(`"rialExchangeRate" > 0`)
  rialExchangeRate: number;

  /** Accepted payment methods for this program. */
  @Column({
    enum: PaymentMethodType,
    default: PaymentMethodType.BANK_TRANSFER_YEMEN,
  })
  acceptedPaymentMethods: PaymentMethodType;

  /** Whether a Yemeni bank account is required for payout. */
  @Column({ default: true })
  requireYemeniBankAccount: boolean;

  /** Whether tax documentation is required. */
  @Column({ default: false })
  requireTaxDocument: boolean;

  /** Threshold above which tax documentation is required (USD). */
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  // @Check(`"taxDocumentThresholdUsd" >= 0`)
  taxDocumentThresholdUsd: number;

  /** Whether anonymous reports are allowed. */
  @Column({ default: false })
  allowAnonymousReports: boolean;

  /** Whether PGP encryption is required for communication. */
  @Column({ default: false })
  requirePgpEncryption: boolean;

  /** Whether VPN use is required. */
  @Column({ default: false })
  requireVpn: boolean;

  /** Whether 2FA is required for researchers. */
  @Column({ default: true })
  require2faForResearchers: boolean;

  /** Whether auto‑triage is enabled (AI‑assisted). */
  @Column({ default: false })
  autoTriageEnabled: boolean;

  /** Current program status. */
  @Column({ enum: ProgramStatus, default: ProgramStatus.DRAFT })
  programStatus: ProgramStatus;

  /** Visibility of the program. */
  @Column({ enum: ProgramVisibility, default: ProgramVisibility.PRIVATE })
  visibility: ProgramVisibility;

  /** Whether the program targets Yemeni students. */
  @Column({ default: false })
  targetYemeniStudents: boolean;

  /** List of targeted Yemeni universities (if any). */
  @Column({ type: 'jsonb', nullable: true })
  targetYemeniUniversities: string[];

  /** List of targeted governorates within Yemen. */
  @Column({ type: 'jsonb', nullable: true })
  yemeniGovernorateTarget: string[];

  /** Program start date. */
  @Column({ type: 'timestamptz', nullable: true })
  startDate: Date;

  /** Program end date (null = ongoing). */
  @Column({ type: 'timestamptz', nullable: true })
  endDate: Date;

  /** Whether to exclude Yemeni holidays from deadlines. */
  @Column({ default: true })
  excludeYemeniHolidays: boolean;

  /** Grace period (days) after a holiday. */
  @Column({ default: 7 })
  holidayGracePeriodDays: number;

  /** Counters. */
  @Column({ default: 0 })
  totalReports: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  totalBountiesPaid: number;

  @Column({ nullable: true, length: 20 })
  averageSeverity: string;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  acceptanceRate: number;

  @Column({ nullable: true })
  averageTimeToTriage: number;

  @Column({ nullable: true })
  averageTimeToResolution: number;

  @Column({ default: 0 })
  totalYemeniResearchers: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  totalYemeniBountiesPaid: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  yemeniAcceptanceRate: number;

  @Column({ type: 'uuid', nullable: true })
  // @Index()
  createdByUserId: string;

  @Column({ type: 'uuid', nullable: true })
  // @Index()
  lastModifiedByUserId: string;

  @ManyToOne(() => Institution)
  @JoinColumn({ name: 'institutionId' })
  institution: Institution;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'createdByUserId' })
  createdBy?: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'lastModifiedByUserId' })
  lastModifiedBy?: User;
}

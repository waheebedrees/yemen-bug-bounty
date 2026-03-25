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
import {
  InstitutionType,
  InstitutionVerificationStatus,
  PaymentMethodType,
} from '../../../common/enums';
import { User } from '../user/user.entity';
import { YemeniBank } from '../compliance/yemeni-bank.entity';

/**
 * Organizations (companies, government entities, universities) running bug bounty programs.
 */
@Entity('institutions')
@Index(['name'])
@Index(['institutionType'])
@Index(['verificationStatus'])
export class Institution extends BaseEntityExtended {
  /** Institution name (English). */
  @Column({ type: 'varchar', length: 200 })
  name: string;

  /** Institution name (Arabic). */
  @Column({ type: 'varchar', length: 200, nullable: true })
  nameArabic: string | null;

  /** Legal name (English). */
  @Column({ type: 'varchar', length: 200, nullable: true })
  legalName: string | null;

  /** Legal name (Arabic). */
  @Column({ type: 'varchar', length: 200, nullable: true })
  legalNameArabic: string | null;

  /** Description (English). */
  @Column({ type: 'text', nullable: true })
  description: string | null;

  /** Description (Arabic). */
  @Column({ type: 'text', nullable: true })
  descriptionArabic: string | null;

  /** General contact email. */
  @Column({ type: 'varchar', nullable: true, length: 255 })
  contactEmail: string | null;

  /** Dedicated security contact email. */
  @Column({ type: 'varchar', nullable: true, length: 255 })
  securityEmail: string | null;

  /** Website URL. */
  @Column({ type: 'varchar', nullable: true, length: 500 })
  websiteUrl: string | null;

  /** Country code (default YE). */
  @Column({ length: 2, default: 'YE' })
  countryCode: string;

  /** Governorate (if in Yemen). */
  @Column({ type: 'varchar', nullable: true, length: 100 })
  governorate: string | null;

  /** City. */
  @Column({ type: 'varchar', nullable: true, length: 100 })
  city: string | null;

  /** Physical address (English). */
  @Column({ type: 'text', nullable: true })
  address: string | null;

  /** Physical address (Arabic). */
  @Column({ type: 'text', nullable: true })
  addressArabic: string | null;

  /** Type of institution. */
  @Column({ enum: InstitutionType })
  institutionType: InstitutionType;

  /** Industry sector (e.g., 'Banking', 'Telecom'). */
  @Column({ type: 'varchar', nullable: true, length: 100 })
  sector: string | null;

  /** Sub‑sector. */
  @Column({ type: 'varchar', nullable: true, length: 100 })
  subSector: string | null;

  /** Yemeni commercial registration number. */
  @Column({ type: 'varchar', nullable: true, length: 50 })
  yemeniRegistrationNumber: string | null;

  /** Yemeni tax number. */
  @Column({ type: 'varchar', nullable: true, length: 50 })
  yemeniTaxNumber: string;

  /** Ministry affiliation (e.g., 'Ministry of Telecommunications'). */
  @Column({ type: 'varchar', nullable: true, length: 100 })
  yemeniMinistryAffiliation: string | null;

  /** Verification status by platform. */
  @Column({
    enum: InstitutionVerificationStatus,
    default: InstitutionVerificationStatus.PENDING,
  })
  verificationStatus: InstitutionVerificationStatus;

  /** Additional verification data (JSON). */
  @Column({ type: 'jsonb', nullable: true })
  verificationData: any | null;

  /** Timestamp of verification. */
  @Column({ type: 'timestamptz', nullable: true })
  verifiedAt: Date | null;

  /** User ID of the verifier. */
  @Column({ type: 'uuid', nullable: true })
  // @Index()
  verifiedByUserId: string | null;

  /** Verification notes. */
  @Column({ type: 'text', nullable: true })
  verificationNotes: string;

  /** Security maturity level (e.g., 'BASIC', 'ADVANCED'). */
  @Column({ default: 'BASIC', length: 20 })
  securityMaturityLevel: string;

  /** Compliance frameworks adopted (e.g., ['ISO27001', 'NIST']). */
  @Column({ type: 'jsonb', nullable: true })
  complianceFrameworks: string[];

  /** Security certifications held. */
  @Column({ type: 'jsonb', nullable: true })
  securityCertifications: string[];

  /** Whether the institution currently runs a bounty program. */
  @Column({ default: false })
  hasBountyProgram: boolean;

  /** Minimum bounty amount (USD). */
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 50.0 })
  // @Check(`"minBountyAmount" >= 0`)
  minBountyAmount: number;

  /** Maximum bounty amount (USD). */
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 10000.0 })
  // @Check(`"maxBountyAmount" >= 0 AND "maxBountyAmount" >= "minBountyAmount"`)
  maxBountyAmount: number;

  /** Default bounty currency. */
  @Column({ length: 3, default: 'USD' })
  bountyCurrency: string;

  /** Accepted payment methods (array). */

  @Column({
    enum: PaymentMethodType,
    default: PaymentMethodType.BANK_TRANSFER_YEMEN,
  })
  acceptedPaymentMethods: PaymentMethodType;

  /** Standard payment terms in days (e.g., 30 days after report acceptance). */
  @Column({ default: 30 })
  paymentTermsDays: number;

  /** Whether auto‑payment is enabled (for approved bounties). */
  @Column({ default: false })
  autoPaymentEnabled: boolean;

  /** Yemeni bank code for institutional payouts. */
  @Column({ nullable: true, length: 10 })
  yemeniBankCode: string;

  /** Hashed Yemeni bank account number. */
  @Column({ nullable: true, length: 255 })
  yemeniBankAccountHash: string;

  /** Overall status of the institution (ACTIVE, SUSPENDED, etc.). */
  @Column({ default: 'ACTIVE', length: 20 })
  status: string;

  /** Counters. */
  @Column({ default: 0 })
  totalPrograms: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  totalBountiesPaid: number;

  @Column({ default: 0 })
  totalReports: number;

  @Column({ default: 0 })
  totalYemeniResearchers: number;

  /** User ID of the creator. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  createdByUserId: string;

  /** User ID of last modifier. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  lastModifiedByUserId: string;

  // Relations
  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'verifiedByUserId' })
  verifiedBy?: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'createdByUserId' })
  createdBy?: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'lastModifiedByUserId' })
  lastModifiedBy?: User;

  @ManyToOne(() => YemeniBank, { nullable: true })
  @JoinColumn({ name: 'yemeniBankCode', referencedColumnName: 'bankCode' })
  yemeniBank?: YemeniBank;
}

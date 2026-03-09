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
import { InstitutionType, InstitutionVerificationStatus } from '../enums';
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
  @Column({ length: 200 })
  name: string;

  /** Institution name (Arabic). */
  @Column({ length: 200, nullable: true })
  nameArabic: string;

  /** Legal name (English). */
  @Column({ length: 200, nullable: true })
  legalName: string;

  /** Legal name (Arabic). */
  @Column({ length: 200, nullable: true })
  legalNameArabic: string;

  /** Description (English). */
  @Column({ type: 'text', nullable: true })
  description: string;

  /** Description (Arabic). */
  @Column({ type: 'text', nullable: true })
  descriptionArabic: string;

  /** General contact email. */
  @Column({ nullable: true, length: 255 })
  contactEmail: string;

  /** Dedicated security contact email. */
  @Column({ nullable: true, length: 255 })
  securityEmail: string;

  /** Website URL. */
  @Column({ nullable: true, length: 500 })
  websiteUrl: string;

  /** Country code (default YE). */
  @Column({ length: 2, default: 'YE' })
  countryCode: string;

  /** Governorate (if in Yemen). */
  @Column({ nullable: true, length: 100 })
  governorate: string;

  /** City. */
  @Column({ nullable: true, length: 100 })
  city: string;

  /** Physical address (English). */
  @Column({ type: 'text', nullable: true })
  address: string;

  /** Physical address (Arabic). */
  @Column({ type: 'text', nullable: true })
  addressArabic: string;

  /** Type of institution. */
  @Column({ enum: InstitutionType })
  institutionType: InstitutionType;

  /** Industry sector (e.g., 'Banking', 'Telecom'). */
  @Column({ nullable: true, length: 100 })
  sector: string;

  /** Sub‑sector. */
  @Column({ nullable: true, length: 100 })
  subSector: string;

  /** Yemeni commercial registration number. */
  @Column({ nullable: true, length: 50 })
  yemeniRegistrationNumber: string;

  /** Yemeni tax number. */
  @Column({ nullable: true, length: 50 })
  yemeniTaxNumber: string;

  /** Ministry affiliation (e.g., 'Ministry of Telecommunications'). */
  @Column({ nullable: true, length: 100 })
  yemeniMinistryAffiliation: string;

  /** Verification status by platform. */
  @Column({ enum: InstitutionVerificationStatus, default: InstitutionVerificationStatus.PENDING })
  verificationStatus: InstitutionVerificationStatus;

  /** Additional verification data (JSON). */
  @Column({ type: 'jsonb', nullable: true })
  verificationData: any;

  /** Timestamp of verification. */
  @Column({ type: 'timestamptz', nullable: true })
  verifiedAt: Date;

  /** User ID of the verifier. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  verifiedByUserId: string;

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
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 50.00 })
  @Check(`"minBountyAmount" >= 0`)
  minBountyAmount: number;

  /** Maximum bounty amount (USD). */
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 10000.00 })
  @Check(`"maxBountyAmount" >= 0 AND "maxBountyAmount" >= "minBountyAmount"`)
  maxBountyAmount: number;

  /** Default bounty currency. */
  @Column({ length: 3, default: 'USD' })
  bountyCurrency: string;

  /** Accepted payment methods (array). */
  @Column({ type: 'jsonb', default: ['BANK_TRANSFER_YEMEN'] })
  acceptedPaymentMethods: string[];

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

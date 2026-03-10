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

/**
 * Reference table of Yemeni banks for payment compliance.
 */
@Entity('yemeni_banks')
// @Index(['bankCode'], { unique: true })
// @Index(['name'])
export class YemeniBank {
  /** Unique bank code (e.g., SWIFT-like or central bank code). */
  @PrimaryColumn({ length: 10 })
  bankCode: string;

  /** Bank name in English. */
  @Column({ length: 255 })
  name: string;

  /** Bank name in Arabic. */
  @Column({ length: 255 })
  nameArabic: string;

  /** SWIFT/BIC code (if applicable). */
  @Column({ nullable: true, length: 20 })
  swiftCode: string;

  /** Whether the bank is licensed by the Central Bank of Yemen. */
  @Column({ default: true })
  centralBankLicensed: boolean;

  /** Expiry date of the bank's license. */
  @Column({ type: 'date', nullable: true })
  licenseExpiry: Date;

  /** Whether the bank supports international transfers. */
  @Column({ default: false })
  supportsInternationalTransfers: boolean;

  /** Whether the bank offers a mobile wallet service. */
  @Column({ default: false })
  hasMobileWallet: boolean;

  /** Name of the mobile wallet service (if any). */
  @Column({ nullable: true, length: 100 })
  mobileWalletName: string;

  /** City where the bank's headquarters are located. */
  @Column({ nullable: true, length: 100 })
  headquartersCity: string;

  /** Bank website URL. */
  @Column({ nullable: true, length: 255 })
  website: string;

  /** Customer service phone number. */
  @Column({ nullable: true, length: 50 })
  customerService: string;

  /** Whether the bank is AML compliant. */
  @Column({ default: true })
  amlCompliant: boolean;

  /** Whether the bank requires KYC for account opening. */
  @Column({ default: true })
  kycRequired: boolean;

  /** Whether this bank record is active. */
  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}

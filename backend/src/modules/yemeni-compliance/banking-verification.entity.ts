import { User, YemeniBank } from 'src/database/entities';
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { AcademicVerificationStatus, KycLevel } from '../../common/enums/enum';

@Entity('banking_verifications')
export class BankingVerification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ nullable: true })
  bankCode?: string;

  @ManyToOne(() => YemeniBank, { nullable: true })
  @JoinColumn({ name: 'bankCode', referencedColumnName: 'code' })
  bank?: YemeniBank;

  @Column({ nullable: true })
  accountNumber?: string; // hashed

  @Column({ nullable: true })
  accountHolderName?: string;

  @Column({ nullable: true })
  nationalId?: string; // hashed – linked to national ID verification

  @Column({ enum: AcademicVerificationStatus, default: AcademicVerificationStatus.PENDING })
  status: AcademicVerificationStatus;

  @Column({ enum: KycLevel, default: KycLevel.BASIC })
  kycLevel: KycLevel;

  @Column({ type: 'jsonb', nullable: true })
  documents?: string[]; // file IDs

  @Column({ nullable: true })
  notes?: string;

  @Column({ nullable: true })
  verifiedBy?: string;

  @Column({ nullable: true, type: 'timestamptz' })
  verifiedAt?: Date;

  @Column({ default: false })
  centralBankRegistered: boolean;

  @Column({ default: false })
  taxRegistered: boolean;

  @Column({ default: false })
  amlCheckPassed: boolean;

  @Column({ default: false })
  sanctionsCheckPassed: boolean;

  @Column({ default: false })
  pepCheckPassed: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
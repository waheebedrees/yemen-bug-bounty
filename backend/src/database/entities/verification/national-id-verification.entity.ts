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
import { User } from '../user/user.entity';
import {
  AcademicVerificationStatus,
  NationalIdType,
} from '../../../common/enums';
import { EncryptedColumn } from 'src/database/transformers/encryption.transformer';

// ============================================================================
// NATIONAL ID VERIFICATION (NEW)
// ============================================================================

/**
 * Verification of national ID documents.
 */
@Entity('national_id_verifications')
// @Index(['userId'])
// @Index(['idNumber']) // Note: encrypted, so index is useless – use idNumberHash
// @Index(['status'])
export class NationalIdVerification extends BaseEntityExtended {
  @Column({ type: 'uuid' })
  @Index()
  userId: string;

  /** Type of ID. */
  @Column({ enum: NationalIdType, default: NationalIdType.YEMENI_NATIONAL_ID })
  idType: NationalIdType;

  /** Encrypted ID number. */
  @EncryptedColumn({ nullable: false })
  idNumber: string;

  /** Hash of ID number for lookups (SHA‑256). */
  @Column({ length: 64, nullable: true })
  idNumberHash?: string;

  /** Full name as on ID (may be stored plaintext if needed). */
  @Column({ nullable: true, length: 255 })
  fullName: string;

  /** Date of birth. */
  @Column({ type: 'date', nullable: true })
  dateOfBirth: Date;

  /** Gender. */
  @Column({ nullable: true, length: 10 })
  gender: string;

  /** Place of birth. */
  @Column({ nullable: true, length: 255 })
  placeOfBirth: string;

  /** Verification status. */
  @Column({
    enum: AcademicVerificationStatus,
    default: AcademicVerificationStatus.PENDING,
  })
  status: AcademicVerificationStatus;

  /** References to uploaded documents. */
  @Column({ type: 'jsonb', nullable: true })
  documents: any;

  /** Internal notes. */
  @Column({ type: 'text', nullable: true })
  notes: string;

  /** User ID of verifier. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  verifiedByUserId: string;

  /** Verification timestamp. */
  @Column({ type: 'timestamptz', nullable: true })
  verifiedAt: Date;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'verifiedByUserId' })
  verifiedBy?: User;
}

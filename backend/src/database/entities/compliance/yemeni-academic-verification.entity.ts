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
} from 'typeorm';
import { BaseEntityExtended } from '../base.entity';
import { AcademicVerificationStatus } from '../../../common/enums';
import { User } from '../user/user.entity';
import { YemeniUniversity } from './yemeni-university.entity';

/**
 * Records academic verification attempts for Yemeni students/researchers.
 */
@Entity('yemeni_academic_verification')
// @Index(['userId'])
// @Index(['universityId'])
// @Index(['verificationStatus'])
// @Unique(['userId', 'universityId'])
export class YemeniAcademicVerification extends BaseEntityExtended {
  @Column({ type: 'uuid' })
  @Index()
  userId: string;

  @Column({ type: 'uuid' })
  @Index()
  universityId: string;

  /** Hashed student ID (for privacy). */
  @Column({ length: 255 })
  studentIdHash: string;

  /** Type of student ID used (e.g., UNIVERSITY_ID, MINISTRY_ID). */
  @Column({ default: 'UNIVERSITY_ID', length: 50 })
  studentIdType: string;

  /** Academic program name (e.g., Computer Science). */
  @Column({ nullable: true, length: 255 })
  academicProgram: string;

  /** Year of enrollment. */
  @Column({ nullable: true })
  enrollmentYear: number;

  /** Expected graduation year. */
  @Column({ nullable: true })
  expectedGraduationYear: number;

  /** Method used for verification (EMAIL_DOMAIN, MANUAL, etc.). */
  @Column({ default: 'EMAIL_DOMAIN', length: 50 })
  verificationMethod: string;

  /** Current status of the verification. */
  @Column({
    enum: AcademicVerificationStatus,
    default: AcademicVerificationStatus.PENDING,
  })
  verificationStatus: AcademicVerificationStatus;

  /** Hashed verification token (if email verification used). */
  @Column({ nullable: true, length: 255 })
  verificationTokenHash: string;

  /** Official email address used for verification. */
  @Column({ nullable: true, length: 255 })
  officialEmail: string;

  /** Whether the email domain was verified. */
  @Column({ default: false })
  emailDomainVerified: boolean;

  /** Reference ID from the Ministry of Higher Education (if applicable). */
  @Column({ nullable: true, length: 100 })
  ministryReferenceId: string;

  /** Name of university contact who performed manual verification. */
  @Column({ nullable: true, length: 255 })
  universityContactName: string;

  /** Email of university contact. */
  @Column({ nullable: true, length: 255 })
  universityContactEmail: string;

  /** References to uploaded documents (JSON array). */
  @Column({ type: 'jsonb', default: [] })
  documentReferences: any;

  /** Timestamp when verification was completed. */
  @Column({ type: 'timestamptz', nullable: true })
  verificationCompletedAt: Date;

  /** Timestamp when verification expires (if applicable). */
  @Column({ type: 'timestamptz', nullable: true })
  verificationExpiresAt: Date;

  /** Timestamp of last verification (for periodic re-verification). */
  @Column({ type: 'timestamptz', nullable: true })
  lastVerifiedAt: Date;

  /** User ID of the person who verified this record (staff). */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  verifiedByUserId: string;

  /** Internal notes about the verification. */
  @Column({ type: 'text', nullable: true })
  verificationNotes: string;

  /** Whether this verification record is active. */
  @Column({ default: true })
  isActive: boolean;

  // Relations
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => YemeniUniversity)
  @JoinColumn({ name: 'universityId' })
  university: YemeniUniversity;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'verifiedByUserId' })
  verifiedBy?: User;
}

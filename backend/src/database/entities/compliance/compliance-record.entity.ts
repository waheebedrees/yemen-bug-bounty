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
} from 'typeorm';
import { BaseEntityExtended } from '../base.entity';
import { User } from '../user/user.entity';
import { Institution } from '../institution/institution.entity';
import { ComplianceRecordStatus } from '../../../common/enums';

// ============================================================================
// COMPLIANCE & REGULATORY TABLES
// ============================================================================

/**
 * Records of compliance activities (GDPR requests, data retention, etc.).
 */
@Entity('compliance_records')
// @Index(['recordType'])
// @Index(['userId'])
// @Index(['institutionId'])
// @Index(['status'])
export class ComplianceRecord extends BaseEntityExtended {
  /** Type of record (GDPR_REQUEST, DATA_RETENTION, etc.). */
  @Column({ length: 50 })
  recordType: string;

  /** Unique reference ID for the record. */
  @Column({ unique: true, length: 100 })
  referenceId: string;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  userId: string;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  institutionId: string;

  /** Yemeni regulation reference (if applicable). */
  @Column({ nullable: true, length: 100 })
  yemeniRegulationReference: string;

  /** Yemeni authority involved. */
  @Column({ nullable: true, length: 255 })
  yemeniAuthority: string;

  /** Yemeni deadline (if any). */
  @Column({ type: 'date', nullable: true })
  yemeniDeadline: Date;

  /** Request data (JSON). */
  @Column({ type: 'jsonb', nullable: true })
  requestData: any;

  /** Response data (JSON). */
  @Column({ type: 'jsonb', nullable: true })
  responseData: any;

  /** Metadata (JSON). */
  @Column({ type: 'jsonb', nullable: true })
  metadata: any;

  /** Status of the record. */
  @Column({
    enum: ComplianceRecordStatus,
    default: ComplianceRecordStatus.PENDING,
  })
  status: ComplianceRecordStatus;

  /** Timestamp when requested. */
  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  requestedAt: Date;

  /** Timestamp when processed. */
  @Column({ type: 'timestamptz', nullable: true })
  processedAt: Date;

  /** Timestamp when completed. */
  @Column({ type: 'timestamptz', nullable: true })
  completedAt: Date;

  /** Due date. */
  @Column({ type: 'timestamptz', nullable: true })
  dueDate: Date;

  /** User ID assigned to handle this record. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  assignedToUserId: string;

  /** User ID who completed it. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  completedByUserId: string;

  /** Yemeni compliance officer ID. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  yemeniComplianceOfficerId: string;

  /** User ID who created the record. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  createdByUserId: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'userId' })
  user?: User;

  @ManyToOne(() => Institution, { nullable: true })
  @JoinColumn({ name: 'institutionId' })
  institution?: Institution;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'assignedToUserId' })
  assignedTo?: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'completedByUserId' })
  completedBy?: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'yemeniComplianceOfficerId' })
  yemeniComplianceOfficer?: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'createdByUserId' })
  createdBy?: User;
}

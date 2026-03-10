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
import { JobStatus, JobType } from '../../../common/enums';
import { User } from '../user/user.entity';

// ============================================================================
// JOB TABLES (NEW)
// ============================================================================

/**
 * Background jobs for async processing.
 */
@Entity('jobs')
@Index(['jobType', 'status'])
@Index(['status', 'scheduledAt', 'priority'])
export class Job extends BaseEntityExtended {
  /** Type of job. */
  @Column({ enum: JobType })
  jobType: JobType;

  /** Current status. */
  @Column({ enum: JobStatus, default: JobStatus.PENDING })
  status: JobStatus;

  /** Job payload (input data). */
  @Column({ type: 'jsonb' })
  payload: any;

  /** Job result (output). */
  @Column({ type: 'jsonb', nullable: true })
  result: any;

  /** Error message if failed. */
  @Column({ type: 'text', nullable: true })
  error: string | null;

  /** Priority (higher = more urgent). */
  @Column({ default: 0 })
  priority: number;

  /** Scheduled execution time (null = asap). */
  @Column({ type: 'timestamptz', nullable: true })
  scheduledAt: Date | null;

  /** Start timestamp. */
  @Column({ type: 'timestamptz', nullable: true })
  startedAt: Date;

  /** Completion timestamp. */
  @Column({ type: 'timestamptz', nullable: true })
  completedAt: Date | null;

  /** Failure timestamp. */
  @Column({ type: 'timestamptz', nullable: true })
  failedAt?: Date | null;

  /** Cancellation timestamp. */
  @Column({ type: 'timestamptz', nullable: true })
  cancelledAt: Date | null;

  /** Number of retries so far. */
  @Column({ default: 0 })
  retryCount: number;

  /** Maximum number of retries. */
  @Column({ default: 3 })
  maxRetries: number;

  /** User ID who created the job. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  createdByUserId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdByUserId' })
  createdBy?: User;
}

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
import { DataRetentionAction } from '../../../common/enums';

/**
 * Data retention policies for each table.
 */
@Entity('data_retention_policies')
// @Index(['tableName'])
export class DataRetentionPolicy extends BaseEntityExtended {
  /** Policy name (English). */
  @Column({ length: 255 })
  policyName: string;

  /** Policy name (Arabic). */
  @Column({ nullable: true, length: 255 })
  policyNameArabic: string;

  /** Description (English). */
  @Column({ type: 'text', nullable: true })
  description: string;

  /** Description (Arabic). */
  @Column({ type: 'text', nullable: true })
  descriptionArabic: string;

  /** Name of the table to which the policy applies. */
  @Column({ length: 100 })
  tableName: string;

  /** Retention period (PostgreSQL interval, e.g., '7 years'). */
  @Column({ type: 'interval' })
  retentionPeriod: string;

  /** Action to take when retention period expires. */
  @Column({ enum: DataRetentionAction, default: DataRetentionAction.ARCHIVE })
  retentionAction: DataRetentionAction;

  /** Reference to Yemeni regulation. */
  @Column({ nullable: true, length: 100 })
  yemeniRegulationReference: string;

  /** Whether Yemeni retention requirements apply. */
  @Column({ default: true })
  yemeniRetentionRequired: boolean;

  /** Cron schedule for recurring execution. */
  @Column({ nullable: true, length: 100 })
  scheduleCron: string;

  /** Last execution timestamp. */
  @Column({ type: 'timestamptz', nullable: true })
  lastExecutedAt: Date;

  /** Next scheduled execution. */
  @Column({ type: 'timestamptz', nullable: true })
  nextExecutionAt: Date;

  /** Number of records processed in last run. */
  @Column({ default: 0 })
  recordsProcessed: number;

  /** Batch size of last run. */
  @Column({ nullable: true })
  lastBatchSize: number;

  /** Whether the policy is active. */
  @Column({ default: true })
  isActive: boolean;

  /** User ID of policy creator. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  createdByUserId: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'createdByUserId' })
  createdBy?: User;
}

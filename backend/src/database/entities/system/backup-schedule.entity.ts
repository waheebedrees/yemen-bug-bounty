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
  ValueTransformer,
  ColumnOptions,
  PrimaryColumn,
} from 'typeorm';
import { BaseEntityExtended } from '../base.entity';
import { BackupFrequency, BackupType } from '../../../common/enums';
import { User } from '../user/user.entity';

// ============================================================================
// SYSTEM MANAGEMENT TABLES
// ============================================================================

/**
 * Scheduled backup jobs.
 */
@Entity('backup_schedules')
// @Index(['scheduleName'])
export class BackupSchedule extends BaseEntityExtended {
  /** Schedule name. */
  @Column({ length: 255 })
  scheduleName: string;

  /** Description. */
  @Column({ type: 'text', nullable: true })
  description: string;

  /** Frequency (HOURLY, DAILY, etc.). */
  @Column({ enum: BackupFrequency })
  frequency: BackupFrequency;

  /** Cron expression (if CUSTOM). */
  @Column({ nullable: true, length: 100 })
  cronExpression: string;

  /** Number of days to retain backups. */
  @Column({ default: 30 })
  retentionDays: number;

  /** Maximum number of backups to keep. */
  @Column({ default: 100 })
  maxBackups: number;

  /** Type of backup (FULL, INCREMENTAL, DIFFERENTIAL). */
  @Column({ enum: BackupType, default: BackupType.FULL })
  backupType: BackupType;

  /** Specific tables to backup (empty = all). */
  @Column({ type: 'jsonb', nullable: true })
  tablesToBackup: string[];

  /** Tables to exclude. */
  @Column({ type: 'jsonb', nullable: true })
  excludeTables: string[];

  /** Storage provider (e.g., 'S3', 'LOCAL'). */
  @Column({ default: 'S3', length: 50 })
  storageProvider: string;

  /** Storage path/prefix. */
  @Column({ type: 'text', nullable: true })
  storagePath: string;

  /** Encryption key ID (if backups are encrypted). */
  @Column({ nullable: true, length: 255 })
  encryptionKeyId: string;

  /** Whether to store a copy in Yemen (for compliance). */
  @Column({ default: true })
  storeInYemen: boolean;

  /** Yemeni storage provider (if different). */
  @Column({ nullable: true, length: 100 })
  yemeniStorageProvider: string;

  /** Whether the schedule is active. */
  @Column({ default: true })
  isActive: boolean;

  /** Last run status. */
  @Column({ nullable: true, length: 20 })
  lastRunStatus: string;

  /** Last run message. */
  @Column({ type: 'text', nullable: true })
  lastRunMessage: string;

  /** Last run timestamp. */
  @Column({ type: 'timestamptz', nullable: true })
  lastRunAt: Date;

  /** Next scheduled run. */
  @Column({ type: 'timestamptz', nullable: true })
  nextRunAt: Date;

  /** User ID of creator. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  createdByUserId: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'createdByUserId' })
  createdBy?: User;
}

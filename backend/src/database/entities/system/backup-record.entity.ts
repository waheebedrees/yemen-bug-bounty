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
import { BackupStatus, BackupType } from '../../../common/enums';
import { BackupSchedule } from './backup-schedule.entity';
import { User } from '../user/user.entity';

/**
 * Records of completed backups.
 */
@Entity('backup_records')
// @Index(['scheduleId'])
// @Index(['status'])
export class BackupRecord extends BaseEntityExtended {
  @Column({ type: 'uuid', nullable: true })
  @Index()
  scheduleId: string;

  /** Name of the backup. */
  @Column({ length: 255 })
  backupName: string;

  /** Type of backup. */
  @Column({ enum: BackupType })
  backupType: BackupType;

  /** Size in bytes. */
  @Column({ type: 'bigint', nullable: true })
  backupSizeBytes: number;

  /** Path to the backup file. */
  @Column({ type: 'text' })
  backupFilePath: string;

  /** SHA‑256 checksum. */
  @Column({ length: 64, nullable: true })
  checksumSha256: string;

  /** MD5 checksum. */
  @Column({ length: 32, nullable: true })
  checksumMd5: string;

  /** Whether the backup was verified. */
  @Column({ default: false })
  isVerified: boolean;

  /** Whether the backup is stored in Yemen. */
  @Column({ default: true })
  storedInYemen: boolean;

  /** Whether Yemeni verification was performed. */
  @Column({ default: false })
  yemeniVerified: boolean;

  /** Status of the backup. */
  @Column({ enum: BackupStatus, default: BackupStatus.IN_PROGRESS })
  status: BackupStatus;

  /** Start timestamp. */
  @Column({ type: 'timestamptz' })
  startedAt: Date;

  /** Completion timestamp. */
  @Column({ type: 'timestamptz', nullable: true })
  completedAt: Date;

  /** Duration in seconds. */
  @Column({ nullable: true })
  durationSeconds: number;

  /** Timestamp of restoration (if any). */
  @Column({ type: 'timestamptz', nullable: true })
  restoredAt: Date;

  /** User ID of restorer. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  restoredByUserId: string;

  /** Restoration notes. */
  @Column({ type: 'text', nullable: true })
  restoreNotes: string;

  @ManyToOne(() => BackupSchedule)
  @JoinColumn({ name: 'scheduleId' })
  schedule?: BackupSchedule;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'restoredByUserId' })
  restoredBy?: User;
}

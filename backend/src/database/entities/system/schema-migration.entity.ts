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




// ============================================================================
// MIGRATION & VERSION HISTORY TABLES
// ============================================================================

/**
 * Records of executed database migrations.
 */
@Entity('schema_migrations')
@Index(['migrationName'], { unique: true })
export class SchemaMigration extends BaseEntityExtended {
  /** Name of the migration file. */
  @Column({ unique: true, length: 255 })
  migrationName: string;

  /** Hash of the migration file content. */
  @Column({ length: 64 })
  migrationHash: string;

  /** Version identifier. */
  @Column({ length: 50 })
  version: string;

  /** Execution timestamp. */
  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  executedAt: Date;

  /** Execution time in milliseconds. */
  @Column({ nullable: true })
  executionTimeMs: number;

  /** User ID who executed the migration. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  executedByUserId: string;

  /** Status (SUCCESS, FAILED). */
  @Column({ default: 'SUCCESS', length: 20 })
  status: string;

  /** Error message (if failed). */
  @Column({ type: 'text', nullable: true })
  errorMessage: string;

  /** Stack trace (if failed). */
  @Column({ type: 'text', nullable: true })
  errorStackTrace: string;

  /** SQL to rollback the migration. */
  @Column({ type: 'text', nullable: true })
  rollbackSql: string;

  /** Timestamp of rollback. */
  @Column({ type: 'timestamptz', nullable: true })
  rolledBackAt: Date;

  /** Reason for rollback. */
  @Column({ type: 'text', nullable: true })
  rollbackReason: string;

  /** User ID of rollback executor. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  rolledBackByUserId: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'executedByUserId' })
  executedBy?: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'rolledBackByUserId' })
  rolledBackBy?: User;
}

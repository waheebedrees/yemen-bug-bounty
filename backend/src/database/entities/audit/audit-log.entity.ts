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

// ============================================================================
// AUDIT & SECURITY MONITORING TABLES
// ============================================================================

/**
 * Immutable audit log with hash chaining for integrity.
 */
@Entity('audit_logs')
@Index(['entityType', 'entityId'])
@Index(['userId'])
@Index(['logDate'])
@Index(['blockNumber'], { unique: true })
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** SHA‑256 hash of this log entry (for integrity). */
  @Column({ length: 64 })
  logHash: string;

  /** Hash of the previous log entry (to form a chain). */
  @Column({ length: 64, nullable: true })
  previousLogHash: string;

  /** Sequential block number (for ordering). */
  @Column({ type: 'bigint' })
  blockNumber: number;

  /** Action performed (e.g., 'CREATE', 'UPDATE'). */
  @Column({ length: 50 })
  action: string;

  /** Action type (e.g., 'REPORT_CREATE'). */
  @Column({ length: 50 })
  actionType: string;

  /** Type of entity affected. */
  @Column({ length: 50 })
  entityType: string;

  /** ID of the entity. */
  @Column({ type: 'uuid' })
  entityId: string;

  /** User ID who performed the action. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  userId: string;

  /** IP address of the user. */
  @Column({ type: 'inet', nullable: true })
  userIp: string;

  /** User agent of the user. */
  @Column({ type: 'text', nullable: true })
  userAgent: string;

  /** Session ID. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  sessionId: string;

  /** Path/resource accessed. */
  @Column({ nullable: true, length: 255 })
  resourcePath: string;

  /** HTTP method. */
  @Column({ nullable: true, length: 10 })
  httpMethod: string;

  /** Hash of old values (if update). */
  @Column({ length: 64, nullable: true })
  oldValuesHash: string;

  /** Hash of new values. */
  @Column({ length: 64, nullable: true })
  newValuesHash: string;

  /** Hash of diff between old and new. */
  @Column({ length: 64, nullable: true })
  diffHash: string;

  /** Request ID for tracing. */
  @Column({ nullable: true, length: 100 })
  requestId: string;

  /** HTTP response status. */
  @Column({ nullable: true })
  responseStatus: number;

  /** Response time in milliseconds. */
  @Column({ nullable: true })
  responseTimeMs: number;

  /** Security level of the action. */
  @Column({ default: 'LOW', length: 20 })
  securityLevel: string;

  /** Whether this audit log requires Yemeni audit. */
  @Column({ default: false })
  requiresYemeniAudit: boolean;

  /** Reference for Yemeni audit. */
  @Column({ nullable: true, length: 100 })
  yemeniAuditReference: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  /** Nanoseconds for high‑precision ordering. */
  @Column({ type: 'int' })
  createdAtNanos: number;

  /** Date part for partitioning/indexing. */
  @Column({ type: 'date' })
  logDate: Date;

  @Column({ type: 'jsonb', nullable: true })
  oldValues: any;

  @Column({ type: 'jsonb', nullable: true })
  newValues: any;
}

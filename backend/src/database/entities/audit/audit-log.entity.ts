import { Entity, Column, CreateDateColumn, Index } from 'typeorm';
import { BaseEntityExtended } from '../base.entity';

// ============================================================================
// AUDIT & SECURITY MONITORING TABLES
// ============================================================================

/**
 * Immutable audit log with hash chaining for integrity.
 */
@Entity('audit_logs')
// @Index(['entityType', 'entityId'])
// @Index(['userId'])
// @Index(['logDate'])
// @Index(['blockNumber'], { unique: true })
export class AuditLog extends BaseEntityExtended {
  /** SHA‑256 hash of this log entry (for integrity). */
  @Column({ length: 64 })
  logHash: string;
  /** Hash of the previous log entry (to form a chain). */
  @Column({ type: 'varchar', length: 64, nullable: true })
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
  userId?: string | null;

  /** IP address of the user. */
  @Column({ type: 'inet', nullable: true })
  userIp?: string | null;

  /** User agent of the user. */
  @Column({ type: 'text', nullable: true })
  userAgent?: string | null;

  /** Session ID. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  sessionId?: string | null;

  /** Path/resource accessed. */
  @Column({ type: 'varchar', nullable: true, length: 255 })
  resourcePath?: string | null;

  /** HTTP method. */
  @Column({ type: 'varchar', nullable: true, length: 255 })
  httpMethod?: string | null;

  /** Hash of old values (if update). */
  @Column({ type: 'varchar', length: 64, nullable: true })
  oldValuesHash: string;

  /** Hash of new values. */
  @Column({ type: 'varchar', length: 64, nullable: true })
  newValuesHash: string;

  /** Hash of diff between old and new. */
  @Column({ type: 'varchar', length: 64, nullable: true })
  diffHash?: string | null;

  /** Request ID for tracing. */
  @Column({ type: 'varchar', nullable: true, length: 100 })
  requestId?: string | null;

  /** HTTP response status. */
  @Column({ type: 'int', nullable: true })
  responseStatus?: number | null;

  /** Response time in milliseconds. */
  @Column({ type: 'int', nullable: true })
  responseTimeMs?: number | null;

  /** Security level of the action. */
  @Column({ default: 'LOW', length: 20 })
  securityLevel: string;

  /** Whether this audit log requires Yemeni audit. */
  @Column({ default: false })
  requiresYemeniAudit: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  timestamp: Date;
  /** Reference for Yemeni audit. */
  @Column({ type: 'varchar', nullable: true, length: 100 })
  yemeniAuditReference?: string | null;

  /** Nanoseconds for high‑precision ordering. */
  @Column({ type: 'int' })
  createdAtNanos: number;

  /** Date part for partitioning/indexing. */
  @Column({ type: 'date' })
  logDate: Date;

  @Column({ type: 'jsonb', nullable: true })
  oldValues?: any;

  @Column({ type: 'jsonb', nullable: true })
  newValues?: any;
}

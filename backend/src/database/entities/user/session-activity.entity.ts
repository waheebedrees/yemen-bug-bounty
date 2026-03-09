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

import { User } from './user.entity';
import { UserSession } from './user-session.entity';



/**
 * Granular activity logs per session (for audit and analytics).
 */
@Entity('session_activities')
@Index(['sessionId'])
@Index(['userId'])
@Index(['userId', 'occurredAt'])
@Index(['occurredAt'])
export class SessionActivity extends BaseEntityExtended {
  @Column({ type: 'uuid' })
  @Index()
  sessionId: string;

  @Column({ type: 'uuid' })
  @Index()
  userId: string;

  /** Type of activity (e.g., 'API_CALL', 'PAGE_VIEW'). */
  @Column({ length: 50 })
  activityType: string;

  /** Endpoint accessed. */
  @Column({ nullable: true, length: 255 })
  endpoint: string;

  /** HTTP method (GET, POST, etc.). */
  @Column({ nullable: true, length: 10 })
  httpMethod: string;

  /** Type of resource accessed. */
  @Column({ nullable: true, length: 50 })
  resourceType: string;

  /** ID of the resource (if applicable). */
  @Column({ type: 'uuid', nullable: true })
  resourceId: string;

  /** Request ID for tracing. */
  @Column({ nullable: true, length: 100 })
  requestId: string;

  /** Request size in bytes. */
  @Column({ nullable: true })
  requestSizeBytes: number;

  /** HTTP response status. */
  @Column({ nullable: true })
  responseStatus: number;

  /** Response size in bytes. */
  @Column({ nullable: true })
  responseSizeBytes: number;

  /** Response time in milliseconds. */
  @Column({ nullable: true })
  responseTimeMs: number;

  /** IP address of the request. */
  @Column({ type: 'inet', nullable: true })
  ipAddress: string;

  /** Country code derived from IP. */
  @Column({ nullable: true, length: 2 })
  countryCode: string;

  /** User agent of the request. */
  @Column({ type: 'text', nullable: true })
  userAgent: string;

  /** Error code if any. */
  @Column({ nullable: true, length: 50 })
  errorCode: string;

  /** Error message if any. */
  @Column({ type: 'text', nullable: true })
  errorMessage: string;

  /** Whether this activity involved Yemeni data (for compliance). */
  @Column({ default: false })
  isYemeniAccess: boolean;

  /** Timestamp of the activity. */
  @Column({ type: 'timestamptz' })
  occurredAt: Date;

  @ManyToOne(() => UserSession, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'sessionId' })
  session: UserSession;
}

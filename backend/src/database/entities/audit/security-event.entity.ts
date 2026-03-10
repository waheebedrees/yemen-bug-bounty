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
import {
  SecurityEventCategory,
  SecurityEventSeverity,
  SecurityEventStatus,
} from '../../../common/enums';

/**
 * Security events (suspicious activities, anomalies, etc.).
 */
@Entity('security_events')
// @Index(['eventType'])
// @Index(['eventCategory'])
// @Index(['severity'])
// @Index(['userId'])
// @Index(['status'])
// @Index(['createdAt'])
export class SecurityEvent extends BaseEntityExtended {
  /** Type of event (e.g., 'BRUTE_FORCE', 'UNAUTHORIZED_ACCESS'). */
  @Column({ length: 100 })
  eventType: string;

  /** Category of the event. */
  @Column({ enum: SecurityEventCategory })
  eventCategory: SecurityEventCategory;

  /** Subtype (more specific). */
  @Column({ nullable: true, length: 100 })
  eventSubtype: string;

  /** Severity level. */
  @Column({
    enum: SecurityEventSeverity,
    default: SecurityEventSeverity.MEDIUM,
  })
  severity: SecurityEventSeverity;

  /** Confidence score (0-1) that this is a true positive. */
  @Column({ type: 'decimal', precision: 3, scale: 2, default: 1.0 })
  // @Check(`"confidenceScore" >= 0 AND "confidenceScore" <= 1`)
  confidenceScore: number;

  /** Source IP address. */
  @Column({ type: 'inet', nullable: true })
  sourceIp: string;

  /** Source country code. */
  @Column({ length: 2, nullable: true })
  sourceCountry: string;

  /** Source user agent. */
  @Column({ type: 'text', nullable: true })
  sourceUserAgent: string;

  /** User ID involved (if any). */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  userId: string;

  /** Session ID involved. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  sessionId: string;

  /** Resource affected. */
  @Column({ nullable: true, length: 255 })
  affectedResource: string;

  /** Endpoint affected. */
  @Column({ nullable: true, length: 255 })
  affectedEndpoint: string;

  /** Type of entity affected. */
  @Column({ nullable: true, length: 50 })
  affectedEntityType: string;

  /** ID of entity affected. */
  @Column({ type: 'uuid', nullable: true })
  affectedEntityId: string;

  /** Description of the event. */
  @Column({ type: 'text', nullable: true })
  description: string;

  /** Raw event data (e.g., from detection system). */
  @Column({ type: 'jsonb', nullable: true })
  rawEvent: any;

  /** Normalized event data. */
  @Column({ type: 'jsonb', nullable: true })
  normalizedEvent: any;

  /** Indicators of compromise (JSON). */
  @Column({ type: 'jsonb', nullable: true })
  indicatorsOfCompromise: any;

  /** Whether the event involves Yemeni data. */
  @Column({ default: false })
  involvesYemeniData: boolean;

  /** Whether Yemeni reporting is required. */
  @Column({ default: false })
  requiresYemeniReporting: boolean;

  /** Whether a report has been submitted to Yemeni authorities. */
  @Column({ default: false })
  yemeniReportSubmitted: boolean;

  /** Action taken (e.g., 'BLOCKED', 'NOTIFIED'). */
  @Column({ nullable: true, length: 255 })
  actionTaken: string;

  /** Whether an automated response was triggered. */
  @Column({ default: false })
  automatedResponse: boolean;

  /** Details of the response. */
  @Column({ type: 'jsonb', nullable: true })
  responseDetails: any;

  /** Status of the event investigation. */
  @Column({ enum: SecurityEventStatus, default: SecurityEventStatus.OPEN })
  status: SecurityEventStatus;

  /** Timestamp of resolution. */
  @Column({ type: 'timestamptz', nullable: true })
  resolvedAt: Date;

  /** User ID of resolver. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  resolvedByUserId: string;

  /** Resolution notes. */
  @Column({ type: 'text', nullable: true })
  resolutionNotes: string;

  /** Whether an alert was sent. */
  @Column({ default: false })
  alertSent: boolean;

  /** Timestamp when alert was sent. */
  @Column({ type: 'timestamptz', nullable: true })
  alertSentAt: Date;

  /** Channels through which alert was sent. */
  @Column({ type: 'jsonb', nullable: true })
  alertChannels: string[];

  /** Recipients of the alert. */
  @Column({ type: 'jsonb', nullable: true })
  alertRecipients: string[];

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'userId' })
  user?: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'resolvedByUserId' })
  resolvedBy?: User;
}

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
import {
  AnomalyRuleType,
  NotificationChannel,
  NotificationStatus,
  SecurityEventSeverity,
} from '../../../common/enums';
import { User } from '../user/user.entity';

/**
 * Outbound notification messages (for tracking delivery).
 */
@Entity('notification_messages')
// @Index(['userId'])
// @Index(['status'])
// @Index(['createdAt'])
export class NotificationMessageEntity extends BaseEntityExtended {
  /** Target user (null for system‑wide). */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  userId: string;

  /** Channel used. */
  @Column({ enum: NotificationChannel })
  channel: NotificationChannel;

  /** Recipient address (email, phone, etc.). */
  @Column({ nullable: true, length: 255 })
  recipient: string;

  /** Subject (if email). */
  @Column({ nullable: true, length: 255 })
  subject: string;

  /** Content (plain text). */
  @Column({ type: 'text', nullable: true })
  content: string;

  /** Content (HTML). */
  @Column({ type: 'text', nullable: true })
  htmlContent: string;

  /** Data used to render the template (JSON). */
  @Column({ type: 'jsonb', nullable: true })
  data: any;

  /** Metadata (provider, etc.). */
  @Column({ type: 'jsonb', nullable: true })
  metadata: any;

  /** Delivery status (PENDING, SENT, DELIVERED, FAILED). */
  @Column({
    enum: NotificationStatus,
    default: NotificationStatus.PENDING,
    length: 20,
  })
  status: NotificationStatus;

  /** Provider's message ID. */
  @Column({ nullable: true, length: 255 })
  providerMessageId: string;

  /** Timestamp when sent. */
  @Column({ type: 'timestamptz', nullable: true })
  sentAt: Date;

  /** Timestamp when delivered. */
  @Column({ type: 'timestamptz', nullable: true })
  deliveredAt: Date;

  /** Timestamp when opened (if tracked). */
  @Column({ type: 'timestamptz', nullable: true })
  openedAt: Date;

  /** Error message if failed. */
  @Column({ type: 'text', nullable: true })
  error: string | null;

  /** Retry count. */
  @Column({ default: 0 })
  retryCount: number;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'userId' })
  user?: User;
}

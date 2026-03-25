import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntityExtended } from '../base.entity';
import { User } from '../user/user.entity';

/**
 * In‑app notifications for users.
 */
@Entity('notifications')
// @Index(['userId'])
// @Index(['isRead'])
// @Index(['userId', 'isRead', 'createdAt'])
// @Index(['createdAt'])
export class NotificationEntity extends BaseEntityExtended {
  @Column({ type: 'uuid' })
  @Index()
  userId: string;

  /** Template key used. */
  @Column({ length: 100 })
  templateKey: string;

  /** Notification title (English). */
  @Column({ length: 500 })
  title: string;

  /** Notification title (Arabic). */
  @Column({ length: 500, nullable: true })
  titleArabic: string;

  /** Message (English). */
  @Column({ type: 'text' })
  message: string;

  /** Message (Arabic). */
  @Column({ type: 'text', nullable: true })
  messageArabic: string;

  /** HTML version (English). */
  @Column({ type: 'text', nullable: true })
  messageHtml: string;

  /** HTML version (Arabic). */
  @Column({ type: 'text', nullable: true })
  messageHtmlArabic: string;

  /** Data payload (JSON). */
  @Column({ type: 'jsonb', nullable: true })
  data: any;

  /** Channels through which this notification was sent. */
  @Column({ type: 'jsonb', default: [] })
  channelsSent: string[];

  /** Delivery status per channel. */
  @Column({ type: 'jsonb', default: {} })
  channelStatus: any;

  /** Whether the notification has been read. */
  @Column({ default: false })
  isRead: boolean;

  /** Whether the notification is archived. */
  @Column({ default: false })
  isArchived: boolean;

  /** Whether the notification includes an action. */
  @Column({ default: false })
  isActionable: boolean;

  /** URL for the action. */
  @Column({ nullable: true, length: 500 })
  actionUrl: string;

  /** Action label (English). */
  @Column({ nullable: true, length: 100 })
  actionLabel: string;

  /** Action label (Arabic). */
  @Column({ nullable: true, length: 100 })
  actionLabelArabic: string;

  /** Priority (NORMAL, HIGH). */
  @Column({ default: 'NORMAL', length: 20 })
  priority: string;

  /** Timestamp when the notification was sent. */
  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  sentAt: Date;

  /** Timestamp when delivered (in‑app). */
  @Column({ type: 'timestamptz', nullable: true })
  deliveredAt: Date;

  /** Timestamp when read. */
  @Column({ type: 'timestamptz', nullable: true })
  readAt: Date;

  /** Whether Yemeni approval is required (for compliance). */
  @Column({ default: false })
  requiresYemeniApproval: boolean;

  /** Whether Yemeni approval has been granted. */
  @Column({ default: false })
  yemeniApproved: boolean;

  /** Expiration timestamp. */
  @Column({ type: 'timestamptz', nullable: true })
  expiresAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;
}

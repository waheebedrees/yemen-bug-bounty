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
  SecurityEventSeverity,
} from '../../../common/enums';
import { User } from '../user/user.entity';

// ============================================================================
// NOTIFICATION SYSTEM TABLES
// ============================================================================

/**
 * Templates for notifications (multi‑language, multi‑channel).
 */
@Entity('notification_templates')
// @Index(['templateKey'], { unique: true })
export class NotificationTemplateEntity extends BaseEntityExtended {
  /** Unique template key (e.g., 'WELCOME_EMAIL'). */
  @Column({ unique: true, length: 100 })
  templateKey: string;

  /** Template name (English). */
  @Column({ length: 255 })
  templateName: string;

  /** Template name (Arabic). */
  @Column({ nullable: true, length: 255 })
  templateNameArabic: string;

  /** Description (English). */
  @Column({ type: 'text', nullable: true })
  description: string;

  /** Description (Arabic). */
  @Column({ type: 'text', nullable: true })
  descriptionArabic: string;

  /** Subject template (for email). */
  @Column({ type: 'text', nullable: true })
  subjectTemplate: string;

  /** Subject template (Arabic). */
  @Column({ type: 'text', nullable: true })
  subjectTemplateArabic: string;

  /** Body template (plain text). */
  @Column({ type: 'text' })
  bodyTemplate: string;

  /** Body template (Arabic plain text). */
  @Column({ type: 'text', nullable: true })
  bodyTemplateArabic: string;

  /** Body template (HTML). */
  @Column({ type: 'text', nullable: true })
  bodyHtmlTemplate: string;

  /** Body template (Arabic HTML). */
  @Column({ type: 'text', nullable: true })
  bodyHtmlTemplateArabic: string;

  /** Channels supported by this template. */
  @Column('simple-array')
  channels: NotificationChannel[];

  /** Category of the notification (e.g., 'SECURITY', 'MARKETING'). */
  @Column({ nullable: true, length: 50 })
  category: string;

  /** Whether the template is active. */
  @Column({ default: true })
  isActive: boolean;

  /** Version number. */
  @Column({ default: 1 })
  version: number;
}

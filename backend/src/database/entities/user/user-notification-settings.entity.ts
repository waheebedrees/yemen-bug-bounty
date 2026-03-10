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

/**
 * User preferences for notifications.
 */
@Entity('user_notification_settings')
export class UserNotificationSettings {
  @PrimaryColumn({ type: 'uuid' })
  userId: string;

  @Column({ default: true })
  emailEnabled: boolean;

  @Column({ default: false })
  smsEnabled: boolean;

  @Column({ default: false })
  telegramEnabled: boolean;

  @Column({ default: true })
  inAppEnabled: boolean;

  @Column({ default: false })
  webhookEnabled: boolean;

  /** Category subscriptions (JSON). */
  @Column({
    type: 'jsonb',
    default: {
      reportUpdates: true,
      bountyUpdates: true,
      systemAlerts: true,
      yemeniCompliance: true,
      marketing: false,
      community: true,
    },
  })
  categories: any;

  /** Quiet hours start (HH:MM). */
  @Column({ type: 'time', default: '22:00' })
  quietHoursStart: string;

  /** Quiet hours end (HH:MM). */
  @Column({ type: 'time', default: '08:00' })
  quietHoursEnd: string;

  /** Whether quiet hours are enabled. */
  @Column({ default: true })
  quietHoursEnabled: boolean;

  /** Whether to pause notifications on Yemeni holidays. */
  @Column({ default: true })
  pauseOnYemeniHolidays: boolean;

  /** Maximum daily emails. */
  @Column({ default: 50 })
  maxDailyEmails: number;

  /** Maximum daily SMS. */
  @Column({ default: 5 })
  maxDailySms: number;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @OneToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;
}

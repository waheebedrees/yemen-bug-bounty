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

import { Webhook } from './webhook.entity';

/**
 * History of webhook deliveries.
 */
@Entity('webhook_deliveries')
// @Index(['webhookId'])
// @Index(['success'])
export class WebhookDelivery extends BaseEntityExtended {
  @Column({ type: 'uuid' })
  @Index()
  webhookId: string;

  /** Event that triggered the delivery. */
  @Column({ length: 100 })
  event: string;

  /** Payload sent. */
  @Column({ type: 'jsonb' })
  payload: any;

  /** HTTP response status. */
  @Column({ nullable: true })
  responseStatus: number;

  /** Response body. */
  @Column({ type: 'text', nullable: true })
  responseBody: string;

  /** Whether delivery was successful (2xx status). */
  @Column({ default: false })
  success: boolean;

  /** Attempt number (for retries). */
  @Column({ default: 1 })
  attempt: number;

  /** Duration in milliseconds. */
  @Column()
  durationMs: number;

  @ManyToOne(() => Webhook, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'webhookId' })
  webhook: Webhook;
}

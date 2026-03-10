import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  OneToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntityExtended } from '../base.entity';
import { User } from '../user/user.entity';
import { Institution } from '../institution/institution.entity';

// ============================================================================
// INTEGRATION TABLES (WEBHOOKS, API KEYS, OAUTH) (NEW)
// ============================================================================

/**
 * Webhook endpoints registered by institutions.
 */
@Entity('webhooks')
// @Index(['institutionId'])
// @Index(['createdByUserId'])
export class Webhook extends BaseEntityExtended {
  @Column({ type: 'uuid' })
  @Index()
  institutionId: string;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  createdByUserId: string;

  /** Webhook URL. */
  @Column({ length: 500 })
  url: string;

  /** Description. */
  @Column({ nullable: true, length: 255 })
  description: string;

  /** List of events that trigger this webhook. */
  @Column({ type: 'jsonb', default: [] })
  events: string[];

  /** Hashed secret for signature verification. */
  @Column({ nullable: true, length: 255 })
  secret: string;

  /** Whether the webhook is active. */
  @Column({ default: true })
  isActive: boolean;

  /** Custom headers to include (JSON). */
  @Column({ type: 'jsonb', nullable: true })
  headers: any;

  /** Number of consecutive failures. */
  @Column({ default: 0 })
  failureCount: number;

  /** Last trigger timestamp. */
  @Column({ type: 'timestamptz', nullable: true })
  lastTriggeredAt: Date;

  /** Last successful delivery timestamp. */
  @Column({ type: 'timestamptz', nullable: true })
  lastSuccessAt: Date;

  /** Last failure timestamp. */
  @Column({ type: 'timestamptz', nullable: true })
  lastFailureAt: Date;

  @ManyToOne(() => Institution)
  @JoinColumn({ name: 'institutionId' })
  institution: Institution;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdByUserId' })
  creator?: User;
}

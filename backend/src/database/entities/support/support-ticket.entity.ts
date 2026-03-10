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
import {
  DisputePriority,
  SecurityEventSeverity,
  SupportTicketCategory,
  SupportTicketStatus,
} from '../../../common/enums';
import { User } from '../user/user.entity';

// ============================================================================
// SUPPORT & FEEDBACK TABLES (NEW)
// ============================================================================

/**
 * Support tickets (user inquiries, issues).
 */
@Entity('support_tickets')
// @Index(['ticketNumber'], { unique: true })
// @Index(['createdByUserId'])
// @Index(['assignedToUserId'])
// @Index(['status'])
export class SupportTicket extends BaseEntityExtended {
  /** Human‑readable ticket number (e.g., 'SUP-2025-0001'). */
  @Column({ length: 20, unique: true })
  ticketNumber: string;

  /** Subject of the ticket. */
  @Column({ length: 200 })
  subject: string;

  /** Category. */
  @Column({ enum: SupportTicketCategory })
  category: SupportTicketCategory;

  /** Priority. */
  @Column({ enum: DisputePriority, default: DisputePriority.MEDIUM })
  priority: DisputePriority;

  /** Status. */
  @Column({ enum: SupportTicketStatus, default: SupportTicketStatus.OPEN })
  status: SupportTicketStatus;

  @Column({ type: 'uuid' })
  @Index()
  createdByUserId: string;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  assignedToUserId: string;

  /** Resolution timestamp. */
  @Column({ type: 'timestamptz', nullable: true })
  resolvedAt: Date;

  /** Closure timestamp. */
  @Column({ type: 'timestamptz', nullable: true })
  closedAt: Date;

  /** Number of messages in the ticket. */
  @Column({ default: 0 })
  messageCount: number;

  /** Timestamp of last message. */
  @Column({ type: 'timestamptz', nullable: true })
  lastMessageAt: Date;

  /** Internal notes (JSON array). */
  @Column({ type: 'jsonb', nullable: true })
  internalNotes: string[];

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdByUserId' })
  creator: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'assignedToUserId' })
  assignee?: User;
}

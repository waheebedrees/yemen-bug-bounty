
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
import { SupportTicket } from './support-ticket.entity';




/**
 * Messages within a support ticket.
 */
@Entity('ticket_messages')
@Index(['ticketId'])
@Index(['userId'])
export class TicketMessage extends BaseEntityExtended {
  @Column({ type: 'uuid' })
  @Index()
  ticketId: string;

  @Column({ type: 'uuid' })
  @Index()
  userId: string;

  /** Message content. */
  @Column({ type: 'text' })
  content: string;

  /** Attachments (URLs). */
  @Column({ type: 'jsonb', nullable: true })
  attachments: string[];

  /** Whether the message is internal (staff‑only). */
  @Column({ default: false })
  isInternal: boolean;

  @ManyToOne(() => SupportTicket, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'ticketId' })
  ticket: SupportTicket;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;
}

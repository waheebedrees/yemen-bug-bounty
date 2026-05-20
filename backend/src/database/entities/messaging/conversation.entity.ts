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
} from 'typeorm';
import { BaseEntityExtended } from '../base.entity';
import { User } from '../user/user.entity';

// ============================================================================
// MESSAGING TABLES (NEW)
// ============================================================================

/**
 * Conversations between two users.
 */
@Entity('conversations')
// @Unique(['participant1Id', 'participant2Id'])
// @Check(`"participant1Id" < "participant2Id"`)
// @Index(['participant1Id'])
// @Index(['participant2Id'])
export class Conversation extends BaseEntityExtended {
  @Column({ type: 'uuid' })
  // @Index()
  participant1Id: string;

  @Column({ type: 'uuid' })
  // @Index()
  participant2Id: string;

  /** Timestamp of last message in the conversation. */
  @Column({ type: 'timestamptz', nullable: true })
  lastMessageAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'participant1Id' })
  participant1: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'participant2Id' })
  participant2: User;
}




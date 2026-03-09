import {
  Entity,
  Column,

  ManyToOne,
  JoinColumn,
  Index,

} from 'typeorm';
import { BaseEntityExtended } from '../base.entity';
import { User } from '../user/user.entity';


/**
 * History of reputation changes.
 */
@Entity('reputation_history')
@Index(['userId'])
@Index(['createdAt'])
export class ReputationHistory extends BaseEntityExtended {
  @Column({ type: 'uuid' })
  @Index()
  userId: string;

  /** Change in reputation points. */
  @Column({ default: 0 })
  change: number;

  /** New reputation score after change. */
  @Column({ default: 0 })
  newScore: number;

  /** Reason for change (e.g., 'REPORT_ACCEPTED'). */
  @Column({ nullable: true, length: 255 })
  reason: string;

  /** Additional metadata (e.g., report ID). */
  @Column({ type: 'jsonb', nullable: true })
  metadata: any;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;
}

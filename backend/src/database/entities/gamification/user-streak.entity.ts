import {
  Entity,
  Column,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { BaseEntityExtended } from '../base.entity';
import { User } from '../user/user.entity';

/**
 * User streaks (e.g., consecutive days with activity).
 */
@Entity('user_streaks')
export class UserStreak extends BaseEntityExtended {
  @Column({ type: 'uuid', unique: true })
  userId: string;

  /** Current streak of consecutive days with at least one report submission. */
  @Column({ default: 0 })
  currentSubmissionStreak: number;

  /** Longest submission streak achieved. */
  @Column({ default: 0 })
  longestSubmissionStreak: number;

  /** Last submission date. */
  @Column({ type: 'timestamptz', nullable: true })
  lastSubmissionDate: Date;

  /** Current streak of consecutive days with at least one comment. */
  @Column({ default: 0 })
  currentCommentStreak: number;

  /** Longest comment streak achieved. */
  @Column({ default: 0 })
  longestCommentStreak: number;

  /** Last comment date. */
  @Column({ type: 'timestamptz', nullable: true })
  lastCommentDate: Date;

  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;
}

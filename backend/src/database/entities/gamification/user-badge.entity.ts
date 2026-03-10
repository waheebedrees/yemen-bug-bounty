import {
  Entity,
  Column,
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
import { User } from '../user/user.entity';
import { BadgeDefinition } from './badge-definition.entity';

/**
 * Badges earned by users.
 */
@Entity('user_badges')
@Unique(['userId', 'badgeId'])
// @Index(['userId'])
// @Index(['badgeId'])
export class UserBadge extends BaseEntityExtended {
  @Column({ type: 'uuid' })
  // @Index()
  userId: string;

  @Column({ type: 'uuid' })
  // @Index()
  badgeId: string;

  /** Context in which the badge was earned (e.g., report ID). */
  @Column({ type: 'jsonb', nullable: true })
  context: any;

  /** Whether to feature this badge on the user's profile. */
  @Column({ default: false })
  isFeatured: boolean;

  /** Timestamp when earned. */
  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  earnedAt: Date;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => BadgeDefinition, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'badgeId' })
  badge: BadgeDefinition;
}

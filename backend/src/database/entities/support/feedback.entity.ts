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
import { User } from '../user/user.entity';

/**
 * User feedback (ratings, comments).
 */
@Entity('feedback')
// @Index(['userId'])
export class Feedback extends BaseEntityExtended {
  @Column({ type: 'uuid', nullable: true })
  @Index()
  userId: string;

  /** Type of feedback (e.g., 'GENERAL', 'BUG'). */
  @Column({ length: 50 })
  type: string;

  /** Feedback message. */
  @Column({ type: 'text' })
  message: string;

  /** Numeric rating (1-5). */
  @Column({ nullable: true })
  rating: number;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'userId' })
  user?: User;
}

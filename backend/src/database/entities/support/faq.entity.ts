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
/**
 * Frequently Asked Questions.
 */
@Entity('faq')
// @Index(['category'])
export class FAQ extends BaseEntityExtended {
  /** Question (English). */
  @Column({ length: 500 })
  question: string;

  /** Question (Arabic). */
  @Column({ nullable: true, length: 500 })
  questionArabic: string;

  /** Answer (English). */
  @Column({ type: 'text' })
  answer: string;

  /** Answer (Arabic). */
  @Column({ type: 'text', nullable: true })
  answerArabic: string;

  /** Category. */
  @Column({ nullable: true, length: 50 })
  category: string;

  /** Display order. */
  @Column({ default: 0 })
  order: number;
}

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

// ============================================================================
// GAMIFICATION TABLES (NEW)
// ============================================================================

/**
 * Definitions of badges that users can earn.
 */
@Entity('badge_definitions')
// @Index(['code'], { unique: true })
export class BadgeDefinition extends BaseEntityExtended {
  /** Unique code (e.g., 'FIRST_REPORT'). */
  @Column({ unique: true, length: 50 })
  code: string;

  /** Badge name (English). */
  @Column({ length: 255 })
  name: string;

  /** Badge name (Arabic). */
  @Column({ nullable: true, length: 255 })
  nameArabic: string;

  /** Description (English). */
  @Column({ type: 'text' })
  description: string;

  /** Description (Arabic). */
  @Column({ type: 'text', nullable: true })
  descriptionArabic: string;

  /** URL to badge image. */
  @Column({ length: 500 })
  imageUrl: string;

  /** Category (e.g., 'ACHIEVEMENT', 'SKILL'). */
  @Column({ length: 50 })
  category: string;

  /** Tier (e.g., 'BRONZE', 'SILVER', 'GOLD'). */
  @Column({ nullable: true, length: 20 })
  tier: string;

  /** Criteria for earning the badge (JSON). */
  @Column({ type: 'jsonb', nullable: true })
  criteria: any;

  /** Points awarded when earning the badge. */
  @Column({ default: 0 })
  points: number;

  /** Whether the badge is active. */
  @Column({ default: true })
  isActive: boolean;
}

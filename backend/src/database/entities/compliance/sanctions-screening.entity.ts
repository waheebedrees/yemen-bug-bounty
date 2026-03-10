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
} from 'typeorm';
import { BaseEntityExtended } from '../base.entity';
import { User } from '../user/user.entity';
import { Institution } from '../institution/institution.entity';

// ============================================================================
// SANCTIONS SCREENING TABLES (NEW)
// ============================================================================

/**
 * Records of sanctions screening for users/institutions.
 */
@Entity('sanctions_screenings')
// @Index(['userId'])
// @Index(['institutionId'])
// @Index(['status'])
export class SanctionsScreening extends BaseEntityExtended {
  @Column({ type: 'uuid', nullable: true })
  @Index()
  userId: string;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  institutionId: string;

  @Check(`("userId" IS NOT NULL) OR ("institutionId" IS NOT NULL)`)

  /** Screening status (PENDING, COMPLETED, FAILED). */
  @Column({ default: 'PENDING', length: 20 })
  status: string;

  /** Risk level (LOW, MEDIUM, HIGH). */
  @Column({ nullable: true, length: 20 })
  riskLevel: string;

  /** Names of sanctions lists that matched. */
  @Column('simple-array', { nullable: true })
  matchedLists: string[];

  /** Names that matched (for review). */
  @Column('simple-array', { nullable: true })
  matchedNames: string[];

  /** Raw screening data. */
  @Column({ type: 'jsonb', nullable: true })
  rawData: any;

  /** Error message if failed. */
  @Column({ type: 'text', nullable: true })
  error: string;

  /** Screening timestamp. */
  @Column({ type: 'timestamptz' })
  screeningDate: Date;

  /** Expiration timestamp (when screening must be repeated). */
  @Column({ type: 'timestamptz', nullable: true })
  expiresAt: Date;

  /** Whether the result was overridden by an admin. */
  @Column({ default: false })
  isOverride: boolean;

  /** Reason for override. */
  @Column({ type: 'text', nullable: true })
  overrideReason: string;

  /** User ID who performed override. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  overriddenByUserId: string;

  /** Override timestamp. */
  @Column({ type: 'timestamptz', nullable: true })
  overriddenAt: Date;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'userId' })
  user?: User;

  @ManyToOne(() => Institution, { nullable: true })
  @JoinColumn({ name: 'institutionId' })
  institution?: Institution;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'overriddenByUserId' })
  overriddenBy?: User;
}

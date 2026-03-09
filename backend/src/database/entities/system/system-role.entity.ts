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
 * System roles (e.g., ADMIN, REVIEWER, RESEARCHER).
 */
@Entity('system_roles')
@Index(['roleCode'], { unique: true })
export class SystemRole extends BaseEntityExtended {
  /** Unique role code (e.g., 'ADMIN', 'REVIEWER'). */
  @Column({ unique: true, length: 50 })
  roleCode: string;

  /** Role name (English). */
  @Column({ length: 100 })
  roleName: string;

  /** Role name (Arabic). */
  @Column({ nullable: true, length: 100 })
  roleNameArabic: string;

  /** Description (English). */
  @Column({ type: 'text', nullable: true })
  description: string;

  /** Description (Arabic). */
  @Column({ type: 'text', nullable: true })
  descriptionArabic: string;

  /** Whether this is a built‑in system role (cannot be deleted). */
  @Column({ default: false })
  isSystemRole: boolean;

  /** Whether this role is assigned by default to new users. */
  @Column({ default: false })
  isDefaultRole: boolean;

  /** Precedence level (higher = more privileged). */
  @Column({ default: 100 })
  precedenceLevel: number;

  /** Whether Yemeni verification is required to hold this role. */
  @Column({ default: false })
  requiresYemeniVerification: boolean;

  /** Minimum Yemeni verification level required. */
  @Column({ default: 'NONE', length: 50 })
  verificationLevelRequired: string;

  /** Whether the role is active. */
  @Column({ default: true })
  isActive: boolean;

  @Column({
    type: 'varchar',
    length: 20,
    default: 'medium',
    enum: ['GLOBAL', 'INSTITUTION', 'PROGRAM'],
  })
  allowedScopeTypes: string[];
  
  /** Timestamp when role was deprecated (null if active). */
  @Column({ type: 'timestamptz', nullable: true })
  deprecatedAt: Date;
}

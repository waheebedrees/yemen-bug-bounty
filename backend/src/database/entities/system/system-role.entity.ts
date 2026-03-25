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
import { YemeniVerificationLevel } from 'src/common/enums';
import { RoleAllowedScope } from './role-allowed-scope';
import { User } from '../user/user.entity';

// /**
//  * System roles (e.g., ADMIN, REVIEWER, RESEARCHER).
//  */
// @Entity('system_roles')
// @Index(['roleCode'], { unique: true })
// export class SystemRole extends BaseEntityExtended {
//   /** Unique role code (e.g., 'ADMIN', 'REVIEWER'). */
//   @Column({ unique: true, length: 50 })
//   roleCode: string;

//   /** Role name (English). */
//   @Column({ length: 100 })
//   roleName: string;

//   /** Role name (Arabic). */
//   @Column({ nullable: true, length: 100 })
//   roleNameArabic: string;

//   /** Description (English). */
//   @Column({ type: 'text', nullable: true })
//   description: string;

//   /** Description (Arabic). */
//   @Column({ type: 'text', nullable: true })
//   descriptionArabic: string;

//   /** Whether this is a built‑in system role (cannot be deleted). */
//   @Column({ default: false })
//   isSystemRole: boolean;

//   /** Whether this role is assigned by default to new users. */
//   @Column({ default: false })
//   isDefaultRole: boolean;

//   /** Precedence level (higher = more privileged). */
//   @Column({ default: 100 })
//   precedenceLevel: number;

//   /** Whether Yemeni verification is required to hold this role. */
//   @Column({ default: false })
//   requiresYemeniVerification: boolean;

//   /** Minimum Yemeni verification level required. */
//   @Column({ default: YemeniVerificationLevel.NONE, length: 50 })
//   verificationLevelRequired: YemeniVerificationLevel;

//   /** Whether the role is active. */
//   @Column({ default: true })
//   isActive: boolean;

//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'medium',
//     enum: ['GLOBAL', 'INSTITUTION', 'PROGRAM'],
//   })
//   allowedScopeTypes: string[];

//   /** Timestamp when role was deprecated (null if active). */
//   @Column({ type: 'timestamptz', nullable: true })
//   deprecatedAt: Date;
// }

@Entity('system_roles')
@Index(['roleCode'], { unique: true })
export class SystemRole extends BaseEntityExtended {
  /**
   * Unique role code (e.g., 'ADMIN', 'REVIEWER').
   * Used in permission checks – should be UPPER_SNAKE_CASE.
   */
  @Column({ name: 'role_code', length: 50 })
  roleCode: string;

  /** Role name (English). */
  @Column({ name: 'role_name', length: 100 })
  roleName: string;

  /** Role name (Arabic). */
  @Column({
    type: 'varchar',
    name: 'role_name_arabic',
    nullable: true,
    length: 100,
  })
  roleNameArabic: string | null;

  /** Description (English). */
  @Column({ type: 'text', nullable: true })
  description: string | null;

  /** Description (Arabic). */
  @Column({ name: 'description_arabic', type: 'text', nullable: true })
  descriptionArabic: string | null;

  /** Whether this is a built‑in system role (cannot be deleted). */
  @Column({ name: 'is_system_role', default: false })
  isSystemRole: boolean;

  /** Whether this role is assigned by default to new users. */
  @Column({ name: 'is_default_role', default: false })
  isDefaultRole: boolean;

  /** Precedence level (higher = more privileged). Used for conflict resolution. */
  @Column({ name: 'precedence_level', default: 100 })
  precedenceLevel: number;

  /** Whether Yemeni verification is required to hold this role. */
  @Column({ name: 'requires_yemeni_verification', default: false })
  requiresYemeniVerification: boolean;

  /**
   * Minimum Yemeni verification level required (if any).
   * Consider using an enum (e.g., 'NONE', 'BASIC', 'FULL') for consistency.
   */
  @Column({ name: 'verification_level_required', length: 50, default: 'NONE' })
  verificationLevelRequired: string;

  /** Whether the role is active. Inactive roles cannot be assigned. */
  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  /** Timestamp when role was deprecated (null if active). */
  @Column({ name: 'deprecated_at', type: 'timestamptz', nullable: true })
  deprecatedAt: Date | null;

  /**
   * Scope types this role can be assigned in.
   * Normalized into a separate table for efficient querying and referential integrity.
   */
  @OneToMany(() => RoleAllowedScope, (ras) => ras.role)
  allowedScopes: RoleAllowedScope[];

  @Column({ name: 'created_by_user_id', type: 'uuid', nullable: true })
  createdByUserId: string | null;

  /** User ID of the user who last updated this role. */
  @Column({ name: 'updated_by_user_id', type: 'uuid', nullable: true })
  updatedByUserId: string | null;

  // Optional: add relations to User if needed
  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by_user_id' })
  createdBy?: User;
}

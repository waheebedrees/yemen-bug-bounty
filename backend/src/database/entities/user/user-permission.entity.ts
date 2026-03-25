import {
  Entity,
  Column,
  ManyToOne,
  Check,
  Unique,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntityExtended } from '../base.entity';

import { User } from './user.entity';
import { ScopeType } from '../../../common/enums';
import { Permission } from '../system/permission.entity';
import { GLOBAL_SCOPE_SENTINEL } from 'src/common/constants';

// /**
//  * Direct permission grants to users (overrides role-based permissions).
//  */
// @Entity('user_permissions')
// @Index(['userId', 'permissionId'], { unique: true })
// @Index(['permissionId'])
// export class UserPermission extends BaseEntityExtended {
//   @Column({ name: 'user_id', type: 'uuid' })
//   userId: string;

//   @Column({ name: 'permission_id', type: 'uuid' })
//   permissionId: string;

//   /** Timestamp when granted. */
//   @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
//   grantedAt: Date;

//   /** User ID of the granter. */
//   @Column({ type: 'uuid', nullable: true })
//   grantedByUserId: string;

//   /** Reason for grant. */
//   @Column({ type: 'text', nullable: true })
//   grantReason: string;

//   /** Scope type. */
//   @Column({ enum: ScopeType, default: ScopeType.GLOBAL })
//   scopeType: ScopeType;

//   /** Scope ID. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   scopeId?: string | null;

//   /** Whether this is an ALLOW grant (true) or DENY (false). */
//   @Column({ default: true })
//   isAllow: boolean;

//   /** Whether this is a DENY (kept for compatibility). */
//   @Column({ default: false })
//   isDeny: boolean;

//   /** Precedence (higher overrides lower). */
//   @Column({ default: 100 })
//   precedence: number;

//   /** Expiration date. */
//   @Column({ type: 'timestamptz', nullable: true })
//   expiresAt: Date | null;

//   /** Whether the grant is active. */
//   @Column({ default: true })
//   isActive: boolean;

//   @ManyToOne(() => User)
//   @JoinColumn({ name: 'userId' })
//   user: User;

//   @ManyToOne(() => Permission)
//   @JoinColumn({ name: 'permissionId' })
//   permission: Permission;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'grantedByUserId' })
//   grantedBy?: User;
// }

/**
 * Direct permission grants to users (overrides role‑based permissions).
 * Supports ALLOW/DENY, scoping, precedence, and expiration.
 *
 * Security:
 * - Unique constraint prevents duplicate direct grants.
 * - `isAllow` allows explicit DENY (which overrides ALLOW regardless of precedence).
 * - `precedence` resolves conflicts (higher wins; DENY always overrides ALLOW with same precedence).
 * - `expiresAt` supports temporary grants.
 * - Check constraint ensures sentinel integrity.
 */
@Entity('user_permissions')
@Unique(['userId', 'permissionId', 'scopeType', 'scopeId']) // Prevent duplicate grants
@Check(`(
  scope_type = 'GLOBAL' AND scope_id = '${GLOBAL_SCOPE_SENTINEL}'
) OR (
  scope_type != 'GLOBAL' AND scope_id != '${GLOBAL_SCOPE_SENTINEL}'
)`)
@Index(['userId'])
@Index(['permissionId'])
export class UserPermission extends BaseEntityExtended {
  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({ name: 'permission_id', type: 'uuid' })
  permissionId: string;

  /** Timestamp when granted. */
  @Column({
    name: 'granted_at',
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
  })
  grantedAt: Date;

  /** User ID of the granter (nullable if system‑granted). */
  @Column({ name: 'granted_by_user_id', type: 'uuid', nullable: true })
  grantedByUserId: string | null;

  /** Reason for grant. */
  @Column({ name: 'grant_reason', type: 'text', nullable: true })
  grantReason: string | null;

  /** Scope type (GLOBAL, INSTITUTION, PROGRAM). */
  @Column({ name: 'scope_type', enum: ScopeType, default: ScopeType.GLOBAL })
  scopeType: ScopeType;

  /**
   * Scope ID – uses a sentinel UUID for GLOBAL scope.
   * Must be explicitly set; never null.
   */
  @Column({ name: 'scope_id', type: 'uuid', default: GLOBAL_SCOPE_SENTINEL })
  @Index()
  scopeId: string;

  /** Whether this is an ALLOW grant (true) or DENY (false). */
  @Column({ name: 'is_allow', default: true })
  isAllow: boolean;

  /** Whether this is a DENY (kept for compatibility). */
  @Column({ default: false })
  isDeny: boolean;

  /** Precedence (higher overrides lower). */
  @Column({ default: 100 })
  precedence: number;

  /** Expiration date (null = never expires). */
  @Column({ name: 'expires_at', type: 'timestamptz', nullable: true })
  expiresAt: Date | null;

  /** Whether the grant is active. */
  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  // Relations
  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Permission)
  @JoinColumn({ name: 'permission_id' })
  permission: Permission;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'granted_by_user_id' })
  grantedBy?: User;
}

/*
  ============================================================================
  NOTE ON REMOVING RoleAllowedScope (Alternative Design)
  ============================================================================
  If you prefer to keep allowed scope types as a simple array inside SystemRole
  (e.g., using PostgreSQL's native array type), you can remove the
  RoleAllowedScope entity and modify SystemRole as follows:

  @Column({ name: 'allowed_scope_types', type: 'enum', array: true, enum: ScopeType, default: [] })
  allowedScopeTypes: ScopeType[];

  Trade‑offs of the array approach:
  + Simpler schema, fewer joins.
  + Easier to manage for small, static sets.
  - Cannot attach additional metadata to each allowed scope.
  - Less efficient for queries like "find all roles that allow PROGRAM scope".
  - Loses referential integrity (no foreign key constraints).
  - Not compatible with all databases (requires PostgreSQL array support).

  The normalized junction table (RoleAllowedScope) is recommended for most
  production systems due to better queryability, extensibility, and integrity.
  Choose based on your specific requirements.
*/

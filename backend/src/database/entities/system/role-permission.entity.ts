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
import { Permission } from './permission.entity';
import { ScopeType } from '../../../common/enums';
import { SystemRole } from './system-role.entity';
import { GLOBAL_SCOPE_SENTINEL } from 'src/common/constants';

// /**
//  * Many-to-many relationship between roles and permissions.
//  */
// @Entity('role_permissions')
// export class RolePermission extends BaseEntityExtended {
//   @PrimaryColumn({ name: 'role_id', type: 'uuid' })
//   roleId: string;

//   @PrimaryColumn({ name: 'permission_id', type: 'uuid' })
//   permissionId: string;

//   /** Timestamp when the permission was granted to the role. */
//   @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
//   grantedAt: Date;

//   /** User ID of the granter. */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   grantedByUserId: string;

//   /** Reason for granting this permission. */
//   @Column({ type: 'text', nullable: true })
//   grantReason: string;

//   /** Scope type (global, institution, program). */
//   @Column({ enum: ScopeType, default: ScopeType.GLOBAL })
//   scopeType: ScopeType;

//   /** Scope ID (if scopeType is not GLOBAL). */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   scopeId: string | null;

//   /** Whether this permission is inherited from another role. */
//   @Column({ default: false })
//   isInherited: boolean;

//   /** Role ID from which it is inherited (if applicable). */
//   @Column({ type: 'uuid', nullable: true })
//   @Index()
//   inheritedFromRoleId: string;

//   /** Expiration date of this permission grant. */
//   @Column({ type: 'timestamptz', nullable: true })
//   expiresAt: Date;

//   /** Whether the grant is active. */
//   @Column({ default: true })
//   isActive: boolean;

//   @ManyToOne(() => SystemRole)
//   @JoinColumn({ name: 'roleId' })
//   role: SystemRole;

//   @ManyToOne(() => Permission)
//   @JoinColumn({ name: 'permissionId' })
//   permission: Permission;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'grantedByUserId' })
//   grantedBy?: User;
// }

/**
 * Many-to-many relationship between roles and permissions.
 * Includes scoping, expiration, and audit metadata.
 *
 * Security:
 * - Unique constraint prevents duplicate grants.
 * - Check constraint ensures the sentinel UUID is used only for GLOBAL scope.
 * - `grantedByUserId` tracks who granted the permission (nullable for system grants).
 * - `expiresAt` supports temporary privileges.
 * - `isActive` allows temporary deactivation without deletion.
 */
@Entity('role_permissions')
@Unique(['roleId', 'permissionId', 'scopeType', 'scopeId']) // Prevent duplicate grants
@Check(`(
  scope_type = 'GLOBAL' AND scope_id = '${GLOBAL_SCOPE_SENTINEL}'
) OR (
  scope_type != 'GLOBAL' AND scope_id != '${GLOBAL_SCOPE_SENTINEL}'
)`)
@Index(['roleId'])
@Index(['permissionId'])
export class RolePermission extends BaseEntityExtended {
  @Column({ name: 'role_id', type: 'uuid' })
  roleId: string;

  @Column({ name: 'permission_id', type: 'uuid' })
  permissionId: string;

  /** Timestamp when the permission was granted to the role. */
  @Column({
    name: 'granted_at',
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
  })
  grantedAt: Date;

  /** User ID of the granter (nullable if system‑granted). */
  @Column({ name: 'granted_by_user_id', type: 'uuid', nullable: true })
  @Index()
  grantedByUserId: string | null;

  /** Reason for granting this permission. */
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

  /** Expiration date of this permission grant (null = never expires). */
  @Column({ name: 'expires_at', type: 'timestamptz', nullable: true })
  expiresAt: Date | null;

  /** Whether the grant is active. */
  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  // Relations
  @ManyToOne(() => SystemRole)
  @JoinColumn({ name: 'role_id' })
  role: SystemRole;

  @ManyToOne(() => Permission)
  @JoinColumn({ name: 'permission_id' })
  permission: Permission;

  @ManyToOne(() => User, { nullable: true }) // User entity defined below
  @JoinColumn({ name: 'granted_by_user_id' })
  grantedBy?: User;
}

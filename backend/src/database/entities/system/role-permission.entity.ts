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

/**
 * Many-to-many relationship between roles and permissions.
 */
@Entity('role_permissions')
export class RolePermission extends BaseEntityExtended {
  @PrimaryColumn({ name: 'role_id', type: 'uuid' })
  roleId: string;

  @PrimaryColumn({ name: 'permission_id', type: 'uuid' })
  permissionId: string;

  /** Timestamp when the permission was granted to the role. */
  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  grantedAt: Date;

  /** User ID of the granter. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  grantedByUserId: string;

  /** Reason for granting this permission. */
  @Column({ type: 'text', nullable: true })
  grantReason: string;

  /** Scope type (global, institution, program). */
  @Column({ enum: ScopeType, default: ScopeType.GLOBAL })
  scopeType: ScopeType;

  /** Scope ID (if scopeType is not GLOBAL). */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  scopeId: string | null;

  /** Whether this permission is inherited from another role. */
  @Column({ default: false })
  isInherited: boolean;

  /** Role ID from which it is inherited (if applicable). */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  inheritedFromRoleId: string;

  /** Expiration date of this permission grant. */
  @Column({ type: 'timestamptz', nullable: true })
  expiresAt: Date;

  /** Whether the grant is active. */
  @Column({ default: true })
  isActive: boolean;

  @ManyToOne(() => SystemRole)
  @JoinColumn({ name: 'roleId' })
  role: SystemRole;

  @ManyToOne(() => Permission)
  @JoinColumn({ name: 'permissionId' })
  permission: Permission;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'grantedByUserId' })
  grantedBy?: User;
}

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

import { User } from './user.entity';
import { ScopeType } from '../enums';
import { Permission } from '../system/permission.entity';



/**
 * Direct permission grants to users (overrides role-based permissions).
 */
@Entity('user_permissions')
@Index(['userId', 'permissionId'], { unique: true })
@Index(['permissionId'])
export class UserPermission extends BaseEntityExtended {
  @Column({ type: 'uuid' })
  @Index()
  userId: string;

  @Column({ type: 'uuid' })
  @Index()
  permissionId: string;

  /** Timestamp when granted. */
  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  grantedAt: Date;

  /** User ID of the granter. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  grantedByUserId: string;

  /** Reason for grant. */
  @Column({ type: 'text', nullable: true })
  grantReason: string;

  /** Scope type. */
  @Column({ enum: ScopeType, default: ScopeType.GLOBAL })
  scopeType: ScopeType;

  /** Scope ID. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  scopeId?: string| null;

  /** Whether this is an ALLOW grant (true) or DENY (false). */
  @Column({ default: true })
  isAllow: boolean;

  /** Whether this is a DENY (kept for compatibility). */
  @Column({ default: false })
  isDeny: boolean;

  /** Precedence (higher overrides lower). */
  @Column({ default: 100 })
  precedence: number;

  /** Expiration date. */
  @Column({ type: 'timestamptz', nullable: true })
  expiresAt: Date| null;

  /** Whether the grant is active. */
  @Column({ default: true })
  isActive: boolean;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => Permission)
  @JoinColumn({ name: 'permissionId' })
  permission: Permission;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'grantedByUserId' })
  grantedBy?: User;
}
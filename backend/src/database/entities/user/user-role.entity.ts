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
import { SystemRole } from '../system/system-role.entity';
import { ScopeType } from '../../../common/enums';
import { GLOBAL_SCOPE_SENTINEL } from 'src/common/constants';

/**
 * Assignment of roles to users with optional scope, expiration, and multi‑level approval.
 *
 * Security:
 * - Unique constraint prevents duplicate role assignments in the same scope.
 * - Check constraint enforces sentinel usage for GLOBAL scope.
 * - `assignedByUserId`, `approvedByUserId`, `yemeniApprovedByUserId` provide full audit trail.
 * - `requiresApproval` and `yemeniApprovalRequired` support multi‑step approval workflows.
 * - `expiresAt` enforces temporary assignments.
 */
@Entity('user_roles')
@Unique(['userId', 'roleId', 'scopeType', 'scopeId']) // One assignment per user+role+scope
@Check(`(
  scope_type = 'GLOBAL' AND scope_id = '${GLOBAL_SCOPE_SENTINEL}'
) OR (
  scope_type != 'GLOBAL' AND scope_id != '${GLOBAL_SCOPE_SENTINEL}'
)`) // Ensure sentinel is only used for GLOBAL scope
@Index(['userId']) // Optimize lookups by user
@Index(['roleId']) // Optimize lookups by role
export class UserRole extends BaseEntityExtended {
  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({ name: 'role_id', type: 'uuid' })
  roleId: string;

  /** Timestamp when the role was assigned. */
  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  assignedAt: Date;

  /** User ID of the assigner (nullable if system‑assigned). */
  @Column({ name: 'assigned_by_user_id', type: 'uuid', nullable: true })
  @Index()
  assignedByUserId: string | null;

  /** Reason for assignment. */
  @Column({ type: 'text', nullable: true })
  assignmentReason: string | null;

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

  /** Expiration date of the role assignment (null = never expires). */
  @Column({ name: 'expires_at', type: 'timestamptz', nullable: true })
  expiresAt: Date | null;

  /** Whether the assignment is currently active. */
  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  /** Whether this assignment requires approval before becoming active. */
  @Column({ name: 'requires_approval', default: false })
  requiresApproval: boolean;

  /** User ID of the approver. */
  @Column({ name: 'approved_by_user_id', type: 'uuid', nullable: true })
  @Index()
  approvedByUserId: string | null;

  /** Timestamp of approval. */
  @Column({ name: 'approved_at', type: 'timestamptz', nullable: true })
  approvedAt: Date | null;

  /** Approval notes. */
  @Column({ name: 'approval_notes', type: 'text', nullable: true })
  approvalNotes: string | null;

  /** Whether Yemeni approval is required for this assignment. */
  @Column({ name: 'yemeni_approval_required', default: false })
  yemeniApprovalRequired: boolean;

  /** User ID of Yemeni approver. */
  @Column({ name: 'yemeni_approved_by_user_id', type: 'uuid', nullable: true })
  @Index()
  yemeniApprovedByUserId: string | null;

  /** Timestamp of Yemeni approval. */
  @Column({ name: 'yemeni_approved_at', type: 'timestamptz', nullable: true })
  yemeniApprovedAt: Date | null;

  // Relations
  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => SystemRole)
  @JoinColumn({ name: 'role_id' })
  role: SystemRole;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'assigned_by_user_id' })
  assignedBy?: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'approved_by_user_id' })
  approvedBy?: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'yemeni_approved_by_user_id' })
  yemeniApprovedBy?: User;
}

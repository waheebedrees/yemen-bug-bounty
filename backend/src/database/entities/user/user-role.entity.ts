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

/**
 * Assignment of roles to users (with optional scope).
 */
@Entity('user_roles')
@Index(['userId', 'roleId'], { unique: true })
@Unique(['userId', 'roleId', 'scopeType', 'scopeId'])
@Index(['userId'])
export class UserRole extends BaseEntityExtended {
  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({ name: 'role_id', type: 'uuid' })
  roleId: string;

  /** Timestamp when the role was assigned. */
  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  assignedAt: Date;

  /** User ID of the assigner. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  assignedByUserId: string;

  /** Reason for assignment. */
  @Column({ type: 'text', nullable: true })
  assignmentReason: string;

  /** Scope type. */
  @Column({ enum: ScopeType, default: ScopeType.GLOBAL })
  scopeType: ScopeType;

  /** Scope ID. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  scopeId?: string | null;

  /** Expiration date of the role assignment. */
  @Column({ type: 'timestamptz', nullable: true })
  expiresAt: Date;

  /** Whether the assignment is active. */
  @Column({ default: true })
  isActive: boolean;

  /** Whether this assignment requires approval before becoming active. */
  @Column({ default: false })
  requiresApproval: boolean;

  /** User ID of the approver. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  approvedByUserId: string;

  /** Timestamp of approval. */
  @Column({ type: 'timestamptz', nullable: true })
  approvedAt: Date;

  /** Approval notes. */
  @Column({ type: 'text', nullable: true })
  approvalNotes: string;

  /** Whether Yemeni approval is required for this assignment. */
  @Column({ default: false })
  yemeniApprovalRequired: boolean;

  /** User ID of Yemeni approver. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  yemeniApprovedByUserId: string;

  /** Timestamp of Yemeni approval. */
  @Column({ type: 'timestamptz', nullable: true })
  yemeniApprovedAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => SystemRole)
  @JoinColumn({ name: 'roleId' })
  role: SystemRole;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'assignedByUserId' })
  assignedBy?: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'approvedByUserId' })
  approvedBy?: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'yemeniApprovedByUserId' })
  yemeniApprovedBy?: User;
}

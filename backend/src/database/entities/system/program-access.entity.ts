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
import { InstitutionMembershipType, ProgramStatus, ProgramVisibility } from '../enums';
import { User } from '../user/user.entity';
import { BountyProgram } from '../institution/bounty-program.entity';
import { Group } from '../institution/group.entity';

/**
 * Explicit access grants to a bounty program (for users, groups, or institutions).
 */
@Entity('program_access')
@Index(['programId', 'userId', 'groupId', 'institutionId'])
@Index(['userId'])
@Index(['groupId'])
@Index(['institutionId'])
export class ProgramAccess extends BaseEntityExtended {
  @Column({ type: 'uuid' })
  @Index()
  programId: string;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  userId: string;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  groupId: string;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  institutionId: string;

  /** Type of access (VIEW, SUBMIT, REVIEW, MANAGE, OWNER). */
  @Column({ length: 50 })
  accessType: string;

  /** Whether Yemeni approval is required. */
  @Column({ default: false })
  requiresYemeniApproval: boolean;

  /** Whether Yemeni approval has been granted. */
  @Column({ default: false })
  yemeniApproved: boolean;

  /** User ID of Yemeni approver. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  yemeniApprovedBy: string;

  /** Timestamp of Yemeni approval. */
  @Column({ type: 'timestamptz', nullable: true })
  yemeniApprovedAt: Date;

  /** Timestamp when access was granted. */
  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  grantedAt: Date;

  /** User ID of the granter. */
  @Column({ type: 'uuid', nullable: true })
  @Index()
  grantedBy: string;

  /** Reason for granting access. */
  @Column({ nullable: true, length: 255 })
  grantReason: string;

  /** Expiration date. */
  @Column({ type: 'timestamptz', nullable: true })
  expiresAt: Date;

  /** Whether the grant is active. */
  @Column({ default: true })
  isActive: boolean;

  @ManyToOne(() => BountyProgram, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'programId' })
  program: BountyProgram;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'userId' })
  user?: User;

  @ManyToOne(() => Group, { nullable: true })
  @JoinColumn({ name: 'groupId' })
  group?: Group;

}

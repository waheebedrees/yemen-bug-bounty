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
import { InstitutionMembershipType } from '../../../common/enums';
import { User } from '../user/user.entity';
import { Institution } from './institution.entity';

/**
 * Members of an institution (staff, security team, etc.).
 */
@Entity('institution_members')
@Unique(['institutionId', 'userId'])
@Index(['institutionId'])
@Index(['userId'])
@Index(['membershipType'])
export class InstitutionMemberEntity extends BaseEntityExtended {
  @Column({ type: 'uuid' })
  institutionId: string;

  @Column({ type: 'uuid' })
  userId: string;

  /** Membership type (role within the institution). */
  @Column({
    enum: InstitutionMembershipType,
    default: InstitutionMembershipType.MEMBER,
  })
  membershipType: InstitutionMembershipType;

  /** Job title (English). */
  @Column({ nullable: true, length: 100 })
  title: string;

  /** Job title (Arabic). */
  @Column({ nullable: true, length: 100 })
  titleArabic: string;

  /** Department. */
  @Column({ nullable: true, length: 100 })
  department: string;

  /** Granular permissions (may be derived from membershipType). */
  @Column({ default: false })
  canManagePrograms: boolean;

  @Column({ default: false })
  canManageMembers: boolean;

  @Column({ default: true })
  canViewReports: boolean;

  @Column({ default: false })
  canTriageReports: boolean;

  @Column({ default: false })
  canPayBounties: boolean;

  @Column({ default: false })
  canManageSettings: boolean;

  /** Whether Yemeni approval is required for this membership. */
  @Column({ default: false })
  requiresYemeniApproval: boolean;

  /** Whether Yemeni approval has been granted. */
  @Column({ default: false })
  yemeniApproved: boolean;

  /** User ID of Yemeni approver. */
  @Column({ type: 'uuid', nullable: true })
  // @Index()
  yemeniApprovedByUserId: string;

  /** Timestamp of Yemeni approval. */
  @Column({ type: 'timestamptz', nullable: true })
  yemeniApprovedAt: Date;

  /** Membership status (ACTIVE, PENDING, REMOVED). */
  @Column({ default: 'ACTIVE', length: 20 })
  membershipStatus: string;

  /** Hashed invitation token (if invited via email). */
  @Column({ nullable: true, length: 255 })
  invitationTokenHash: string;

  /** Timestamp when invitation was sent. */
  @Column({ type: 'timestamptz', nullable: true })
  invitationSentAt: Date;

  /** Timestamp when invitation was accepted. */
  @Column({ type: 'timestamptz', nullable: true })
  invitationAcceptedAt: Date;

  /** User ID of the inviter. */
  @Column({ type: 'uuid', nullable: true })
  // @Index()
  invitedByUserId: string;

  /** Email address to which invitation was sent. */
  @Column({ nullable: true, length: 255 })
  invitationEmail: string;

  /** Timestamp when the member joined (accepted). */
  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  joinedAt: Date;

  /** Timestamp when membership was removed. */
  @Column({ type: 'timestamptz', nullable: true })
  removedAt: Date;

  @ManyToOne(() => Institution)
  @JoinColumn({ name: 'institutionId' })
  institution: Institution;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'invitedByUserId' })
  invitedBy?: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'yemeniApprovedByUserId' })
  yemeniApprovedBy?: User;
}

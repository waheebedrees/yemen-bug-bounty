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
import {
  CommentType,
  InstitutionMembershipType,
  ModerationStatus,
  ProgramStatus,
  ProgramVisibility,
} from '../../../common/enums';
import { User } from '../user/user.entity';
import { VulnerabilityReport } from './vulnerability-report.entity';

/**
 * Comments on vulnerability reports (public, internal, admin-only).
 */
@Entity('report_comments')
@Index(['reportId'])
@Index(['userId'])
@Index(['parentCommentId'])
export class ReportComment extends BaseEntityExtended {
  @Column({ type: 'uuid' })
  // @Index()
  reportId: string;

  @Column({ type: 'uuid' })
  // @Index()
  userId: string;

  @Column({ type: 'uuid', nullable: true })
  // @Index()
  parentCommentId: string;

  /** Comment content (plain text or markdown). */
  @Column({ type: 'text' })
  content: string;

  /** Rendered HTML version (if markdown). */
  @Column({ type: 'text', nullable: true })
  contentHtml: string;

  /** Visibility of the comment. */
  @Column({ enum: CommentType, default: CommentType.PUBLIC })
  commentType: CommentType;

  /** Whether the content is markdown. */
  @Column({ default: true })
  isMarkdown: boolean;
  @Column({ default: true })
  isSystem: boolean;

  /** Attachments (JSON array). */
  @Column({ type: 'jsonb', nullable: true })
  attachments: any;

  /** Mentioned users (IDs). */
  @Column({ type: 'jsonb', nullable: true })
  mentionedUsers: string[];

  /** Mentioned teams/groups (IDs). */
  @Column({ type: 'jsonb', nullable: true })
  mentionedTeams: string[];

  /** Moderation status. */
  @Column({ enum: ModerationStatus, default: ModerationStatus.APPROVED })
  moderationStatus: ModerationStatus;

  /** User ID of moderator. */
  @Column({ type: 'uuid', nullable: true })
  // @Index()
  moderatedByUserId: string;

  /** Timestamp of moderation. */
  @Column({ type: 'timestamptz', nullable: true })
  moderatedAt: Date;

  /** Reason for moderation action. */
  @Column({ type: 'text', nullable: true })
  moderationReason: string;

  /** Whether the comment has been edited. */
  @Column({ default: false })
  edited: boolean;

  /** Edit history (JSON array). */
  @Column({ type: 'jsonb', nullable: true })
  editHistory: any;

  /** Reason for last edit. */
  @Column({ length: 200, nullable: true })
  editReason: string;

  /** Timestamp of last edit. */
  @Column({ type: 'timestamptz', nullable: true })
  lastEditedAt: Date;

  /** Reactions (e.g., { like: 5, thumbsUp: 2 }). */
  @Column({ type: 'jsonb', default: {} })
  reactions: any;

  /** Whether the comment contains Yemeni data (compliance). */
  @Column({ default: false })
  containsYemeniData: boolean;

  /** Whether Yemeni review is required. */
  @Column({ default: false })
  requiresYemeniReview: boolean;

  /** Whether Yemeni review has been performed. */
  @Column({ default: false })
  yemeniReviewed: boolean;

  @ManyToOne(() => VulnerabilityReport, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'reportId' })
  report: VulnerabilityReport;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => ReportComment, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'parentCommentId' })
  parent: ReportComment;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'moderatedByUserId' })
  moderatedBy?: User;
}

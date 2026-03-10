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
import { CollaborationRole, CollaborationStatus } from '../../../common/enums';
import { User } from '../user/user.entity';

import { VulnerabilityReport } from './vulnerability-report.entity';
// ============================================================================
// COLLABORATION TABLES (NEW)
// ============================================================================

/**
 * Collaborators on a vulnerability report (co‑authors, reviewers).
 */
@Entity('report_collaborations')
@Unique(['reportId', 'userId'])
@Index(['reportId'])
@Index(['userId'])
export class ReportCollaboration extends BaseEntityExtended {
  @Column({ type: 'uuid' })
  // @Index()
  reportId: string;

  @Column({ type: 'uuid' })
  // @Index()
  userId: string;

  /** Role in the collaboration. */
  @Column({ enum: CollaborationRole, default: CollaborationRole.REVIEWER })
  role: CollaborationRole;

  /** Status of the collaboration. */
  @Column({ enum: CollaborationStatus, default: CollaborationStatus.PENDING })
  status: CollaborationStatus;

  /** User ID of the inviter. */
  @Column({ type: 'uuid', nullable: true })
  // @Index()
  invitedByUserId: string;

  /** Invitation timestamp. */
  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  invitedAt: Date;

  /** Acceptance timestamp. */
  @Column({ type: 'timestamptz', nullable: true })
  acceptedAt: Date;

  /** Expiration timestamp for the invitation. */
  @Column({ type: 'timestamptz', nullable: true })
  expiresAt: Date;

  @ManyToOne(() => VulnerabilityReport, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'reportId' })
  report: VulnerabilityReport;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'invitedByUserId' })
  invitedBy?: User;
}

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
import { PermissionRiskLevel } from '../enums';


/**
 * Individual permissions (e.g., 'reports:create', 'users:manage').
 */
@Entity('permissions')
@Index(['permissionCode'], { unique: true })
export class Permission extends BaseEntityExtended {
  /** Unique permission code (e.g., 'reports:create'). */
  @Column({ unique: true, length: 100 })
  permissionCode: string;

  /** Permission name (English). */
  @Column({ length: 100 })
  permissionName: string;

  /** Permission name (Arabic). */
  @Column({ nullable: true, length: 100 })
  permissionNameArabic: string;

  /** Description (English). */
  @Column({ type: 'text', nullable: true })
  description: string;

  /** Description (Arabic). */
  @Column({ type: 'text', nullable: true })
  descriptionArabic: string;

  /** Category grouping (e.g., 'REPORTS', 'USERS'). */
  @Column({ length: 50 })
  permissionCategory: string;

  /** Risk level associated with granting this permission. */
  @Column({ enum: PermissionRiskLevel, default: PermissionRiskLevel.MEDIUM })
  riskLevel: PermissionRiskLevel;

  /** Whether Yemeni approval is required to grant this permission. */
  @Column({ default: false })
  requiresYemeniApproval: boolean;

  /** Reference to Yemeni regulation if applicable. */
  @Column({ nullable: true, length: 100 })
  yemeniRegulationReference: string;

  /** Whether the permission is active. */
  @Column({ default: true })
  isActive: boolean;

  /** Timestamp when permission was deprecated. */
  @Column({ type: 'timestamptz', nullable: true })
  deprecatedAt: Date;
}

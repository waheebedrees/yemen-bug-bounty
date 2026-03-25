import { Entity, Column, Index } from 'typeorm';
import { BaseEntityExtended } from '../base.entity';
import { PermissionRiskLevel } from '../../../common/enums';

// /**
//  * Individual permissions (e.g., 'reports:create', 'users:manage').
//  */
// @Entity('permissions')
// // @Index(['permissionCode'], { unique: true })
// export class Permission extends BaseEntityExtended {
//   /** Unique permission code (e.g., 'reports:create'). */
//   @Column({ unique: true, length: 100 })
//   permissionCode: string;

//   /** Permission name (English). */
//   @Column({ length: 100 })
//   permissionName: string;

//   /** Permission name (Arabic). */
//   @Column({ nullable: true, length: 100 })
//   permissionNameArabic: string;

//   /** Description (English). */
//   @Column({ type: 'text', nullable: true })
//   description: string;

//   /** Description (Arabic). */
//   @Column({ type: 'text', nullable: true })
//   descriptionArabic: string;

//   /** Category grouping (e.g., 'REPORTS', 'USERS'). */
//   @Column({ length: 50 })
//   permissionCategory: string;

//   /** Risk level associated with granting this permission. */
//   @Column({ enum: PermissionRiskLevel, default: PermissionRiskLevel.MEDIUM })
//   riskLevel: PermissionRiskLevel;

//   /** Whether Yemeni approval is required to grant this permission. */
//   @Column({ default: false })
//   requiresYemeniApproval: boolean;

//   /** Reference to Yemeni regulation if applicable. */
//   @Column({ nullable: true, length: 100 })
//   yemeniRegulationReference: string;

//   /** Whether the permission is active. */
//   @Column({ default: true })
//   isActive: boolean;

//   /** Timestamp when permission was deprecated. */
//   @Column({ type: 'timestamptz', nullable: true })
//   deprecatedAt: Date;
// }

/**
 * Individual permissions (e.g., 'reports:create', 'users:manage').
 *
 * Security:
 * - `permissionCode` is unique and used in access control – never trust client‑supplied codes.
 * - `riskLevel` helps in auditing and approval workflows.
 * - `requiresYemeniApproval` flags permissions that need extra oversight.
 * - Soft delete preserves historical grants.
 */
@Entity('permissions')
@Index(['permissionCode'], { unique: true })
export class Permission extends BaseEntityExtended {
  /** Unique permission code (e.g., 'reports:create'). */
  @Column({ name: 'permission_code', length: 100 })
  permissionCode: string;

  /** Permission name (English). */
  @Column({ name: 'permission_name', length: 100 })
  permissionName: string;

  /** Permission name (Arabic). */
  @Column({
    type: 'varchar',
    name: 'permission_name_arabic',
    nullable: true,
    length: 100,
  })
  permissionNameArabic: string | null;

  /** Description (English). */
  @Column({ type: 'text', nullable: true })
  description: string | null;

  /** Description (Arabic). */
  @Column({ name: 'description_arabic', type: 'text', nullable: true })
  descriptionArabic: string | null;

  /** Category grouping (e.g., 'REPORTS', 'USERS'). */
  @Column({ name: 'permission_category', length: 50 })
  permissionCategory: string;

  /** Risk level associated with granting this permission. */
  @Column({
    name: 'risk_level',
    enum: PermissionRiskLevel,
    default: PermissionRiskLevel.MEDIUM,
  })
  riskLevel: PermissionRiskLevel;

  /** Whether Yemeni approval is required to grant this permission. */
  @Column({ name: 'requires_yemeni_approval', default: false })
  requiresYemeniApproval: boolean;

  /** Reference to Yemeni regulation if applicable. */
  @Column({
    type: 'varchar',
    name: 'yemeni_regulation_reference',
    nullable: true,
    length: 100,
  })
  yemeniRegulationReference: string | null;

  /** Whether the permission is active. Inactive permissions cannot be granted. */
  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  /** Timestamp when permission was deprecated (null if active). */
  @Column({ name: 'deprecated_at', type: 'timestamptz', nullable: true })
  deprecatedAt: Date | null;

  @Column({ name: 'created_by_user_id', type: 'uuid', nullable: true })
  createdByUserId: string | null;

  /** User ID of the user who last updated this role. */
  @Column({ name: 'updated_by_user_id', type: 'uuid', nullable: true })
  updatedByUserId: string | null;
}

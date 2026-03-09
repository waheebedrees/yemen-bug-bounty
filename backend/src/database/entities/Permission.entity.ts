// import { Entity, Column, OneToMany } from 'typeorm';
// import { RolePermission } from './RolePermission.entity';

// import { ApiProperty } from '@nestjs/swagger';

// import { BaseEntityExtended } from './base.entity';
// import { UserPermission } from './user-permission.entity';

// @Entity('permissions')
// export class Permission extends BaseEntityExtended {
//   @Column({ name: 'permission_code', length: 100, unique: true })
//   permissionCode: string;

//   @Column({ name: 'permission_name', length: 200 })
//   permissionName: string;

//   @Column({ name: 'permission_name_arabic', length: 200, nullable: true })
//   permissionNameArabic: string;

//   @Column({ type: 'text', nullable: true })
//   description: string;

//   @Column({ name: 'description_arabic', type: 'text', nullable: true })
//   descriptionArabic: string;

//   @ApiProperty({ description: 'Permission category' })
//   @Column({
//     name: 'permission_category',
//     type: 'varchar',
//     length: 50,
//     enum: [
//       'user_management',
//       'report_management',
//       'institution_management',
//       'bounty_management',
//       'system_management',
//       'audit_management',
//       'security_management',
//       'compliance_management',
//     ],
//   })
//   permissionCategory: string;

//   @ApiProperty({ description: 'Risk level', default: 'medium' })
//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'medium',
//     enum: ['critical', 'high', 'medium', 'low', 'info'],
//   })
//   riskLevel: string;

//   @ApiProperty({ description: 'Requires Yemen clearance flag', default: false })
//   @Column({ type: 'boolean', default: false })
//   requiresYemenClearance: boolean;

//   @ApiProperty({ description: 'Minimum clearance level', default: 1 })
//   @Column({ type: 'int', default: 1 })
//   minimumClearanceLevel: number;

//   @Column({ name: 'requires_yemeni_approval', default: false })
//   requiresYemeniApproval: boolean;

//   @Column({ name: 'yemeni_regulation_reference', length: 100, nullable: true })
//   yemeniRegulationReference: string;

//   @Column({ name: 'is_active', default: true })
//   isActive: boolean;

//   @Column({ name: 'deprecated_at', type: 'timestamptz', nullable: true })
//   deprecatedAt: Date;

//   // Relationships
//   @OneToMany(() => RolePermission, (rp) => rp.permission)
//   rolePermissions: RolePermission[];

//   @OneToMany(() => UserPermission, (up) => up.permission)
//   userPermissions: UserPermission[];
// }

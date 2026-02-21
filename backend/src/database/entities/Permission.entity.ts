import { Entity, Column, OneToMany } from 'typeorm';
import { RolePermission } from './RolePermission.entity';

import { ApiProperty } from '@nestjs/swagger';

import { BaseEntityExtended } from './base.entity';
import { UserPermission } from './user-permission.entity';


@Entity('permissions')
export class Permission extends BaseEntityExtended {
  @ApiProperty({ description: 'Permission code' })
  @Column({ type: 'varchar', length: 100, unique: true })
  code: string;

  @ApiProperty({ description: 'Permission name' })
  @Column({ type: 'varchar', length: 200 })
  name: string;

  @ApiProperty({ description: 'Permission name in Arabic', required: false })
  @Column({ type: 'varchar', length: 200, nullable: true })
  nameAr: string;

  @ApiProperty({ description: 'Permission description', required: false })
  @Column({ type: 'text', nullable: true })
  description: string;

  @ApiProperty({
    description: 'Permission description in Arabic',
    required: false,
  })
  @Column({ type: 'text', nullable: true })
  descriptionAr: string;

  @ApiProperty({ description: 'Permission category' })
  @Column({
    type: 'varchar',
    length: 50,
    enum: [
      'user_management',
      'report_management',
      'institution_management',
      'bounty_management',
      'system_management',
      'audit_management',
      'security_management',
      'compliance_management',
    ],
  })
  category: string;

  @ApiProperty({ description: 'Risk level', default: 'medium' })
  @Column({
    type: 'varchar',
    length: 20,
    default: 'medium',
    enum: ['critical', 'high', 'medium', 'low', 'info'],
  })
  riskLevel: string;

  // Yemen Context
  @ApiProperty({ description: 'Requires Yemen clearance flag', default: false })
  @Column({ type: 'boolean', default: false })
  requiresYemenClearance: boolean;

  @ApiProperty({ description: 'Minimum clearance level', default: 1 })
  @Column({ type: 'int', default: 1 })
  minimumClearanceLevel: number;

  @ApiProperty({ description: 'Deprecated timestamp', required: false })
  @Column({ type: 'timestamptz', nullable: true })
  deprecatedAt: Date;

  // Relationships
  @OneToMany(
    () => RolePermission,
    (rolePermission) => rolePermission.permission,
  )
  rolePermissions: RolePermission[];

  @OneToMany(
    () => UserPermission,
    (userPermission) => userPermission.permission,
  )
  userPermissions: UserPermission[];
}

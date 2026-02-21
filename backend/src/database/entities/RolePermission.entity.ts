import { Entity, Column, Index, JoinColumn, Unique, ManyToOne } from 'typeorm';
import { Exclude, Expose } from 'class-transformer';
import { BaseEntityExtended } from './base.entity';
import { User } from './user.entity';
import { SystemRole } from './SystemRole.entity';
import { Permission } from './Permission.entity';

import { ApiProperty } from '@nestjs/swagger';


@Entity('role_permissions')
@Unique(['roleId', 'permissionId', 'scopeType', 'scopeId'])
export class RolePermission extends BaseEntityExtended {
  @ApiProperty({ description: 'Role ID' })
  @Column({ type: 'uuid' })
  roleId: string;

  @ApiProperty({ description: 'Permission ID' })
  @Column({ type: 'uuid' })
  permissionId: string;

  @ApiProperty({ description: 'Scope type', default: 'global' })
  @Column({ type: 'varchar', length: 50, default: 'global' })
  scopeType: string;

  @ApiProperty({ description: 'Scope ID', required: false })
  @Column({ type: 'uuid', nullable: true })
  scopeId: string | null;


  @ManyToOne(() => SystemRole, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'roleId' })
  role: SystemRole;

  @ManyToOne(() => Permission, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'permissionId' })
  permission: Permission;

  @ApiProperty({ description: 'Grant timestamp' })
  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  grantedAt: Date;

  @ApiProperty({ description: 'Granted by user ID', required: false })
  @Column({ type: 'uuid', nullable: true })
  grantedBy: string| null;

  @ApiProperty({ description: 'Grant reason', required: false })
  @Column({ type: 'text', nullable: true })
  grantReason:  string| null;

  @ApiProperty({ description: 'Expiration timestamp', required: false })
  @Column({ type: 'timestamptz', nullable: true })
  expiresAt: Date;

  @ApiProperty({ description: 'Is active flag', default: true })
  @Column({ type: 'boolean', default: true })
  isActive: boolean;
}
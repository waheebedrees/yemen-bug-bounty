// import { Entity, Column, Index, JoinColumn, Unique, ManyToOne } from 'typeorm';
// import { Exclude, Expose } from 'class-transformer';
// import { BaseEntityExtended } from './base.entity';
// import { User } from './user.entity';
// import { SystemRole } from './SystemRole.entity';
// import { Permission } from './Permission.entity';

// import { ApiProperty } from '@nestjs/swagger';

// @Entity('role_permissions')
// @Unique(['roleId', 'permissionId', 'scopeType', 'scopeId'])
// export class RolePermission extends BaseEntityExtended {
//   @ApiProperty({ description: 'Role ID' })
//   @Column({ type: 'uuid' })
//   roleId: string;

//   @ApiProperty({ description: 'Permission ID' })
//   @Column({ type: 'uuid' })
//   permissionId: string;

//   @ApiProperty({ description: 'Scope type', default: 'global' })
//   @Column({ type: 'varchar', length: 50, default: 'global' })
//   scopeType: string;

//   @ApiProperty({ description: 'Scope ID', required: false })
//   @Column({ type: 'uuid', nullable: true })
//   scopeId: string | null;

//   @ManyToOne(() => SystemRole, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'roleId' })
//   role: SystemRole;

//   @ManyToOne(() => Permission, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'permissionId' })
//   permission: Permission;

//   @ApiProperty({ description: 'Grant timestamp' })
//   @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
//   grantedAt: Date;

//   @ApiProperty({ description: 'Granted by user ID', required: false })
//   @Column({ type: 'uuid', nullable: true })
//   grantedBy: string | null;

//   @ApiProperty({ description: 'Grant reason', required: false })
//   @Column({ type: 'text', nullable: true })
//   grantReason: string | null;

//   @ApiProperty({ description: 'Expiration timestamp', required: false })
//   @Column({ type: 'timestamptz', nullable: true })
//   expiresAt: Date;

//   @ApiProperty({ description: 'Is active flag', default: true })
//   @Column({ type: 'boolean', default: true })
//   isActive: boolean;
// }

// import {
//   Entity,
//   Column,
//   Index,
//   JoinColumn,
//   PrimaryColumn,
//   Unique,
//   ManyToOne,
// } from 'typeorm';
// import { SystemRole } from './SystemRole.entity';
// import { Permission } from './Permission.entity';

// @Entity('role_permissions')
// export class RolePermission {
//   @PrimaryColumn({ name: 'role_id', type: 'uuid' })
//   roleId: string;

//   @PrimaryColumn({ name: 'permission_id', type: 'uuid' })
//   permissionId: string;

//   @Column({ name: 'scope_type', length: 50, default: 'GLOBAL' })
//   scopeType: string;

//   @Column({ name: 'scope_id', type: 'uuid', nullable: true })
//   scopeId: string | null;

//   @Column({ name: 'granted_at', type: 'timestamptz', default: () => 'NOW()' })
//   grantedAt: Date;

//   @Column({ name: 'granted_by_user_id', type: 'uuid', nullable: true })
//   grantedByUserId: string | null;

//   @Column({ name: 'grant_reason', type: 'text', nullable: true })
//   grantReason: string | null;

//   @Column({ name: 'is_inherited', default: false })
//   isInherited: boolean;

//   @Column({ name: 'inherited_from_role_id', type: 'uuid', nullable: true })
//   inheritedFromRoleId: string | null;

//   @Column({ name: 'expires_at', type: 'timestamptz', nullable: true })
//   expiresAt: Date;

//   @Column({ name: 'is_active', default: true })
//   isActive: boolean;

//   // Relations
//   @ManyToOne(() => SystemRole, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'role_id' })
//   role: SystemRole;

//   @ManyToOne(() => Permission, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'permission_id' })
//   permission: Permission;
// }

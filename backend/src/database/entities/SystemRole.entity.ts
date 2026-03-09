// import {
//   Entity,
//   Column,
//   PrimaryGeneratedColumn,
//   CreateDateColumn,
//   UpdateDateColumn,
//   OneToMany,
//   BeforeInsert,
//   BeforeUpdate,
//   Index,
//   JoinColumn,
//   ManyToOne,
//   Check,
// } from 'typeorm';
// import { Exclude, Expose } from 'class-transformer';
// import { BaseEntityExtended } from './base.entity';

// import { UserRole } from './UserRole.entity';
// import { RolePermission } from './RolePermission.entity';

// import { ApiProperty } from '@nestjs/swagger';

// @Entity('system_roles')
// @Check(`"precedence" >= 0`)
// export class SystemRole extends BaseEntityExtended {
//   @ApiProperty({ description: 'Role code' })
//   @Column({ type: 'varchar', length: 50, unique: true })
//   code: string;

//   @ApiProperty({ description: 'Role name' })
//   @Column({ type: 'varchar', length: 100 })
//   name: string;

//   @ApiProperty({ description: 'Role name in Arabic', required: false })
//   @Column({ type: 'varchar', length: 100, nullable: true })
//   nameAr: string;

//   @ApiProperty({ description: 'Role description', required: false })
//   @Column({ type: 'text', nullable: true })
//   description: string;

//   @ApiProperty({ description: 'Role description in Arabic', required: false })
//   @Column({ type: 'text', nullable: true })
//   descriptionAr: string;

//   @ApiProperty({ description: 'Is system role flag', default: true })
//   @Column({ type: 'boolean', default: true })
//   isSystemRole: boolean;

//   @ApiProperty({ description: 'Is default role flag', default: false })
//   @Column({ type: 'boolean', default: false })
//   isDefault: boolean;

//   @ApiProperty({ description: 'Role precedence', default: 100 })
//   @Column({ type: 'int', default: 100 })
//   precedence: number;

//   // Yemen Context
//   @ApiProperty({
//     description: 'Requires Yemen verification flag',
//     default: false,
//   })
//   @Column({ type: 'boolean', default: false })
//   requiresYemenVerification: boolean;

//   @ApiProperty({ description: 'Minimum clearance level', default: 1 })
//   @Column({ type: 'int', default: 1 })
//   minimumClearanceLevel: number;

//   @ApiProperty({ description: 'Deprecated timestamp', required: false })
//   @Column({ type: 'timestamptz', nullable: true })
//   deprecatedAt: Date;

//   //  Relations
//   @OneToMany(() => UserRole, (userRole) => userRole.role)
//   userRoles: UserRole[];

//   @OneToMany(() => RolePermission, (rolePermission) => rolePermission.role)
//   rolePermissions: RolePermission[];
// }

// import {
//   Entity,
//   Column,
//   OneToMany,
//   Check,
//   CreateDateColumn,
//   UpdateDateColumn,
//   ManyToOne,
//   JoinColumn,
// } from 'typeorm';
// import { RolePermission } from './RolePermission.entity';
// import { UserRole } from './UserRole.entity';
// import { ApiProperty } from '@nestjs/swagger';
// import { BaseEntityExtended } from './base.entity';

// @Entity('system_roles')
// @Check(`"precedence_level" >= 0`)
// export class SystemRole extends BaseEntityExtended {
//   @Column({ name: 'role_code', length: 50, unique: true })
//   roleCode: string;

//   @Column({ name: 'role_name', length: 100 })
//   roleName: string;

//   @Column({ name: 'role_name_arabic', length: 100, nullable: true })
//   roleNameArabic: string;

//   @Column({ type: 'text', nullable: true })
//   description: string;

//   @Column({ name: 'description_arabic', type: 'text', nullable: true })
//   descriptionArabic: string;

//   @Column({ name: 'is_system_role', default: false })
//   isSystemRole: boolean;

//   @Column({ name: 'is_default_role', default: false })
//   isDefaultRole: boolean;

//   @Column({ name: 'precedence_level', type: 'int', default: 100 })
//   precedenceLevel: number;

//   @Column({ name: 'requires_yemeni_verification', default: false })
//   requiresYemeniVerification: boolean;

//   @ApiProperty({ description: 'Minimum clearance level', default: 1 })
//   @Column({ type: 'int', default: 1 })
//   minimumClearanceLevel: number;

//   @Column({ name: 'verification_level_required', length: 20, default: 'NONE' })
//   verificationLevelRequired: string;

//   @Column({ name: 'is_active', default: true })
//   isActive: boolean;

//   @Column({ name: 'deprecated_at', type: 'timestamptz', nullable: true })
//   deprecatedAt: Date;

//   @Column({ type: 'uuid', nullable: true })
//   parentRoleId: string | null;

//   @ManyToOne(() => SystemRole, { nullable: true })
//   @JoinColumn({ name: 'parentRoleId' })
//   parentRole: SystemRole;

//   @Column({ type: 'uuid', nullable: true })
//   inheritsFromRoleId: string | null;

//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'medium',
//     enum: ['GLOBAL', 'INSTITUTION', 'PROGRAM'],
//   })
//   allowedScopeTypes: string[];

//   // Relationships
//   @OneToMany(() => RolePermission, (rp) => rp.role)
//   rolePermissions: RolePermission[];

//   @OneToMany(() => UserRole, (ur) => ur.role)
//   userRoles: UserRole[];
// }

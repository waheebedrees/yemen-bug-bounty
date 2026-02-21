import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  BeforeInsert,
  BeforeUpdate,
  Index,
  JoinColumn,
  ManyToOne,
  Check,
} from 'typeorm';
import { Exclude, Expose } from 'class-transformer';
import { BaseEntityExtended } from './base.entity';

import { UserRole } from './UserRole.entity';
import { RolePermission } from './RolePermission.entity';

import { ApiProperty } from '@nestjs/swagger';



@Entity('system_roles')
@Check(`"precedence" >= 0`)
export class SystemRole extends BaseEntityExtended {
  @ApiProperty({ description: 'Role code' })
  @Column({ type: 'varchar', length: 50, unique: true })
  code: string;

  @ApiProperty({ description: 'Role name' })
  @Column({ type: 'varchar', length: 100 })
  name: string;

  @ApiProperty({ description: 'Role name in Arabic', required: false })
  @Column({ type: 'varchar', length: 100, nullable: true })
  nameAr: string;

  @ApiProperty({ description: 'Role description', required: false })
  @Column({ type: 'text', nullable: true })
  description: string;

  @ApiProperty({ description: 'Role description in Arabic', required: false })
  @Column({ type: 'text', nullable: true })
  descriptionAr: string;

  @ApiProperty({ description: 'Is system role flag', default: true })
  @Column({ type: 'boolean', default: true })
  isSystemRole: boolean;

  @ApiProperty({ description: 'Is default role flag', default: false })
  @Column({ type: 'boolean', default: false })
  isDefault: boolean;

  @ApiProperty({ description: 'Role precedence', default: 100 })
  @Column({ type: 'int', default: 100 })
  precedence: number;

  // Yemen Context
  @ApiProperty({
    description: 'Requires Yemen verification flag',
    default: false,
  })
  @Column({ type: 'boolean', default: false })
  requiresYemenVerification: boolean;

  @ApiProperty({ description: 'Minimum clearance level', default: 1 })
  @Column({ type: 'int', default: 1 })
  minimumClearanceLevel: number;

  @ApiProperty({ description: 'Deprecated timestamp', required: false })
  @Column({ type: 'timestamptz', nullable: true })
  deprecatedAt: Date;

  //  Relations
  @OneToMany(() => UserRole, (userRole) => userRole.role)
  userRoles: UserRole[];

  @OneToMany(() => RolePermission, (rolePermission) => rolePermission.role)
  rolePermissions: RolePermission[];
}

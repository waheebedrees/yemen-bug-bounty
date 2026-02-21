// src/entities/user-role.entity.ts
import { Entity, Column, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { BaseEntityExtended } from './base.entity';
import { User } from './user.entity';
import { SystemRole } from './SystemRole.entity';



@Entity('user_roles')
@Unique(['userId', 'roleId', 'scopeType', 'scopeId'])
export class UserRole extends BaseEntityExtended {
  @ApiProperty({ description: 'User ID' })
  @Column({ type: 'uuid' })
  userId: string;

  @ApiProperty({ description: 'Role ID' })
  @Column({ type: 'uuid' })
  roleId: string;

  @ApiProperty({ description: 'Scope type', default: 'global' })
  @Column({ type: 'varchar', length: 50, default: 'global' })
  scopeType: string;

  @ApiProperty({ description: 'Scope ID', required: false })
  @Column({ type: 'uuid', nullable: true })
  scopeId: string| null;

  @ManyToOne(() => User, { onDelete: 'CASCADE',  cascade:['insert']})
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => SystemRole, { onDelete: 'CASCADE' , cascade:['insert']})
  @JoinColumn({ name: 'roleId' })
  role: SystemRole;

  @ApiProperty({ description: 'Assignment timestamp' })
  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  assignedAt: Date;

  @ApiProperty({ description: 'Assigned by user ID', required: false })
  @Column({ type: 'uuid', nullable: true })
  assignedBy: string| null;

  @ApiProperty({ description: 'Assignment reason', required: false })
  @Column({ type: 'text', nullable: true })
  assignmentReason: string| null;

  @ApiProperty({ description: 'Expiration timestamp', required: false })
  @Column({ type: 'timestamptz', nullable: true })
  expiresAt: Date;

  @ApiProperty({ description: 'Is active flag', default: true })
  @Column({ type: 'boolean', default: true })
  isActive: boolean;
}
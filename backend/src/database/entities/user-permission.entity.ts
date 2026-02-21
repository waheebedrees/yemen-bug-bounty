import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Check,
} from 'typeorm';
import { User } from './user.entity';

import { Permission } from './Permission.entity';
import { BaseEntityExtended } from './base.entity';



@Entity('user_permissions')
export class UserPermission  extends BaseEntityExtended{
  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'uuid' })
  permissionId: string;

  @CreateDateColumn({ type: 'timestamptz' })
  grantedAt: Date;

  @Column({ type: 'uuid', nullable: true })
  grantedBy: string;

  @Column({ type: 'text', nullable: true })
  grantReason: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  scopeType: string;

  @Column({ type: 'uuid', nullable: true })
  scopeId: string| null;

  @Column({ type: 'timestamptz', nullable: true })
  expiresAt: Date;

  @Column({ type: 'boolean', default: false })
  isDeny: boolean;


 @ManyToOne(() => User, (user) => user.userPermissions, { onDelete: 'CASCADE' })
  user: User;

  @ManyToOne(() => Permission, (permission) => permission.userPermissions, { onDelete: 'CASCADE' })
  permission: Permission;
}

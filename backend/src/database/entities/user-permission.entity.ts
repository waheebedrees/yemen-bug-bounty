// // import {
// //   Entity,
// //   Column,
// //   PrimaryGeneratedColumn,
// //   CreateDateColumn,
// //   ManyToOne,
// //   JoinColumn,
// //   Check,
// // } from 'typeorm';
// // import { User } from './user.entity';

// // import { Permission } from './Permission.entity';
// // import { BaseEntityExtended } from './base.entity';

// // @Entity('user_permissions')
// // export class UserPermission extends BaseEntityExtended {
// //   @Column({ type: 'uuid' })
// //   userId: string;

// //   @Column({ type: 'uuid' })
// //   permissionId: string;

// //   @CreateDateColumn({ type: 'timestamptz' })
// //   grantedAt: Date;

// //   @Column({ type: 'uuid', nullable: true })
// //   grantedBy: string;

// //   @Column({ type: 'text', nullable: true })
// //   grantReason: string;

// //   @Column({ type: 'varchar', length: 50, nullable: true })
// //   scopeType: string;

// //   @Column({ type: 'uuid', nullable: true })
// //   scopeId: string | null;

// //   @Column({ type: 'timestamptz', nullable: true })
// //   expiresAt: Date;

// //   @Column({ type: 'boolean', default: false })
// //   isDeny: boolean;

// //   @ManyToOne(() => User, (user) => user.userPermissions, {
// //     onDelete: 'CASCADE',
// //   })
// //   user: User;
// //   @ManyToOne(() => Permission, (permission) => permission.userPermissions, {
// //     onDelete: 'CASCADE',
// //   })
// //   permission: Permission;
// // }

// import {
//   Entity,
//   Column,
//   ManyToOne,
//   JoinColumn,
//   CreateDateColumn,
//   UpdateDateColumn,
//   PrimaryGeneratedColumn,
// } from 'typeorm';
// import { Permission } from './Permission.entity';
// import { User } from './user.entity';
// import { BaseEntityExtended } from './base.entity';

// @Entity('user_permissions')
// export class UserPermission extends BaseEntityExtended {
//   @Column({ name: 'user_id', type: 'uuid' })
//   userId: string;

//   @Column({ name: 'permission_id', type: 'uuid' })
//   permissionId: string;

//   @Column({ name: 'granted_at', type: 'timestamptz', default: () => 'NOW()' })
//   grantedAt: Date;

//   @Column({ name: 'granted_by_user_id', type: 'uuid', nullable: true })
//   grantedByUserId: string;

//   @Column({ name: 'grant_reason', type: 'text', nullable: true })
//   grantReason: string;

//   @Column({ name: 'scope_type', length: 50, default: 'GLOBAL' })
//   scopeType: string;

//   @Column({ name: 'scope_id', type: 'uuid', nullable: true })
//   scopeId: string | null;

//   @Column({ name: 'is_allow', default: true })
//   isAllow: boolean;

//   @Column({ name: 'is_deny', default: false })
//   isDeny: boolean;

//   @Column({ name: 'precedence', default: 100 })
//   precedence: number;

//   @Column({ name: 'expires_at', type: 'timestamptz', nullable: true })
//   expiresAt: Date | null;

//   @Column({ name: 'is_active', default: true })
//   isActive: boolean;

//   @Column({ name: 'requires_approval', default: false })
//   requiresApproval: boolean;

//   @Column({ name: 'approved_by_user_id', type: 'uuid', nullable: true })
//   approvedByUserId: string;

//   @Column({ name: 'approved_at', type: 'timestamptz', nullable: true })
//   approvedAt: Date;

//   @ManyToOne(() => User, (user) => user.userPermissions, {
//     onDelete: 'CASCADE',
//   })
//   user: User;
//   @ManyToOne(() => Permission, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'permission_id' })
//   permission: Permission;
// }

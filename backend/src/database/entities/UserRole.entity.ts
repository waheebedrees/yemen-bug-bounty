// // src/entities/user-role.entity.ts
// import { Entity, Column, ManyToOne, JoinColumn, Unique } from 'typeorm';
// import { ApiProperty } from '@nestjs/swagger';
// import { BaseEntityExtended } from './base.entity';
// import { User } from './user.entity';
// import { SystemRole } from './SystemRole.entity';

// // @Entity('user_roles')
// // @Unique(['userId', 'roleId', 'scopeType', 'scopeId'])
// // export class UserRole extends BaseEntityExtended {
// //   @ApiProperty({ description: 'User ID' })
// //   @Column({ type: 'uuid' })
// //   userId: string;

// //   @ApiProperty({ description: 'Role ID' })
// //   @Column({ type: 'uuid' })
// //   roleId: string;

// //   @ApiProperty({ description: 'Scope type', default: 'global' })
// //   @Column({ type: 'varchar', length: 50, default: 'global' })
// //   scopeType: string;

// //   @ApiProperty({ description: 'Scope ID', required: false })
// //   @Column({ type: 'uuid', nullable: true })
// //   scopeId: string | null;

// //   @ManyToOne(() => User, { onDelete: 'CASCADE', cascade: ['insert'] })
// //   @JoinColumn({ name: 'userId' })
// //   user: User;

// //   @ManyToOne(() => SystemRole, { onDelete: 'CASCADE', cascade: ['insert'] })
// //   @JoinColumn({ name: 'roleId' })
// //   role: SystemRole;

// //   @ApiProperty({ description: 'Assignment timestamp' })
// //   @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
// //   assignedAt: Date;

// //   @ApiProperty({ description: 'Assigned by user ID', required: false })
// //   @Column({ type: 'uuid', nullable: true })
// //   assignedBy: string | null;

// //   @ApiProperty({ description: 'Assignment reason', required: false })
// //   @Column({ type: 'text', nullable: true })
// //   assignmentReason: string | null;

// //   @ApiProperty({ description: 'Expiration timestamp', required: false })
// //   @Column({ type: 'timestamptz', nullable: true })
// //   expiresAt: Date;

// //   @ApiProperty({ description: 'Is active flag', default: true })
// //   @Column({ type: 'boolean', default: true })
// //   isActive: boolean;
// // }

// @Entity('user_roles')
// @Unique(['userId', 'roleId', 'scopeType', 'scopeId'])
// export class UserRole extends BaseEntityExtended {
//   @Column({ name: 'user_id', type: 'uuid' })
//   userId: string;

//   @Column({ name: 'role_id', type: 'uuid' })
//   roleId: string;

//   @Column({ name: 'assigned_at', type: 'timestamptz', default: () => 'NOW()' })
//   assignedAt: Date;

//   @Column({ name: 'assigned_by_user_id', type: 'uuid', nullable: true })
//   assignedByUserId: string | null;

//   @Column({ name: 'assignment_reason', type: 'text', nullable: true })
//   assignmentReason: string | null;

//   @Column({ name: 'scope_type', length: 50, default: 'GLOBAL' })
//   scopeType: string;

//   @Column({ name: 'scope_id', type: 'uuid', nullable: true })
//   scopeId: string | null;

//   @Column({ name: 'expires_at', type: 'timestamptz', nullable: true })
//   expiresAt: Date | null;

//   @Column({ name: 'is_active', default: true })
//   isActive: boolean;

//   @Column({ name: 'requires_approval', default: false })
//   requiresApproval: boolean;

//   @Column({ name: 'approved_by_user_id', type: 'uuid', nullable: true })
//   approvedByUserId: string | null;

//   @Column({ name: 'approved_at', type: 'timestamptz', nullable: true })
//   approvedAt: Date | null;

//   @Column({ name: 'approval_notes', type: 'text', nullable: true })
//   approvalNotes: string | null;

//   @Column({ name: 'yemeni_approval_required', default: false })
//   yemeniApprovalRequired: boolean;

//   @Column({ name: 'yemeni_approved_by_user_id', type: 'uuid', nullable: true })
//   yemeniApprovedByUserId: string | null;

//   @Column({ name: 'yemeni_approved_at', type: 'timestamptz', nullable: true })
//   yemeniApprovedAt: Date | null;

//   @ManyToOne(() => User, { onDelete: 'CASCADE', cascade: ['insert'] })
//   @JoinColumn({ name: 'userId' })
//   user: User;

//   @ManyToOne(() => SystemRole, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'role_id' })
//   role: SystemRole;
// }

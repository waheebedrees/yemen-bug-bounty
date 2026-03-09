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
// } from 'typeorm';
// import { Exclude, Expose } from 'class-transformer';
// import * as bcrypt from 'bcrypt';
// import { UserSession } from './UserSession.entity';
// import { ApiProperty } from '@nestjs/swagger';
// import {
//   AccountStatus,
//   YemenPaymentMethod,
//   YemenInstitutionType,
//   YemenClassificationLevel,
//   YemenGovernorate,
// } from 'src/common/enums/enums';
// import { BaseEntityExtended } from './base.entity';
// import { UserRole } from './UserRole.entity';
// import { Institution } from './Institution.entity';
// import { User } from './user.entity';

// @Entity('institution_members')
// @Index('idx_institution_members_user', ['userId'])
// @Index('idx_institution_members_institution', ['institutionId'])
// @Index('idx_institution_members_status', ['membershipStatus'])
// @Index('idx_institution_members_type', ['membershipType'])
// export class InstitutionMemberEntity extends BaseEntityExtended {
//   @Column()
//   institutionId: string;

//   @Column()
//   userId: string;

//   @Column({
//     type: 'varchar',
//     length: 30,
//     default: 'member',
//     enum: ['owner', 'admin', 'security_team', 'reviewer', 'member', 'viewer'],
//   })
//   membershipType: string;

//   @Column({ type: 'varchar', length: 100, nullable: true })
//   title: string;

//   @Column({ type: 'varchar', length: 100, nullable: true })
//   department: string;

//   // Yemen Security Clearance
//   @Column({ type: 'int', default: 1 })
//   securityClearanceLevel: number;

//   @Column({ type: 'uuid', nullable: true })
//   clearanceGrantedBy: string;

//   @Column({ type: 'timestamptz', nullable: true })
//   clearanceGrantedAt: Date;

//   @Column({ type: 'timestamptz', nullable: true })
//   clearanceExpiresAt: Date;

//   // Permissions
//   @Column({ type: 'boolean', default: false })
//   canManagePrograms: boolean;

//   @Column({ type: 'boolean', default: false })
//   canManageMembers: boolean;

//   @Column({ type: 'boolean', default: true })
//   canViewReports: boolean;

//   @Column({ type: 'boolean', default: false })
//   canTriageReports: boolean;

//   @Column({ type: 'boolean', default: false })
//   canPayBounties: boolean;

//   @Column({ type: 'boolean', default: false })
//   canManageSettings: boolean;

//   // Invitation System
//   @Column({ type: 'varchar', length: 255, nullable: true })
//   invitationTokenHash: string;

//   @Column({ type: 'timestamptz', nullable: true })
//   invitationSentAt: Date;

//   @Column({ type: 'timestamptz', nullable: true })
//   invitationAcceptedAt: Date;

//   @Column({ type: 'uuid', nullable: true })
//   invitedBy: string;

//   // Status
//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'pending',
//     enum: ['pending', 'active', 'suspended', 'removed', 'invited'],
//   })
//   membershipStatus: string;

//   // Dates
//   @Column({ type: 'timestamptz', default: () => 'NOW()' })
//   joinedAt: Date;

//   @Column({ type: 'timestamptz', nullable: true })
//   removedAt: Date;

//   // Relationships
//   @ManyToOne(() => Institution, (institution) => institution.members, {
//     onDelete: 'CASCADE',
//   })
//   @JoinColumn({ name: 'institutionId' })
//   institution: Institution;

//   @ManyToOne(() => User, (user) => user.institutionMemberships, {
//     onDelete: 'CASCADE',
//   })
//   @JoinColumn({ name: 'userId' })
//   user: User;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'invitedBy' })
//   inviter: User;
// }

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
// import { User } from './user/user.entity';
// import { Institution } from './institution/institution.entity';

// @Entity({ schema: 'bug_bounty', name: 'compliance_records' })
// export class ComplianceRecord {
//   @PrimaryGeneratedColumn('uuid')
//   id: string;

//   @Column({ length: 50 })
//   recordType: string;

//   @Column({ length: 100, unique: true })
//   referenceId: string;

//   @Column({ nullable: true })
//   userId: string;

//   @Column({ nullable: true })
//   institutionId: string;

//   @Column({ length: 100, nullable: true })
//   yemeniRegulationReference: string;

//   @Column({ length: 100, nullable: true })
//   yemeniAuthority: string;

//   @Column({ type: 'date', nullable: true })
//   yemeniDeadline: Date;

//   @Column('jsonb', { nullable: true })
//   requestData: any;

//   @Column('jsonb', { nullable: true })
//   responseData: any;

//   @Column('jsonb', { nullable: true })
//   metadata: any;

//   @Column({ length: 20, default: 'PENDING' })
//   status: string;

//   @CreateDateColumn({ type: 'timestamptz' })
//   requestedAt: Date;

//   @Column({ type: 'timestamptz', nullable: true })
//   processedAt: Date;

//   @Column({ type: 'timestamptz', nullable: true })
//   completedAt: Date;

//   @Column({ type: 'timestamptz', nullable: true })
//   dueDate: Date;

//   @Column({ nullable: true })
//   assignedToUserId: string;

//   @Column({ nullable: true })
//   completedByUserId: string;

//   @Column({ nullable: true })
//   yemeniComplianceOfficerId: string;

//   @CreateDateColumn({ type: 'timestamptz' })
//   createdAt: Date;

//   @UpdateDateColumn({ type: 'timestamptz' })
//   updatedAt: Date;

//   @Column({ nullable: true })
//   createdByUserId: string;

//   @ManyToOne(() => User)
//   @JoinColumn({ name: 'user_id' })
//   user: User;

//   @ManyToOne(() => Institution)
//   @JoinColumn({ name: 'institution_id' })
//   institution: Institution;
// }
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
// import { ProgramAccess } from './ProgramAccess.entity';
// import { VulnerabilityReport } from './VulnerabilityReport.entity';

// @Entity('bounty_programs')
// @Index('idx_bounty_programs_institution', ['institutionId'])
// @Index('idx_bounty_programs_status', ['programStatus'])
// @Index('idx_bounty_programs_slug', ['slug'])
// @Index('idx_bounty_programs_visibility', ['visibility'])
// @Index('idx_bounty_programs_dates', ['startDate', 'endDate'])
// export class BountyProgram extends BaseEntityExtended {
//   @Column()
//   institutionId: string;

//   // Program Information
//   @Column({ type: 'varchar', length: 200 })
//   name: string;

//   @Column({ type: 'varchar', length: 200, nullable: true })
//   nameAr: string;

//   @Column({ type: 'varchar', length: 200, unique: true })
//   slug: string;

//   @Column({ type: 'text', nullable: true })
//   description: string;

//   @Column({ type: 'text', nullable: true })
//   descriptionAr: string;

//   @Column({ type: 'text', nullable: true })
//   shortDescription: string;

//   // Scope Definition
//   @Column({ type: 'text', nullable: true })
//   scopeDocument: string;

//   @Column({ type: 'text', nullable: true })
//   scopeDocumentAr: string;

//   @Column({ type: 'jsonb', nullable: true })
//   inScopeAssets: Record<string, any>;

//   @Column({ type: 'jsonb', nullable: true })
//   outOfScopeAssets: Record<string, any>;

//   @Column({ type: 'int', default: 1 })
//   scopeVersion: number;

//   // Rules and Policies
//   @Column({ type: 'text', nullable: true })
//   rulesOfEngagement: string;

//   @Column({ type: 'text', nullable: true })
//   rulesOfEngagementAr: string;

//   @Column({ type: 'text', nullable: true })
//   testingGuidelines: string;

//   @Column({ type: 'text', nullable: true })
//   testingGuidelinesAr: string;

//   @Column({ type: 'text', nullable: true })
//   prohibitedActions: string;

//   @Column({ type: 'text', nullable: true })
//   legalTerms: string;

//   @Column({ type: 'boolean', default: true })
//   safeHarborPolicy: boolean;

//   // Bounty Structure
//   @Column({ type: 'jsonb', nullable: true })
//   bountyTable: Record<string, any>;

//   @Column({ type: 'jsonb', nullable: true })
//   bonusCriteria: Record<string, any>;

//   @Column({ type: 'int', default: 30 })
//   averagePayoutTime: number;

//   // Status and Visibility
//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'draft',
//     enum: ['draft', 'active', 'paused', 'closed', 'archived'],
//   })
//   programStatus: string;

//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'private',
//     enum: ['public', 'private', 'invite_only', 'vip_only'],
//   })
//   visibility: string;

//   // Dates
//   @Column({ type: 'timestamptz', nullable: true })
//   startDate: Date;

//   @Column({ type: 'timestamptz', nullable: true })
//   endDate: Date;

//   // Yemen Security Settings
//   @Column({ type: 'boolean', default: false })
//   allowAnonymousReports: boolean;

//   @Column({ type: 'boolean', default: true })
//   requirePgpEncryption: boolean;

//   @Column({ type: 'boolean', default: true })
//   requireYemenVerification: boolean;

//   @Column({ type: 'boolean', default: true })
//   require2faForResearchers: boolean;

//   // Statistics (Cached)
//   @Column({ type: 'int', default: 0 })
//   totalReports: number;

//   @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
//   totalBountiesPaid: number;

//   @Column({ type: 'varchar', length: 20, nullable: true })
//   averageSeverity: string;

//   @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
//   acceptanceRate: number;

//   // Compliance
//   @Column({ type: 'boolean', default: false })
//   ncaApproved: boolean;

//   @Column({ type: 'boolean', default: false })
//   cbApproved: boolean;

//   // Metadata
//   @Column({ type: 'uuid', nullable: true })
//   createdBy: string;

//   @Column({ type: 'uuid', nullable: true })
//   lastModifiedBy: string;

//   // Relationships
//   @ManyToOne(() => Institution, (institution) => institution.bountyPrograms, {
//     onDelete: 'CASCADE',
//   })
//   @JoinColumn({ name: 'institutionId' })
//   institution: Institution;

//   @OneToMany(() => VulnerabilityReport, (report) => report.institution)
//   vulnerabilityReports: VulnerabilityReport[];

//   @OneToMany(() => ProgramAccess, (access) => access.program)
//   accessControls: ProgramAccess[];
// }

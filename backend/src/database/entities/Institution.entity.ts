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
// import {
//   YemenPaymentMethod,
//   YemenInstitutionType,
//   YemenClassificationLevel,
//   YemenGovernorate,
// } from 'src/common/enums/enums';
// import { BaseEntityExtended } from './base.entity';

// import {  InstitutionMemberEntity } from './InstitutionMember.entity';
// import { BountyProgram } from './bountyProgram.entity';
// import { User } from './user.entity';
// import { VulnerabilityReport } from './VulnerabilityReport.entity';

// import { ApiProperty } from '@nestjs/swagger';

// import { EncryptedColumn } from '../../common/decorators/encrypted-column.decorator';
// @Entity('institutions')
// @Index('idx_institutions_name', ['name'])
// @Index('idx_institutions_type_governorate', ['institutionType', 'governorate'])
// @Index('idx_institutions_status', ['status'])
// @Index('idx_institutions_nca', ['ncaRegistered', 'ncaCertificateNumber'])
// @Index('idx_institutions_created', ['createdAt'])
// export class Institution extends BaseEntityExtended {
//   @ApiProperty({ description: 'Institution name' })
//   @Index()
//   @Column({ type: 'varchar', length: 200 })
//   name: string;

//   @ApiProperty({ description: 'Institution name in Arabic', required: false })
//   @Column({ type: 'varchar', length: 200, nullable: true })
//   nameAr: string;

//   @ApiProperty({ description: 'Legal name', required: false })
//   @Column({ type: 'varchar', length: 200, nullable: true })
//   legalName: string;

//   @ApiProperty({ description: 'Description', required: false })
//   @Column({ type: 'text', nullable: true })
//   description: string;

//   @ApiProperty({ description: 'Description in Arabic', required: false })
//   @Column({ type: 'text', nullable: true })
//   descriptionAr: string;

//   // Contact Information (Encrypted)
//   @EncryptedColumn()
//   contactEmail?: string;

//   @ApiProperty({ description: 'Security email', required: false })
//   @Column({ type: 'varchar', length: 255, nullable: true })
//   securityEmail: string;

//   @ApiProperty({ description: 'Website URL', required: false })
//   @Column({ type: 'varchar', length: 500, nullable: true })
//   websiteUrl: string;

//   // Yemen Classification
//   @ApiProperty({ description: 'Institution type', enum: YemenInstitutionType })
//   @Index()
//   @Column({ type: 'enum', enum: YemenInstitutionType })
//   institutionType: YemenInstitutionType;

//   @ApiProperty({ description: 'Yemen governorate', enum: YemenGovernorate })
//   @Index()
//   @Column({ type: 'enum', enum: YemenGovernorate })
//   governorate: YemenGovernorate;

//   @ApiProperty({
//     description: 'Classification level',
//     enum: YemenClassificationLevel,
//     default: YemenClassificationLevel.CONFIDENTIAL,
//   })
//   @Column({
//     type: 'enum',
//     enum: YemenClassificationLevel,
//     default: YemenClassificationLevel.CONFIDENTIAL,
//   })
//   classification: YemenClassificationLevel;

//   // Yemen Compliance
//   @ApiProperty({ description: 'NCA registered flag', default: false })
//   @Column({ type: 'boolean', default: false })
//   ncaRegistered: boolean;

//   @ApiProperty({ description: 'NCA certificate number', required: false })
//   @Column({ type: 'varchar', length: 100, nullable: true })
//   ncaCertificateNumber: string;

//   @ApiProperty({ description: 'Central Bank licensed flag', default: false })
//   @Column({ type: 'boolean', default: false })
//   cbLicensed: boolean;

//   @ApiProperty({ description: 'Central Bank license number', required: false })
//   @Column({ type: 'varchar', length: 100, nullable: true })
//   cbLicenseNumber: string;

//   @ApiProperty({ description: 'Has bounty program flag', default: false })
//   @Column({ type: 'boolean', default: false })
//   hasBountyProgram: boolean;

//   @ApiProperty({ description: 'Minimum bounty amount', default: 50.0 })
//   @Column({ type: 'decimal', precision: 10, scale: 2, default: 50.0 })
//   minBountyAmount: number;

//   @ApiProperty({ description: 'Maximum bounty amount', default: 10000.0 })
//   @Column({ type: 'decimal', precision: 10, scale: 2, default: 10000.0 })
//   maxBountyAmount: number;

//   @ApiProperty({ description: 'Bounty currency', default: 'USD' })
//   @Column({ type: 'varchar', length: 3, default: 'USD' })
//   bountyCurrency: string;

//   // Payment Settings

//   @Column({
//     type: 'enum',
//     enum: YemenPaymentMethod,
//     array: true,
//     default: [YemenPaymentMethod.BANK_TRANSFER_YER],
//   })
//   paymentMethods: YemenPaymentMethod[];

//   @ApiProperty({ description: 'Payment terms', required: false })
//   @Column({ type: 'text', nullable: true })
//   paymentTerms: string;

//   @ApiProperty({ description: 'Average payment days', default: 30 })
//   @Column({ type: 'int', default: 30 })
//   averagePaymentDays: number;

//   // Security Rating
//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'basic',
//     enum: ['basic', 'intermediate', 'advanced', 'expert'],
//   })
//   securityMaturityLevel: string;

//   // Status
//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'pending_approval',
//     enum: ['pending_approval', 'active', 'suspended', 'banned', 'inactive'],
//   })
//   status: string;

//   // Verification
//   @Column({ type: 'uuid', nullable: true })
//   verifiedBy: string;

//   @Column({ type: 'timestamptz', nullable: true })
//   verifiedAt: Date;

//   @Column({ type: 'uuid', nullable: true })
//   createdBy: string;

//   // Relationships
//   @OneToMany(() => InstitutionMemberEntity, (member) => member.institution)
//   members: InstitutionMemberEntity[];

//   @OneToMany(() => BountyProgram, (program) => program.institution)
//   bountyPrograms: BountyProgram[];

//   @OneToMany(() => VulnerabilityReport, (report) => report.institution)
//   vulnerabilityReports: VulnerabilityReport[];

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'createdBy' })
//   creator: User;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'verifiedBy' })
//   verifier: User;

//   @BeforeInsert()
//   @BeforeUpdate()
//   validateWebsite() {
//     if (this.websiteUrl && !this.websiteUrl.match(/^https?:\/\/.*/)) {
//       throw new Error('Invalid website URL format');
//     }
//   }
// }

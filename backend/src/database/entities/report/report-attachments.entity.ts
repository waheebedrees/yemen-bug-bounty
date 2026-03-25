import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  JoinColumn,
  Index,
  Unique,
  Check,
  ValueTransformer,
  ColumnOptions,
  PrimaryColumn,
} from 'typeorm';
import { BaseEntityExtended } from '../base.entity';
import { CollaborationRole, CollaborationStatus } from '../../../common/enums';
import { User } from '../user/user.entity';

import { VulnerabilityReport } from './vulnerability-report.entity';

@Entity('report_attachments')
@Index('idx_report_attachments_report', ['reportId'])
@Index('idx_report_attachments_hash', ['hashSha256'])
@Index('idx_report_attachments_malware', ['malwareScanResult'])
export class ReportAttachment extends BaseEntityExtended {
  @Column()
  reportId: string;

  // File Information
  @Column({ type: 'varchar', length: 500 })
  fileName: string;

  @Column({ type: 'varchar', length: 500 })
  originalName: string;

  @Column({ type: 'bigint' })
  fileSize: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  mimeType: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  fileExtension: string;

  // Storage
  @Column({ type: 'varchar', length: 50, default: 's3' })
  storageProvider: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  storageBucket: string;

  @Column({ type: 'varchar', length: 500 })
  storageKey: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  storageRegion: string;

  @Column({ type: 'text', nullable: true })
  storageUrl: string;

  @Column({ type: 'timestamptz', nullable: true })
  storageUrlExpiresAt: Date;

  // Security Scanning
  @Column({ type: 'varchar', length: 64 })
  hashSha256: string;

  @Column({ type: 'varchar', length: 32, nullable: true })
  hashMd5: string;

  @Column({ type: 'boolean', default: false })
  isMalwareScanned: boolean;

  @Column({ type: 'varchar', length: 50, nullable: true })
  malwareScanResult: string;

  @Column({ type: 'timestamptz', nullable: true })
  malwareScanDate: Date;

  @Column({ type: 'jsonb', nullable: true })
  virusTotalReport: Record<string, any>;

  // Content Analysis
  @Column({ type: 'boolean', default: false })
  containsPii: boolean;

  @Column('varchar', { array: true, nullable: true })
  piiTypes: string[];

  @Column({ type: 'boolean', default: false })
  containsSecrets: boolean;

  @Column('varchar', { array: true, nullable: true })
  secretTypes: string[];

  // Access Control
  // @Column({
  //   type: 'enum',
  //   enum: YemenClassificationLevel,
  //   default: YemenClassificationLevel.CONFIDENTIAL,
  // })
  // accessLevel: YemenClassificationLevel;

  @Column({ type: 'varchar', length: 100, nullable: true })
  encryptionKeyId: string;

  // Metadata
  @Column({ type: 'uuid', nullable: true })
  uploadedBy: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'boolean', default: false })
  isDeleted: boolean;

  //   // Relationships
  @ManyToOne(() => VulnerabilityReport, (report) => report.attachments, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'reportId' })
  report: VulnerabilityReport;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'uploadedBy' })
  uploader: User;
}

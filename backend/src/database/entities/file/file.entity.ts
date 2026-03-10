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
} from 'typeorm';
import { BaseEntityExtended } from '../base.entity';
import { FileCategory, FileScanStatus } from '../../../common/enums';
import { User } from '../user/user.entity';

// ============================================================================
// FILE & STORAGE TABLES (NEW)
// ============================================================================

/**
 * Generic file storage (replaces ReportAttachment for general use).
 */
@Entity('files')
// @Index(['uploadedBy'])
// @Index(['category'])
// @Index(['relatedEntityId'])
export class FileEntity extends BaseEntityExtended {
  /** Name of the file in storage. */
  @Column({ length: 500 })
  fileName: string;

  /** Original filename. */
  @Column({ length: 500 })
  originalName: string;

  /** MIME type. */
  @Column({ length: 100 })
  mimeType: string;

  /** File size in bytes. */
  @Column({ type: 'bigint' })
  fileSize: number;

  /** Category of the file. */
  @Column({ enum: FileCategory })
  category: FileCategory;

  /** Malware scan status. */
  @Column({ enum: FileScanStatus, default: FileScanStatus.PENDING })
  scanStatus: FileScanStatus;

  /** Scan error message (if any). */
  @Column({ nullable: true, length: 255 })
  scanError: string;

  /** Scan completion timestamp. */
  @Column({ type: 'timestamptz', nullable: true })
  scanCompletedAt: Date;

  /** Storage provider (e.g., 'S3'). */
  @Column({ length: 50 })
  storageProvider: string;

  /** Storage key (path). */
  @Column({ length: 500 })
  storageKey: string;

  /** Storage bucket. */
  @Column({ nullable: true, length: 255 })
  bucket: string;

  /** Storage region. */
  @Column({ nullable: true, length: 50 })
  region: string;

  @Column({ type: 'uuid' })
  @Index()
  uploadedBy: string;

  /** Type of entity this file is related to (for polymorphic relation). */
  @Column({ length: 50, nullable: true })
  entityType?: string;

  /** ID of the related entity. */
  @Column({ type: 'uuid', nullable: true })
  relatedEntityId?: string;

  /** Optional description. */
  @Column({ type: 'text', nullable: true })
  description: string;

  /** Soft delete flag. */
  @Column({ default: false })
  isDeleted: boolean;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'uploadedBy' })
  uploader: User;
}

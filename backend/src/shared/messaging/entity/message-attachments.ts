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
import { Conversation } from './conversation.entity';
import { Device, User } from 'src/database/entities';
import { Message, MessageType } from './message.entity';

export enum AttachmentType {
  IMAGE = 'image',
  VIDEO = 'video',
  AUDIO = 'audio',
  DOCUMENT = 'document',
  ARCHIVE = 'archive',
  CODE = 'code',
  OTHER = 'other',
}

export enum AttachmentStatus {
  UPLOADING = 'uploading',
  PROCESSING = 'processing',
  READY = 'ready',
  FAILED = 'failed',
  DELETED = 'deleted',
}


@Entity('message_attachments')
export class MessageAttachment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Message, { onDelete: 'CASCADE' })
  message: Message;

  @Column()
  messageId: string;

  @ManyToOne(() => User)
  uploadedBy: User;

  @Column()
  uploadedById: string;

  @Column()
  fileName: string;

  @Column()
  originalFileName: string;

  @Column()
  fileSize: number;

  @Column()
  mimeType: string;

  @Column({ type: 'enum', enum: AttachmentType })
  type: AttachmentType;

  @Column({ type: 'enum', enum: AttachmentStatus, default: AttachmentStatus.UPLOADING })
  status: AttachmentStatus;

  @Column()
  encryptedFileUrl: string;

  @Column({ nullable: true })
  thumbnailUrl: string | null;

  @Column({ type: 'jsonb', default: {} })
  metadata: Record<string, any>;

  @CreateDateColumn()
  uploadedAt: Date;

  markAsReady(): void {
    this.status = AttachmentStatus.READY;
    this.metadata.processingCompletedAt = new Date();
  }

  markAsFailed(errorMessage: string): void {
    this.status = AttachmentStatus.FAILED;
    this.metadata.errorMessage = errorMessage;
  }

  softDelete(): void {
    this.status = AttachmentStatus.DELETED;
  }
}

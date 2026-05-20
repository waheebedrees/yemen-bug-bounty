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
import { MessageAttachment } from './message-attachments';
import { Group } from './group.entity';




export enum MessageType {
  TEXT = 'text',
  IMAGE = 'image',
  VIDEO = 'video',
  AUDIO = 'audio',
  FILE = 'file',
  LOCATION = 'location',
  CONTACT = 'contact',
  SYSTEM = 'system',
  SENDER_KEY_DISTRIBUTION = 'sender_key_distribution',
  GROUP_CREATED = 'group_created',
  MEMBER_ADDED = 'member_added',
  MEMBER_REMOVED = 'member_removed',
  MEMBER_JOINED = 'member_joined',
  MEMBER_LEFT = 'member_left',
  GROUP_NAME_CHANGED = 'group_name_changed',
  GROUP_AVATAR_CHANGED = 'group_avatar_changed',
  GROUP_DESCRIPTION_CHANGED = 'group_description_changed',
  MESSAGE_DELETED = 'message_deleted',
  MESSAGE_EDITED = 'message_edited',
  CALL_STARTED = 'call_started',
  CALL_ENDED = 'call_ended',
  POLL_CREATED = 'poll_created',
  POLL_VOTE = 'poll_vote',
}

export enum MessageStatus {
  SENT = 'sent',
  DELIVERED = 'delivered',
  READ = 'read',
  FAILED = 'failed',
  DELETED = 'deleted',
  EDITED = 'edited',
}

@Entity('messages')
@Index(['conversation', 'createdAt'])
@Index(['group', 'createdAt'])
@Index(['recipientDeviceId', 'deliveredAt'])
@Index(['sender', 'createdAt'])
@Index(['clientMessageId'], { unique: true, where: 'client_message_id IS NOT NULL' })
export class Message {
  @PrimaryGeneratedColumn('uuid')
  id: string;

 @ManyToOne(() => User, { nullable: true })
  sender: User | null;

  @Column({ nullable: true })
  senderId: string | null;

  @ManyToOne(() => Device, { nullable: true })
  senderDevice: Device | null;

  @Column({ nullable: true })
  senderDeviceId: string | null;
  @ManyToOne(() => Conversation, { nullable: true, onDelete: 'CASCADE' })
  conversation: Conversation | null;

  @Column({ nullable: true })
  conversationId: string | null;

  @ManyToOne(() => Group, { nullable: true, onDelete: 'CASCADE' })
  group: Group | null;

  @Column({ nullable: true })
  groupId: string | null;

  @Column({ nullable: true })
  recipientId: string | null;

  @Column({ nullable: true })
  recipientDeviceId: string | null;

  @Column({ nullable: true, unique: true })
  clientMessageId: string | null;

  @Column({ type: 'jsonb' })
  encryptedPayload: {
    type: 'prekey' | 'message' | 'senderkey';
    version: number;
    body: string;
    iv?: string;
    ephemeralKey?: string;
    mac?: string;
  };

  @Column({ type: 'enum', enum: MessageType, default: MessageType.TEXT })
  messageType: MessageType;

  @Column({ type: 'enum', enum: MessageStatus, default: MessageStatus.SENT })
  status: MessageStatus;

  @Column({ default: false })
  isGroupMessage: boolean;

  @Column({ default: false })
  isSystemMessage: boolean;

  @Column({ type: 'jsonb', default: {} })
  metadata: Record<string, any>;

  @Column({ type: 'timestamp', nullable: true })
  deliveredAt: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  readAt: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  deletedAt: Date | null;

  @OneToMany(() => MessageAttachment, (att) => att.message, { cascade: true })
  attachments: MessageAttachment[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;



  markAsDelivered(): void {
    if (this.status === MessageStatus.SENT) {
      this.status = MessageStatus.DELIVERED;
      this.deliveredAt = new Date();
    }
  }

  markAsRead(): void {
    if (this.status !== MessageStatus.READ) {
      this.status = MessageStatus.READ;
      this.readAt = new Date();
    }
  }

  softDelete(userId: string): void {
    this.status = MessageStatus.DELETED;
    this.deletedAt = new Date();
    this.metadata = { ...this.metadata, deletedBy: userId, deletedAt: new Date() };
  }

  isEditable(): boolean {
    if (this.status === MessageStatus.DELETED) return false;
    const editWindowMs = 30 * 60 * 1000;
    return new Date().getTime() - this.createdAt.getTime() < editWindowMs;
  }
}

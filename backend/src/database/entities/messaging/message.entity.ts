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
import { MessageType } from '../../../common/enums';
import { User } from '../user/user.entity';
import { Conversation } from './conversation.entity';
import { FileEntity } from '../file/file.entity';

/**
 * Messages within a conversation.
 */
@Entity('messages')
// @Index(['conversationId'])
// @Index(['senderId'])
export class Message extends BaseEntityExtended {
  @Column({ type: 'uuid' })
  @Index()
  conversationId: string;

  @Column({ type: 'uuid' })
  @Index()
  senderId: string;

  /** Type of message. */
  @Column({ enum: MessageType, default: MessageType.TEXT })
  type: MessageType;

  /** Message content. */
  @Column({ type: 'text' })
  content: string;

  /** Attachment ID (if type = ATTACHMENT). */
  @Column({ type: 'uuid', nullable: true })
  attachmentId: string;

  /** Read timestamp. */
  @Column({ type: 'timestamptz', nullable: true })
  readAt: Date;

  @ManyToOne(() => Conversation, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'conversationId' })
  conversation: Conversation;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'senderId' })
  sender: User;

  @ManyToOne(() => FileEntity, { nullable: true })
  @JoinColumn({ name: 'attachmentId' })
  attachment?: FileEntity;
}

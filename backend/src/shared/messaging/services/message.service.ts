

import {
  Injectable,
  NotFoundException,
  BadRequestException,
  UnauthorizedException,
  ForbiddenException,
  forwardRef,
  Inject,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, LessThan, DataSource, IsNull } from 'typeorm';
import { Conversation } from '../entity/conversation.entity';
import { Message, MessageStatus, MessageType } from '../entity/message.entity';
import { ConversationService } from './conversation.service';
import { GroupService } from './group.service';
import { NotificationsGateway } from './notifications-gateway.service';
import { Device, User } from 'src/database/entities';
import { MessageQueryDto } from '../dto/message-query.dto';
import { Group } from '../entity/group.entity';

// Message Service
@Injectable()

export class MessageService {
 constructor(
    @InjectRepository(Message)
    private msgRepo: Repository<Message>,
    @Inject(forwardRef(() => ConversationService))
    private conversationService: ConversationService,
    @Inject(forwardRef(() => GroupService))
    private groupService: GroupService,
    private dataSource: DataSource,
    private notificationsGateway: NotificationsGateway,
  ) {}

  async sendDirectMessage(
    sender: User,
    senderDevice: Device,
    recipientId: string,
    encryptedPayload: any,
    targetDeviceId?: string,
    clientMessageId?: string,
    metadata?: any,
  ): Promise<Message> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const conversation = await this.conversationService.getOrCreateDirectConversation(sender, { id: recipientId } as User);
      const message = this.msgRepo.create({
        sender, senderDevice, conversation, recipientId, recipientDeviceId: targetDeviceId,
        encryptedPayload, clientMessageId, metadata,
      });
      const saved = await queryRunner.manager.save(message);
      await queryRunner.manager.update(Conversation, conversation.id, {
        lastMessageAt: saved.createdAt,
        encryptedLastMessagePreview: saved.encryptedPayload.body.slice(0, 100),
        updatedAt: new Date(),
      });
      await queryRunner.commitTransaction();
      await this.notificationsGateway.notifyNewMessage(recipientId, saved);
      return saved;
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

 async sendGroupMessage(
    sender: User,
    senderDevice: Device,
    groupId: string,
    encryptedPayload: any,
    clientMessageId?: string,
    metadata?: any,
  ): Promise<Message> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const isMember = await this.groupService.isGroupMember(groupId, sender.id);
      if (!isMember) throw new ForbiddenException('Not a member');
      const message = this.msgRepo.create({
        sender, senderDevice, group: { id: groupId } as Group,
        encryptedPayload, clientMessageId, metadata, isGroupMessage: true,
      });
      const saved = await queryRunner.manager.save(message);
      await this.groupService.updateLastMessageTime(groupId, saved.createdAt);
      await queryRunner.commitTransaction();
      await this.notificationsGateway.notifyGroupMessage(groupId, saved, sender.id);
      return saved;
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }


  async getUserMessages(userId: string, options: MessageQueryDto): Promise<{ messages: Message[]; total: number }> {
    const qb = this.msgRepo.createQueryBuilder('m')
      .leftJoinAndSelect('m.sender', 'sender')
      .leftJoinAndSelect('m.senderDevice', 'senderDevice')
      .leftJoinAndSelect('m.conversation', 'conv')
      .leftJoinAndSelect('m.group', 'group')
      .where('m.status != :deleted', { deleted: MessageStatus.DELETED });
    if (options.conversationId) {
      const conv = await this.conversationService.getConversation(options.conversationId, userId);
      if (!conv) throw new ForbiddenException();
      qb.andWhere('m.conversationId = :convId', { convId: options.conversationId });
    } else if (options.groupId) {
      const isMember = await this.groupService.isGroupMember(options.groupId, userId);
      if (!isMember) throw new ForbiddenException();
      qb.andWhere('m.groupId = :groupId', { groupId: options.groupId });
    } else {
      const convIds = (await this.conversationService.getUserConversations(userId)).conversations.map(c => c.id);
      const groupIds = await this.groupService.getUserGroupIds(userId);
      qb.andWhere('(m.conversationId IN (:...convIds) OR m.groupId IN (:...groupIds))', { convIds, groupIds });
    }
    if (options.since) qb.andWhere('m.createdAt > :since', { since: new Date(options.since) });
    if (options.before) qb.andWhere('m.id < :before', { before: options.before });
    const [messages, total] = await qb
      .orderBy('m.createdAt', 'DESC')
      .skip(options.offset || 0)
      .take(options.limit || 50)
      .getManyAndCount();
    return { messages: messages.reverse(), total };
  }

  async markAsDelivered(messageIds: string[], deviceId: string) {
    await this.msgRepo.update(
      { id: In(messageIds), recipientDeviceId: deviceId, deliveredAt: IsNull() },
      { deliveredAt: new Date(), status: MessageStatus.DELIVERED },
    );
  }

  async markAsRead(messageIds: string[], userId: string) {
    const messages = await this.msgRepo.find({ where: { id: In(messageIds) } });
    for (const msg of messages) {
      if (msg.recipientId === userId && !msg.readAt) {
        msg.readAt = new Date();
        msg.status = MessageStatus.READ;
        await this.msgRepo.save(msg);
      }
    }
  }


  async editMessage(messageId: string, userId: string, newPayload: any) {
    const message = await this.msgRepo.findOne({ where: { id: messageId }, relations: ['sender'] });
    if (!message) throw new NotFoundException();
    if (!message.sender || message.sender.id !== userId) throw new ForbiddenException();
    if (!message.isEditable()) throw new BadRequestException('Message not editable');
    const history = message.metadata.editHistory || [];
    history.push({ timestamp: new Date(), encryptedPayload: message.encryptedPayload, editedBy: userId });
    message.encryptedPayload = newPayload;
    message.metadata = { ...message.metadata, editHistory: history };
    message.messageType = MessageType.MESSAGE_EDITED;
    await this.msgRepo.save(message);
    return message;
  }

  async deleteMessage(messageId: string, userId: string) {
    const message = await this.msgRepo.findOne({ where: { id: messageId }, relations: ['sender'] });
    if (!message) throw new NotFoundException();
    if (!message.sender || message.sender.id !== userId) throw new ForbiddenException();
    message.softDelete(userId);
    await this.msgRepo.save(message);
  }
  async addReaction(messageId: string, userId: string, emoji: string) {
    const message = await this.msgRepo.findOne({ where: { id: messageId } });
    if (!message) throw new NotFoundException();
    const reactions = message.metadata.reactions || {};
    if (!reactions[emoji]) reactions[emoji] = [];
    if (!reactions[emoji].includes(userId)) reactions[emoji].push(userId);
    message.metadata.reactions = reactions;
    await this.msgRepo.save(message);
  }

  async removeReaction(messageId: string, userId: string, emoji: string) {
    const message = await this.msgRepo.findOne({ where: { id: messageId } });
    if (!message) throw new NotFoundException();
    const reactions = message.metadata.reactions || {};
    if (reactions[emoji]) {
      reactions[emoji] = reactions[emoji].filter(id => id !== userId);
      if (reactions[emoji].length === 0) delete reactions[emoji];
      message.metadata.reactions = reactions;
      await this.msgRepo.save(message);
    }
  }
/**
   * Create a system message in a group.
   * @param groupId - ID of the group
   * @param messageType - Type of system message (e.g., GROUP_CREATED, MEMBER_ADDED)
   * @param metadata - Additional data (e.g., addedBy, newName)
   * @returns The created system message
   */
  async createSystemMessage(
    groupId: string,
    messageType: MessageType,
    metadata: Record<string, any>,
  ): Promise<Message> {
    const message = this.msgRepo.create({
      group: { id: groupId } as Group,
      encryptedPayload: {
        type: 'message',
        version: 1,
        body: '', // system messages are empty; clients will handle based on metadata
      },
      messageType,
      isGroupMessage: true,
      isSystemMessage: true,
      metadata,
      status: MessageStatus.SENT,
    });
    return this.msgRepo.save(message);
  }


}
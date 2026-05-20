

import {
  Injectable,
  NotFoundException,
  BadRequestException,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, LessThan,Not, IsNull, MoreThan } from 'typeorm';
import { Conversation, ConversationStatus, ConversationType } from '../entity/conversation.entity';
import { Message, MessageStatus } from '../entity/message.entity';
import { GroupService } from './group.service';
import { User } from 'src/database/entities';
// Conversation Service
@Injectable()
export class ConversationService {
  constructor(
    @InjectRepository(Conversation)
    private convRepo: Repository<Conversation>,
    @InjectRepository(Message)
    private msgRepo: Repository<Message>,
    private groupService: GroupService,
  ) {}




  
  async getOrCreateDirectConversation(user1: User, user2: User): Promise<Conversation> {
    if (user1.id === user2.id) throw new BadRequestException('Cannot create conversation with yourself');
    let conv = await this.convRepo.findOne({
      where: [
        { participantOneId: user1.id, participantTwoId: user2.id, type: ConversationType.DIRECT },
        { participantOneId: user2.id, participantTwoId: user1.id, type: ConversationType.DIRECT },
      ],
    });
    if (!conv) {
      conv = this.convRepo.create({
        participantOne: user1, participantTwo: user2,
        type: ConversationType.DIRECT, status: ConversationStatus.ACTIVE,
      });
      await this.convRepo.save(conv);
    }
    return conv;
  }

  async getUserConversations(userId: string, options: { limit?: number; offset?: number; includeArchived?: boolean } = {}) {
    const { limit = 50, offset = 0, includeArchived = false } = options;
    const direct = await this.convRepo
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.participantOne', 'p1')
      .leftJoinAndSelect('c.participantTwo', 'p2')
      .where('(p1.id = :userId OR p2.id = :userId)', { userId })
      .andWhere('c.type = :type', { type: ConversationType.DIRECT })
      .getMany();
    const groupIds = await this.groupService.getUserGroupIds(userId);
    const groups = groupIds.length ? await this.convRepo.findByIds(groupIds) : [];
    let all = [...direct, ...groups];
    if (!includeArchived) all = all.filter(c => c.status !== ConversationStatus.ARCHIVED);
    all.sort((a, b) => (b.lastMessageAt?.getTime() || 0) - (a.lastMessageAt?.getTime() || 0));
    const paginated = all.slice(offset, offset + limit);
    return { conversations: paginated, total: all.length };
  }


   async getConversation(convId: string, userId: string, options: { limit?: number; offset?: number } = {}) {
    const conv = await this.convRepo.findOne({ where: { id: convId }, relations: ['participantOne', 'participantTwo'] });
    if (!conv) throw new NotFoundException('Conversation not found');
    const hasAccess = conv.type === ConversationType.DIRECT
      ? (conv.participantOne?.id === userId || conv.participantTwo?.id === userId)
      : await this.groupService.isGroupMember(conv.id, userId);
    if (!hasAccess) throw new ForbiddenException('Access denied');
    const [messages, total] = await this.msgRepo.findAndCount({
      where: { conversationId: convId, status: Not(MessageStatus.DELETED) },
      order: { createdAt: 'DESC' },
      skip: options.offset || 0,
      take: options.limit || 50,
    });
    return { conversation: conv, messages: messages.reverse(), total };
  }

  async updateLastMessage(convId: string, message: Message) {
    await this.convRepo.update(convId, {
      lastMessageAt: message.createdAt,
      encryptedLastMessagePreview: message.encryptedPayload.body.slice(0, 100),
      updatedAt: new Date(),
    });
  }


  async archiveConversation(convId: string, userId: string) {
    const conv = await this.getConversation(convId, userId);
    if (!conv) throw new NotFoundException();
    await this.convRepo.update(convId, { status: ConversationStatus.ARCHIVED });
  }

  async getUnreadCount(userId: string): Promise<number> {
    // Direct unread
    const directUnread = await this.msgRepo.count({
      where: { recipientId: userId, readAt: IsNull(), deliveredAt: Not(IsNull()), conversation: { type: ConversationType.DIRECT } },
      relations: ['conversation'],
    });
    // Group unread
    const groupIds = await this.groupService.getUserGroupIds(userId);
    let groupUnread = 0;
    for (const gid of groupIds) {
      const lastRead = await this.groupService.getLastReadAt(gid, userId);
      groupUnread += await this.msgRepo.count({
        where: { groupId: gid, createdAt: lastRead ? MoreThan(lastRead) : undefined, status: Not(MessageStatus.DELETED) },
      });
    }
    return directUnread + groupUnread;
  }
}
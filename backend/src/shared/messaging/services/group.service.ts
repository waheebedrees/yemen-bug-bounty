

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
import { Repository, In, LessThan, Not } from 'typeorm';
import { Conversation } from '../entity/conversation.entity';
import { Message, MessageType } from '../entity/message.entity';
import { Group } from '../entity/group.entity';
import { GroupMember, GroupMemberStatus, GroupRole } from '../entity/group-members';
import { DeviceService } from 'src/shared/device/device.service';
import { MessageService } from './message.service';
import { User } from 'src/database/entities';
import { CreateGroupDto } from '../dto/create-group.dto';



// Group Service
@Injectable()
export class GroupService {

  constructor(
    @InjectRepository(Group)
    private groupRepo: Repository<Group>,
    @InjectRepository(GroupMember)
    private memberRepo: Repository<GroupMember>,
    private deviceService: DeviceService,
    @Inject(forwardRef(() => MessageService))
    private messageService: MessageService,
  ) {}

async createGroup(createdBy: User, dto: CreateGroupDto): Promise<Group> {
    const group = this.groupRepo.create({
      name: dto.name,
      description: dto.description,
      avatarUrl: dto.avatarUrl,
      createdBy,
      createdById: createdBy.id,
      settings: dto.settings || {},
      encryptedName: dto.encryptedName,
    });
    await this.groupRepo.save(group);
    const devices = await this.deviceService.getUserDevices(createdBy.id);
    const member = this.memberRepo.create({
      group, userId: createdBy.id, deviceIds: devices.map(d => d.id),
      role: GroupRole.OWNER, status: GroupMemberStatus.ACTIVE, joinedAt: new Date(),
    });
    await this.memberRepo.save(member);
    for (const uid of dto.memberIds || []) {
      if (uid !== createdBy.id) await this.addMember(group.id, uid, createdBy);
    }
    await this.messageService.createSystemMessage(group.id, MessageType.GROUP_CREATED, { createdBy: createdBy.id, memberCount: (dto.memberIds?.length || 0) + 1 });
    return group;
  }



  async addMember(groupId: string, userId: string, addedBy: User): Promise<GroupMember> {
    const existing = await this.memberRepo.findOne({ where: { groupId, userId, status: GroupMemberStatus.ACTIVE } });
    if (existing) throw new BadRequestException('Already a member');
    const devices = await this.deviceService.getUserDevices(userId);
    const member = this.memberRepo.create({
      groupId, userId, deviceIds: devices.map(d => d.id),
      role: GroupRole.MEMBER, status: GroupMemberStatus.ACTIVE,
      invitedBy: addedBy.id, invitedAt: new Date(), joinedAt: new Date(),
    });
    await this.memberRepo.save(member);
    await this.messageService.createSystemMessage(groupId, MessageType.MEMBER_ADDED, { addedBy: addedBy.id, addedUser: userId });
    return member;
  }

    async removeMember(groupId: string, userId: string, removedBy: User) {
    const member = await this.memberRepo.findOne({ where: { groupId, userId, status: GroupMemberStatus.ACTIVE } });
    if (!member) throw new NotFoundException('Member not found');
    const removerRole = await this.getUserRole(groupId, removedBy.id);
    if (removedBy.id !== userId && removerRole !== GroupRole.OWNER && removerRole !== GroupRole.ADMIN) {
      throw new ForbiddenException('Insufficient permissions');
    }
    member.status = GroupMemberStatus.REMOVED;
    member.metadata = { ...member.metadata, removedBy: removedBy.id, removedAt: new Date() };
    await this.memberRepo.save(member);
    await this.messageService.createSystemMessage(groupId, MessageType.MEMBER_REMOVED, { removedBy: removedBy.id, removedUser: userId });
  }


  async updateGroupName(groupId: string, name: string, userId: string, encryptedName?: string): Promise<Group> {
    const group = await this.groupRepo.findOne({ where: { id: groupId } });
    if (!group) throw new NotFoundException();
    const role = await this.getUserRole(groupId, userId);
    if (role !== GroupRole.OWNER && role !== GroupRole.ADMIN) throw new ForbiddenException();
    group.name = name;
    if (encryptedName) group.encryptedName = encryptedName;
    await this.groupRepo.save(group);
    await this.messageService.createSystemMessage(groupId, MessageType.GROUP_NAME_CHANGED, { changedBy: userId, newName: name });
    return group;
  }

  async getUserGroups(userId: string): Promise<Group[]> {
    const members = await this.memberRepo.find({ where: { userId, status: GroupMemberStatus.ACTIVE }, relations: ['group'] });
    return members.map(m => m.group);
  }

  async getUserGroupIds(userId: string): Promise<string[]> {
    const members = await this.memberRepo.find({ where: { userId, status: GroupMemberStatus.ACTIVE }, select: ['groupId'] });
    return members.map(m => m.groupId);
  }

  async getGroupDetails(groupId: string, userId: string): Promise<{ group: Group; members: GroupMember[]; userRole: GroupRole | null }> {
    const group = await this.groupRepo.findOne({ where: { id: groupId, isActive: true } });
    if (!group) throw new NotFoundException();
    const members = await this.memberRepo.find({ where: { groupId, status: GroupMemberStatus.ACTIVE }, relations: ['user'] });
    const userRole = await this.getUserRole(groupId, userId);
    return { group, members, userRole };
  }
  async isGroupMember(groupId: string, userId: string): Promise<boolean> {
    const count = await this.memberRepo.count({ where: { groupId, userId, status: GroupMemberStatus.ACTIVE } });
    return count > 0;
  }

  async getUserRole(groupId: string, userId: string): Promise<GroupRole | null> {
    const member = await this.memberRepo.findOne({ where: { groupId, userId, status: GroupMemberStatus.ACTIVE }, select: ['role'] });
    return member ? member.role : null;
  }


  async updateMemberDevices(groupId: string, userId: string): Promise<void> {
    const member = await this.memberRepo.findOne({ where: { groupId, userId, status: GroupMemberStatus.ACTIVE } });
    if (!member) return;
    const devices = await this.deviceService.getUserDevices(userId);
    member.deviceIds = devices.map(d => d.id);
    await this.memberRepo.save(member);
  }


  async leaveGroup(groupId: string, userId: string): Promise<void> {
    const member = await this.memberRepo.findOne({ where: { groupId, userId, status: GroupMemberStatus.ACTIVE } });
    if (!member) throw new NotFoundException();
    if (member.role === GroupRole.OWNER) {
      const others = await this.memberRepo.find({ where: { groupId, status: GroupMemberStatus.ACTIVE, id: Not(member.id) }, order: { joinedAt: 'ASC' } });
      if (others.length) {
        others[0].role = GroupRole.OWNER;
        await this.memberRepo.save(others[0]);
      } else {
        await this.groupRepo.update(groupId, { isActive: false });
      }
    }
    member.status = GroupMemberStatus.LEFT;
    await this.memberRepo.save(member);
    await this.messageService.createSystemMessage(groupId, MessageType.MEMBER_LEFT, { userId });
  }


  async getLastReadAt(groupId: string, userId: string): Promise<Date | null> {
    const member = await this.memberRepo.findOne({ where: { groupId, userId, status: GroupMemberStatus.ACTIVE }, select: ['lastReadAt'] });
    return member ? member.lastReadAt : null;
  }

  async updateLastRead(groupId: string, userId: string): Promise<void> {
    await this.memberRepo.update({ groupId, userId, status: GroupMemberStatus.ACTIVE }, { lastReadAt: new Date() });
  }

  async updateLastMessageTime(groupId: string, timestamp: Date): Promise<void> {
    // Optionally store last activity on group
    await this.groupRepo.update(groupId, { updatedAt: timestamp });
  }


  async sendSystemMessage(groupId: string, type: MessageType, metadata: any): Promise<void> {
    // This should be implemented as a system message with empty payload
    // The client will handle the display based on metadata
    // const sysMsg = await this.messageService.sendGroupMessage(
    //   null, null, groupId,
    //   { type: 'message', body: '', version: 1 },
    //   undefined,
    //   { ...metadata, systemMessage: true, messageType: type },
    // );
    // No need to await
  }
}

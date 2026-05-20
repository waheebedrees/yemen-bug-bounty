// group-key.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MessageService } from './message.service';
import { GroupMember, GroupMemberStatus } from '../entity/group-members';

/**
 * Note: This service manages the metadata for sender key distribution.
 * The actual sender keys are generated and distributed by clients.
 * The server only facilitates the delivery of encrypted sender key messages.
 */
@Injectable()
export class GroupKeyService {
  constructor(
    @InjectRepository(GroupMember)
    private memberRepo: Repository<GroupMember>,
    private messageService: MessageService,
  ) {}

  /**
   * Trigger sender key distribution to all group members
   * This is called when a new device joins or when a new member is added
   */
  async distributeSenderKey(groupId: string, senderId: string): Promise<void> {
    const members = await this.memberRepo.find({
      where: { group: { id: groupId }, status: GroupMemberStatus.ACTIVE },
      relations: ['user'],
    });

    // Filter out the sender themselves
    const otherMembers = members.filter((m) => m.user.id !== senderId);

    for (const member of otherMembers) {
      // The client will handle the actual sender key distribution
      // The server just needs to ensure the member is active
      // This method could be used to trigger notifications or track distribution status
    }
  }

  /**
   * Track when a device receives a sender key
   * Used for ensuring all members have the key before sending group messages
   */
  async recordSenderKeyDelivery(
    groupId: string,
    userId: string,
    deviceId: string,
  ): Promise<void> {
    const member = await this.memberRepo.findOne({
      where: { group: { id: groupId }, user: { id: userId } },
    });

    if (member) {
      // Could track in a separate table which devices have received the sender key
      // This is optional - clients can handle this via local state
    }
  }

  /**
   * Get list of devices that need sender key for a group
   */
  async getDevicesNeedingSenderKey(groupId: string, userId: string): Promise<string[]> {
    const member = await this.memberRepo.findOne({
      where: { group: { id: groupId }, user: { id: userId } },
    });

    if (!member) {
      return [];
    }

    // Return device IDs that need the sender key
    // This is a simplified version; you might track distribution status
    return member.deviceIds;
  }
}
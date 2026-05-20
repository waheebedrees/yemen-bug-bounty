import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { GroupService } from 'src/shared/messaging/services/group.service';

@Injectable()
export class GroupAccessGuard implements CanActivate {
  constructor(private groupService: GroupService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const groupId = request.params.id;

    if (!groupId) return true;

    const isMember = await this.groupService.isGroupMember(groupId, user.id);
    if (!isMember) {
      throw new ForbiddenException('You are not a member of this group');
    }

    return true;
  }
}
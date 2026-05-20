import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { ConversationService } from 'src/shared/messaging/services/conversation.service';

@Injectable()
export class ConversationAccessGuard implements CanActivate {
  constructor(private conversationService: ConversationService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const conversationId = request.params.id;

    if (!conversationId) return true;

    const conversation = await this.conversationService.getConversation(conversationId, user.id);
    if (!conversation) {
      throw new ForbiddenException('Access denied to this conversation');
    }

    return true;
  }
}
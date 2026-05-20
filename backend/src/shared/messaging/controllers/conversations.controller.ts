import {
  Controller,
  Get,
  Patch,
  Delete,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
    Request,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { ConversationService } from '../services/conversation.service';
import { MessageService } from '../services/message.service';
import { ConversationAccessGuard } from 'src/common/guards/conversation-access.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { User } from 'src/database/entities';
import { AuthGuard } from 'src/common/guards/auth.guard';



@Controller('conversations')
@UseGuards(AuthGuard)

export class ConversationsController {
  constructor(
    private conversationService: ConversationService,
    private messageService: MessageService,
  ) {}
  @Get()
  async getConversations(@CurrentUser() user: User, @Query('limit') limit?: number, @Query('offset') offset?: number) {
    return this.conversationService.getUserConversations(user.id, { limit, offset });
  }

  @Get(':id')
  @UseGuards(ConversationAccessGuard)
  async getConversation(@CurrentUser() user: User, @Param('id') id: string, @Query('limit') limit?: number, @Query('offset') offset?: number) {
    return this.conversationService.getConversation(id, user.id, { limit, offset });
  }

  @Delete(':id')
  @UseGuards(ConversationAccessGuard)
  async archiveConversation(@CurrentUser() user: User, @Param('id') id: string) {
    return this.conversationService.archiveConversation(id, user.id);
  }

  @Post(':id/read')
  @UseGuards(ConversationAccessGuard)
  async markConversationRead(@CurrentUser() user: User, @Param('id') id: string) {
    const { messages } = await this.conversationService.getConversation(id, user.id);
    const unread = messages.filter(m => m.recipientId === user.id && !m.readAt).map(m => m.id);
    if (unread.length) await this.messageService.markAsRead(unread, user.id);
    return { success: true };
  }

  @Get('unread/count')
  async getUnreadCount(@CurrentUser() user: User) {
    const count = await this.conversationService.getUnreadCount(user.id);
    return { unreadCount: count };
  }
}


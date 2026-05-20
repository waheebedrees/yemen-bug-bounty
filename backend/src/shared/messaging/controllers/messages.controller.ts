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
  ForbiddenException,
} from '@nestjs/common';
import { ConversationService } from '../services/conversation.service';
import { MessageService } from '../services/message.service';
import { DeviceService } from 'src/shared/device/device.service';
import { SendMessageDto } from '../dto/send-message.dto';
import { Device, User } from 'src/database/entities';
import { CurrentDevice } from 'src/common/decorators/current-device.decorator';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { MessageQueryDto } from '../dto/message-query.dto';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { Public } from 'src/common/decorators/public.decorator';

@Controller('messages')
// @UseGuards(AuthGuard)
export class MessagesController {
  constructor(
    private messageService: MessageService,
    private deviceService: DeviceService,
  ) {}


 @Public()
 @Get('di')
  async sendDirectMessa() {
   
    return { "hello":"waheeb"  };
  }

 @Post('direct')
  async sendDirectMessage(@CurrentUser() user: User, @Body() dto: SendMessageDto, @Req() req) {
    const device = await this.deviceService.getDeviceById(dto.senderDeviceId, user.id);
    const msg = await this.messageService.sendDirectMessage(
      user, device, dto.recipientId, dto.encryptedPayload,
      dto.recipientDeviceId, dto.clientMessageId, dto.metadata,
    );
    return { messageId: msg.id };
  }


  @Post('group')
  async sendGroupMessage(@CurrentUser() user: User, @Body() dto: SendMessageDto, @Req() req) {
    const device = await this.deviceService.getDeviceById(dto.senderDeviceId, user.id);
    const msg = await this.messageService.sendGroupMessage(
      user, device, dto.groupId, dto.encryptedPayload,
      dto.clientMessageId, dto.metadata,
    );
    return { messageId: msg.id };
  }

  @Get()
  async getMessages(@CurrentUser() user: User, @Query() query: MessageQueryDto) {
    return this.messageService.getUserMessages(user.id, query);
  }

  @Post('delivered')
  async markDelivered(@Body() body: { messageIds: string[]; deviceId: string }) {
    return this.messageService.markAsDelivered(body.messageIds, body.deviceId);
  }

  @Post('read')
  async markRead(@CurrentUser() user: User, @Body() body: { messageIds: string[] }) {
    return this.messageService.markAsRead(body.messageIds, user.id);
  }

  @Patch(':id')
  async editMessage(@CurrentUser() user: User, @Param('id') id: string, @Body() body: { encryptedPayload: any; metadata?: any }) {
    const msg = await this.messageService.editMessage(id, user.id, body.encryptedPayload);
    return { messageId: msg.id };
  }

  @Delete(':id')
  async deleteMessage(@CurrentUser() user: User, @Param('id') id: string) {
    return this.messageService.deleteMessage(id, user.id);
  }

  @Post(':id/reactions')
  async addReaction(@CurrentUser() user: User, @Param('id') id: string, @Body() body: { emoji: string }) {
    return this.messageService.addReaction(id, user.id, body.emoji);
  }

  @Delete(':id/reactions/:emoji')
  async removeReaction(@CurrentUser() user: User, @Param('id') id: string, @Param('emoji') emoji: string) {
    return this.messageService.removeReaction(id, user.id, emoji);
  }


}
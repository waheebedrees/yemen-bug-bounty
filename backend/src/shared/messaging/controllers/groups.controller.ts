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
  Put,
} from '@nestjs/common';
import { ConversationService } from '../services/conversation.service';
import { MessageService } from '../services/message.service';
import { CreateGroupDto } from '../dto/create-group.dto';
import { GroupService } from '../services/group.service';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { User } from 'src/database/entities';
import { GroupAccessGuard } from 'src/common/guards/group-access.guard';
import { MessageQueryDto } from '../dto/message-query.dto';
import { AuthGuard } from 'src/common/guards/auth.guard';




@Controller('groups')
@UseGuards(AuthGuard)
export class GroupsController {
  constructor(
    private groupService: GroupService,
    private messageService: MessageService,
  ) {}

 
  @Post()
  async createGroup(@CurrentUser() user: User, @Body() dto: CreateGroupDto) {
    return this.groupService.createGroup(user, dto);
  }

  @Get()
  async getUserGroups(@CurrentUser() user: User) {
    const groups = await this.groupService.getUserGroups(user.id);
    return { groups };
  }

  @Get(':id')
  @UseGuards(GroupAccessGuard)
  async getGroup(@CurrentUser() user: User, @Param('id') id: string) {
    return this.groupService.getGroupDetails(id, user.id);
  }

  @Put(':id')
  @UseGuards(GroupAccessGuard)
  async updateGroupName(@CurrentUser() user: User, @Param('id') id: string, @Body() body: { name: string; encryptedName?: string }) {
    return this.groupService.updateGroupName(id, body.name, user.id, body.encryptedName);
  }

  @Post(':id/members')
  @UseGuards(GroupAccessGuard)
  async addMember(@CurrentUser() user: User, @Param('id') id: string, @Body() body: { userId: string }) {
    return this.groupService.addMember(id, body.userId, user);
  }

  @Delete(':id/members/:userId')
  @UseGuards(GroupAccessGuard)
  async removeMember(@CurrentUser() user: User, @Param('id') id: string, @Param('userId') userId: string) {
    return this.groupService.removeMember(id, userId, user);
  }

  @Post(':id/leave')
  @UseGuards(GroupAccessGuard)
  async leaveGroup(@CurrentUser() user: User, @Param('id') id: string) {
    return this.groupService.leaveGroup(id, user.id);
  }

  @Get(':id/messages')
  @UseGuards(GroupAccessGuard)
  async getGroupMessages(@CurrentUser() user: User, @Param('id') id: string, @Query() query: MessageQueryDto) {
    return this.messageService.getUserMessages(user.id, { ...query, groupId: id });
  }

  @Post(':id/read')
  @UseGuards(GroupAccessGuard)
  async markGroupRead(@CurrentUser() user: User, @Param('id') id: string) {
    return this.groupService.updateLastRead(id, user.id);
  }

}
// messaging.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConversationsController } from './controllers/conversations.controller';
import { MessagesController } from './controllers/messages.controller';
import { GroupsController } from './controllers/groups.controller';
import { ConversationService } from './services/conversation.service';
import { MessageService } from './services/message.service';
import { GroupService } from './services/group.service';
import { Conversation } from './entity/conversation.entity';
import { Message } from './entity/message.entity';
import { GroupMember } from './entity/group-members';
import { Group } from './entity/group.entity';
import { DeviceModule } from '../device/device.module';
import { GroupKeyService } from './services/group-key.service';
import { NotificationsGateway } from './services/notifications-gateway.service';
import { SessionModule } from 'src/modules/session/session.module';
import { User } from 'src/database/entities';

@Module({
  imports: [
    SessionModule,
    TypeOrmModule.forFeature([User, Conversation, Message, Group, GroupMember]),
    DeviceModule,
  ],
  controllers: [ConversationsController, MessagesController, GroupsController],
  providers: [
    ConversationService,
    MessageService,
    NotificationsGateway,
    GroupService,
    GroupKeyService,
  ],
  exports: [ConversationService, MessageService, GroupService],
})
export class MessagingModule {}
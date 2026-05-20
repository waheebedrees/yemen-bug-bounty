

import {
  Logger,
} from '@nestjs/common';

import { Message } from '../entity/message.entity';
import { Server, Socket } from 'socket.io';
import { WebSocketGateway, WebSocketServer, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';


@WebSocketGateway({ cors: { origin: '*' } })
export class NotificationsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;
  private logger = new Logger('NotificationsGateway');
  private userSockets: Map<string, Set<string>> = new Map();

  handleConnection(client: Socket) {
    const userId = client.handshake.auth.userId;
    if (userId) {
      let userSocketSet = this.userSockets.get(userId);
      if (!userSocketSet) {
        userSocketSet = new Set();
        this.userSockets.set(userId, userSocketSet);
      }
      userSocketSet.add(client.id);
      client.join(`user:${userId}`);
    }
    this.logger.log(`Client ${client.id} connected`);
  }

  handleDisconnect(client: Socket) {
    const userId = client.handshake.auth.userId;
    if (userId) {
      const userSocketSet = this.userSockets.get(userId);
      if (userSocketSet) {
        userSocketSet.delete(client.id);
        if (userSocketSet.size === 0) this.userSockets.delete(userId);
      }
    }
    this.logger.log(`Client ${client.id} disconnected`);
  }

  async notifyNewMessage(recipientId: string, message: Message) {
    this.server.to(`user:${recipientId}`).emit('newMessage', message);
  }

  async notifyGroupMessage(groupId: string, message: Message, excludeUserId: string) {
    this.server.to(`group:${groupId}`).emit('newMessage', message);
  }

}
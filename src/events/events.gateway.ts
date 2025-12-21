import { Logger } from '@nestjs/common';
import {
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { MessageLogger } from 'src/Logger';
import { MessagesService } from 'src/messages/messages.service';
import type { MessageDocument } from 'src/messages/schemas';
import { MessageStatus, type Message, type MessageRequest } from 'src/types';

@WebSocketGateway()
export class EventsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly log: MessageLogger;
  private readonly fileName: string = 'EventsGateway';

  @WebSocketServer()
  private server: Server;

  constructor(private messageService: MessagesService) {
    this.log = MessageLogger.getLogger();
  }

  async handleConnection(client: Socket) {
    // TODO: need to get userId from JWT
    const userId: string | string[] | undefined = client.handshake.query.userId;
    if (userId) {
      await client.join(this.getUserRoomName(userId.toString()));
      this.log.logMessage(
        this.fileName,
        `User ${userId.toString()} joined their own private room.`,
      );
    }
  }
  handleDisconnect(client: Socket) {
    const userId = client.handshake.query.userId;
    this.log.logMessage(
      this.fileName,
      `user ${userId?.toString()} is offline.`,
    );
  }
  @SubscribeMessage('send-message')
  async sendMessageHandler(@MessageBody() message: MessageRequest) {
    Logger.log(`Got Message from ${message.sender} to ${message.receiver}`);
    try {
      const request: Message = {
        ...message,
        timestamp: new Date(),
        status: MessageStatus.SENT,
      };
      const msg: MessageDocument =
        await this.messageService.insertMessage(request);
      this.log.logMessage(this.fileName, 'Message Id: ' + msg._id.toString());
      const recipientRoom = this.getUserRoomName(msg.receiver);
      const isOnline = this.server.sockets.adapter.rooms.has(recipientRoom);

      this.server
        .to(this.getUserRoomName(msg.receiver))
        .emit('receive-message', msg);

      this.log.logMessage(this.fileName, 'Message sent by socket');
      if (isOnline) {
        this.log.logMessage(this.fileName, `${msg.receiver} is online.`);
        await this.messageService.updateMessageStatus(
          msg._id.toString(),
          MessageStatus.DELIVERED,
        );
        return { status: MessageStatus.DELIVERED, messageId: msg._id };
      } else {
        this.log.logWarn(this.fileName, `${msg.receiver} is offline`);
        await this.messageService.updateMessageStatus(
          msg._id.toString(),
          MessageStatus.SENT,
        );
        return { status: MessageStatus.SENT, messageId: msg._id };
      }
    } catch (error) {
      this.log.logError(this.fileName, error);
      return { status: MessageStatus.FAILED, messageId: undefined };
    }
  }

  private getUserRoomName(userId: string) {
    return `user_${userId}`;
  }
}

import { HttpService } from '@nestjs/axios';
import type { OnModuleInit } from '@nestjs/common';
import {
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { firstValueFrom } from 'rxjs';
import { Server, Socket } from 'socket.io';
import { CHAT_USER } from 'src/config';
import { MessageLogger } from 'src/Logger';
import { MessagesService } from 'src/messages/messages.service';
import type { MessageDocument } from 'src/messages/schemas';
import { MessageStatus, type Message, type MessageRequest } from 'src/types';
import {
  EventName,
  type SocketError,
  type TokenResponse,
} from './events.model';

interface AuthenticatedSocket extends Socket {
  userId?: string;
}

@WebSocketGateway()
export class EventsGateway
  implements OnModuleInit, OnGatewayConnection, OnGatewayDisconnect
{
  private readonly fileName: string = 'EventsGateway';
  private readonly TOKEN_VALID = 'Token is valid';
  private readonly log: MessageLogger;

  @WebSocketServer()
  private server: Server;

  constructor(
    private messageService: MessagesService,
    private httpService: HttpService,
  ) {
    this.log = MessageLogger.getLogger();
  }
  onModuleInit() {
    this.server.use(
      (socket: AuthenticatedSocket, next: (err?: Error) => void) => {
        const token = socket.handshake.headers.authorization;
        this.log.logMessage(this.fileName, `token is retrived`);

        if (!token) {
          this.log.logError(this.fileName, 'JWT token is required');
          const err = new Error('JWT token is required') as SocketError;
          err.data = { code: 'AUTH_REQUIRED', reason: 'Unauthorized' };
          return next(err);
        }

        this.verifyToken(token)
          .then((data) => {
            if (data?.m !== this.TOKEN_VALID) {
              const err = new Error('JWT token is invalid') as SocketError;
              err.data = { code: 'AUTH_INVALID', reason: 'Unauthorized' };
              return next(err);
            }
            socket.userId = data.q;
            this.log.logMessage(
              this.fileName,
              `Token verified for user ${data.q}`,
            );
            next();
          })
          .catch((error) => {
            this.log.logError(this.fileName, error);
            next(new Error('Authentication service unavailable'));
          });
      },
    );
  }

  async handleConnection(
    client: AuthenticatedSocket,
    next: (err?: any) => void,
  ) {
    try {
      const userId: string | undefined = client.userId;
      if (userId) {
        await client.join(this.getUserRoomName(userId.toString()));
        this.log.logMessage(
          this.fileName,
          `User ${userId.toString()} joined their own private room.`,
        );

        const messages = await this.messageService.getUndeliveredMessages(
          userId.toString(),
        );
        if (messages.length > 0) {
          this.log.logMessage(
            this.fileName,
            `syncing messages for the ${userId.toString()}`,
          );
          this.server.emit(EventName.SYNC_MESSAGES, messages);

          const messageIds: string[] = messages.map((message) =>
            message._id.toString(),
          );
          await this.messageService.updateMessagesStatus(
            messageIds,
            MessageStatus.DELIVERED,
          );
          this.log.logMessage(
            this.fileName,
            'Updated synced messages status as ' + MessageStatus.DELIVERED,
          );
        }
      }
    } catch (error) {
      return next(error);
    }
  }

  @SubscribeMessage(EventName.SEND_MESSAGE)
  async sendMessageHandler(@MessageBody() message: MessageRequest) {
    this.log.logMessage(
      this.fileName,
      `Got Message from ${message.sender} to ${message.receiver}`,
    );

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
      if (isOnline) {
        this.log.logMessage(this.fileName, `${msg.receiver} is online.`);

        this.server
          .to(this.getUserRoomName(msg.receiver))
          .emit(EventName.RECEIVE_MESSAGE, msg);
        this.log.logMessage(this.fileName, 'Message sent by socket');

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

  handleDisconnect(client: Socket) {
    const userId = client.handshake.query.userId;
    this.log.logMessage(
      this.fileName,
      `user ${userId?.toString()} is offline.`,
    );
  }

  private getUserRoomName(userId: string) {
    return `user_${userId}`;
  }

  private async verifyToken(token: string): Promise<TokenResponse> {
    const response = await firstValueFrom(
      this.httpService.get<TokenResponse>(CHAT_USER.verifyUser, {
        headers: { Authorization: token },
      }),
    );
    return response.data;
  }
}

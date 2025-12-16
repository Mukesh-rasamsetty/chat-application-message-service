import { Logger } from '@nestjs/common';
import {
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
} from '@nestjs/websockets';

@WebSocketGateway()
export class EventsGateway {
  @SubscribeMessage('send-message')
  sendMessageHandler(@MessageBody() message: any) {
    Logger.log(`Got Message: ${message}`);
  }
}

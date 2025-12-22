import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { MessagesModule } from 'src/messages/messages.module';
import { EventsGateway } from './events.gateway';

@Module({
  providers: [EventsGateway],
  imports: [MessagesModule, HttpModule],
})
export class EventsModule {}

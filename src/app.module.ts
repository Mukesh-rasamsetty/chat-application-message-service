import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MongoConstants } from './config';
import { EventsModule } from './events/events.module';
import { MessagesModule } from './messages/messages.module';

@Module({
  imports: [
    MongooseModule.forRoot(MongoConstants.uri),
    EventsModule,
    MessagesModule,
  ],
})
export class AppModule {}

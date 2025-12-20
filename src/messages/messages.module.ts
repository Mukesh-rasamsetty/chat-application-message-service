import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthGuard } from './guard/auth.guard';
import { MessagesController } from './messages.controller';
import { MessagesService } from './messages.service';
import { SCHEMAS } from './schemas';

@Module({
  controllers: [MessagesController],
  providers: [MessagesService, { provide: 'APP_GUARD', useClass: AuthGuard }],
  exports: [MessagesService],
  imports: [MongooseModule.forFeature(SCHEMAS), HttpModule],
})
export class MessagesModule {}

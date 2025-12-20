import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import type {
  RetrieveMessageRequest,
  UpdateMessageStatusRequest,
} from './messages.model';
import { MessagesService } from './messages.service';

@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @HttpCode(HttpStatus.OK)
  @Post('/all')
  async getAllMessages(
    @Headers('username') username: string,
    @Body() request: RetrieveMessageRequest,
  ): Promise<any[]> {
    return this.messagesService.getMessagesForUser(
      username,
      request.receiverId,
    );
  }

  @HttpCode(HttpStatus.OK)
  @Post('/status')
  async updateMessageStatus(
    @Body() request: UpdateMessageStatusRequest,
  ): Promise<void> {
    return this.messagesService.updateMessageStatus(
      request.messageId,
      request.status,
    );
  }

  @HttpCode(HttpStatus.OK)
  @Get('/delete-all')
  async deleteMessages(@Headers('username') username: string): Promise<void> {
    return this.messagesService.deleteAllMessages(username);
  }

  @HttpCode(HttpStatus.OK)
  @Get('delete-all-by-user/:receiverId')
  async deleteMessagesByUser(
    @Headers('username') username: string,
    @Param('receiverId') receiverId: string,
  ): Promise<void> {
    return this.messagesService.deleteMessagesByUser(username, receiverId);
  }

  @HttpCode(HttpStatus.OK)
  @Get('delete-by-id/:messageId')
  async deleteMessageById(
    @Param('messageId') messageId: string,
  ): Promise<void> {
    return this.messagesService.deleteMessage(messageId);
  }
}

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { MessageStatus } from 'src/types';

@Schema()
export class Message {
  @Prop({ required: true })
  role: 'user' | 'assistant' | 'system';
  @Prop({ required: true })
  content: string;
  @Prop({ required: true })
  sender: string;
  @Prop({ required: true })
  receiver: string;
  @Prop({ required: true })
  timestamp: Date;
  @Prop({ required: true })
  status: MessageStatus;
}

export const MessageSchema = SchemaFactory.createForClass(Message);

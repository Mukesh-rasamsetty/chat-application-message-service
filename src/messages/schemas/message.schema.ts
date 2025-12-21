import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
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

export type MessageDocument = HydratedDocument<Message>;
export const MessageSchema = SchemaFactory.createForClass(Message);

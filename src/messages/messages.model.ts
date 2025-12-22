import type { MessageStatus } from 'src/types';

export interface RetrieveMessageRequest {
  readonly receiverId: string;
}

export interface UpdateMessageStatusRequest {
  readonly messageId: string;
  readonly status: MessageStatus;
}

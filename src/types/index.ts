export interface MessageRequest {
  readonly role: RoleType;
  readonly content: string;
  readonly sender: string;
  readonly receiver: string;
}

export interface Message extends MessageRequest {
  id: string;
  timestamp: Date;
  status: MessageStatus;
}

export enum RoleType {
  USER = 'user',
  ASSISTANT = 'assistant',
  SYSTEM = 'system',
}

export enum MessageStatus {
  SENT = 'sent',
  RECEIVED = 'received',
  READ = 'read',
  FAILED = 'failed',
}

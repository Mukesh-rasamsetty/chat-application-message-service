export interface RetrieveMessageRequest {
  readonly receiverId: string;
}

export interface UpdateMessageStatusRequest {
  readonly messageId: string;
  readonly status: string;
}

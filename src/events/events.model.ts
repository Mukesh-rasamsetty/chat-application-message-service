export enum EventName {
  SEND_MESSAGE = 'send-message',
  RECEIVE_MESSAGE = 'receive-message',
  SYNC_MESSAGES = 'sync-messages',
}

export interface TokenResponse {
  m: string;
  q: string;
}

export interface SocketError extends Error {
  data?: {
    code: string;
    reason?: string;
  };
}

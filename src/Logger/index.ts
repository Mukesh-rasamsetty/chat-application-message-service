import { Logger } from '@nestjs/common';

export class MessageLogger {
  private static log: MessageLogger;

  private constructor() {
    Logger.log('MessageLogger initialized');
  }

  public static getLogger(): MessageLogger {
    if (!MessageLogger.log) {
      MessageLogger.log = new MessageLogger();
    }
    return new MessageLogger();
  }

  public logMessage(fileName, message: string): void {
    Logger.log(`[${fileName}] ${message}`);
  }

  public logError(fileName, message: string): void {
    Logger.error(`[${fileName}] ${message}`);
  }

  public logWarn(fileName, message: string): void {
    Logger.warn(`[${fileName}] ${message}`);
  }
}

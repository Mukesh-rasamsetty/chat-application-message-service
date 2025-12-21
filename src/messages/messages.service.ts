import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { MessageLogger } from 'src/Logger';
import type { Message } from 'src/types';
import type { MessageDocument } from './schemas';

@Injectable()
export class MessagesService {
  private readonly log: MessageLogger;
  private readonly fileName = 'MessagesService';

  constructor(
    @InjectModel('Message') private messageModel: Model<MessageDocument>,
  ) {
    this.log = MessageLogger.getLogger();
  }

  async insertMessage(message: Message) {
    try {
      const newMessage = new this.messageModel(message);
      const insertedMessage = await newMessage.save();
      this.log.logMessage(
        this.fileName,
        `Message inserted, sender: ${message.sender}, receiver: ${message.receiver}`,
      );
      return insertedMessage;
    } catch (error) {
      this.log.logError(
        this.fileName,
        `Failed to insert message for sender: ${message.sender}, receiver: ${message.receiver}: ${error}`,
      );
      throw error;
    }
  }

  async getMessagesForUser(userId: string, receiverId: string): Promise<any[]> {
    try {
      const messages = await this.messageModel
        .find({
          $or: [
            { sender: userId, receiver: receiverId },
            { sender: receiverId, receiver: userId },
          ],
        })
        .sort({ timestamp: 1 })
        .exec();
      this.log.logMessage(
        this.fileName,
        `Fetched messages between user: ${userId} and receiver: ${receiverId}`,
      );
      return messages;
    } catch (error) {
      this.log.logError(
        this.fileName,
        `Failed to fetch messages for user: ${userId}, error: ${error}`,
      );
      throw error;
    }
  }

  async updateMessageStatus(messageId: string, status: string): Promise<void> {
    try {
      await this.messageModel.findByIdAndUpdate(messageId, { status });
      this.log.logMessage(
        this.fileName,
        `Message status updated for message: ${messageId}`,
      );
    } catch (error) {
      this.log.logError(
        this.fileName,
        `Failed to update message status for message: ${messageId}, error: ${error}`,
      );
      throw error;
    }
  }

  async deleteMessage(messageId: string): Promise<void> {
    try {
      await this.messageModel.findByIdAndDelete(messageId);
      this.log.logMessage(
        this.fileName,
        `Message deleted with id: ${messageId}`,
      );
    } catch (error) {
      this.log.logError(
        this.fileName,
        `Failed to delete message with id: ${messageId}, error: ${error}`,
      );
      throw error;
    }
  }

  async deleteMessagesByUser(
    userId: string,
    receiverId: string,
  ): Promise<void> {
    try {
      await this.messageModel.deleteMany({
        $and: [{ sender: userId }, { receiver: receiverId }],
      });
      this.log.logMessage(
        this.fileName,
        `Messages deleted between user: ${userId} and receiver: ${receiverId}`,
      );
    } catch (error) {
      this.log.logError(
        this.fileName,
        `Failed to delete messages between user: ${userId} and receiver: ${receiverId}, error: ${error}`,
      );
      throw error;
    }
  }

  async deleteAllMessages(userId: string): Promise<void> {
    try {
      await this.messageModel.deleteMany({
        $or: [{ sender: userId }, { receiver: userId }],
      });
      this.log.logMessage(
        this.fileName,
        `Messages deleted for user: ${userId}`,
      );
    } catch (error) {
      this.log.logError(
        this.fileName,
        `Failed to delete messages for user: ${userId}, error: ${error}`,
      );
      throw error;
    }
  }
}

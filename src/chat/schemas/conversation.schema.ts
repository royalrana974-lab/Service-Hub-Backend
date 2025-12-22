/**
 * Conversation Schema
 * Defines the structure for chat conversations between customers and providers
 * Messages are stored as arrays within the conversation document
 */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

// Embedded message schema for customer messages
const CustomerMessageSchema = {
  _id: { type: Types.ObjectId, default: () => new Types.ObjectId() },
  content: { type: String, required: true },
  messageType: { type: String, enum: ['text', 'image', 'file', 'system'], default: 'text' },
  isRead: { type: Boolean, default: false },
  readAt: { type: Date },
  isAutoReply: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
};

// Embedded message schema for provider messages
const ProviderMessageSchema = {
  _id: { type: Types.ObjectId, default: () => new Types.ObjectId() },
  content: { type: String, required: true },
  messageType: { type: String, enum: ['text', 'image', 'file', 'system'], default: 'text' },
  isRead: { type: Boolean, default: false },
  readAt: { type: Date },
  isAutoReply: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
};

export type ConversationDocument = Conversation & Document;

@Schema({ timestamps: true })
export class Conversation {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  customerId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  providerId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Service', required: false, index: true })
  serviceId?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Booking', required: false, index: true })
  bookingId?: Types.ObjectId;

  @Prop({ type: Date, default: Date.now })
  lastMessageAt: Date;

  @Prop({ type: Boolean, default: false })
  isProviderOnline: boolean;

  @Prop({ type: Boolean, default: false })
  isCustomerOnline: boolean;

  @Prop({ type: Number, default: 0 })
  unreadCountCustomer: number;

  @Prop({ type: Number, default: 0 })
  unreadCountProvider: number;

  // Array of customer messages
  @Prop({ type: [CustomerMessageSchema], default: [] })
  customerMessages: Array<{
    _id: Types.ObjectId;
    content: string;
    messageType: string;
    isRead: boolean;
    readAt?: Date;
    isAutoReply: boolean;
    createdAt: Date;
  }>;

  // Array of provider messages
  @Prop({ type: [ProviderMessageSchema], default: [] })
  providerMessages: Array<{
    _id: Types.ObjectId;
    content: string;
    messageType: string;
    isRead: boolean;
    readAt?: Date;
    isAutoReply: boolean;
    createdAt: Date;
  }>;
}

export const ConversationSchema = SchemaFactory.createForClass(Conversation);

// Create indexes for efficient queries
ConversationSchema.index({ customerId: 1, providerId: 1 }, { unique: true });
ConversationSchema.index({ providerId: 1, lastMessageAt: -1 });
ConversationSchema.index({ customerId: 1, lastMessageAt: -1 });


import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PaymentDocument = Payment & Document;

export enum PaymentStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  SUCCEEDED = 'SUCCEEDED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
}

export enum PaymentMethod {
  CASH = 'CASH',
  STRIPE = 'STRIPE',
  CARD = 'CARD',
}

@Schema({ timestamps: true })
export class Payment {
  @Prop({ type: Types.ObjectId, ref: 'User', required: false, index: true })
  userId?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Booking', required: false, index: true })
  bookingId?: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  paymentIntentId: string;

  @Prop({ type: String, required: false })
  stripeCustomerId?: string;

  @Prop({ type: Number, required: true })
  amount: number; // Amount in base currency unit (e.g., 1499 for €1499.00)

  @Prop({ type: String, required: true, default: 'eur' })
  currency: string;

  @Prop({ type: String, enum: PaymentStatus, default: PaymentStatus.PENDING, index: true })
  status: PaymentStatus;

  @Prop({ type: String, enum: PaymentMethod, required: true })
  paymentMethod: PaymentMethod;

  @Prop({ type: String, required: false })
  customerEmail?: string;

  @Prop({ type: String, required: false })
  customerName?: string;

  @Prop({ type: String, required: false })
  customerPhone?: string;

  @Prop({ type: Object, required: false })
  metadata?: Record<string, any>;

  @Prop({ type: String, required: false })
  failureReason?: string;

  @Prop({ type: Date, required: false })
  paidAt?: Date;

  @Prop({ type: Date, required: false })
  refundedAt?: Date;

  @Prop({ type: String, required: false })
  refundId?: string;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);

// Create indexes for efficient queries
PaymentSchema.index({ userId: 1, createdAt: -1 });
PaymentSchema.index({ bookingId: 1 });
PaymentSchema.index({ paymentIntentId: 1 });
PaymentSchema.index({ status: 1, createdAt: -1 });
PaymentSchema.index({ paymentMethod: 1 });

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type BookingDocument = Booking & Document;

export enum BookingStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
}

export enum PaymentMethod {
  CASH = 'CASH',
  STRIPE = 'STRIPE',
}

@Schema({ timestamps: true })
export class Booking {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Service', required: true, index: true })
  serviceId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'ProviderRegistration', required: true, index: true })
  providerId: Types.ObjectId;

  @Prop({ type: Date, required: true })
  bookingDate: Date;

  @Prop({ type: String, required: true })
  bookingTime: string;

  @Prop({ type: String, required: true })
  customerName: string;

  @Prop({ type: String, required: true })
  customerPhone: string;

  @Prop({ type: String, required: true })
  customerEmail: string;

  @Prop({ type: String, required: true })
  customerAddress: string;

  @Prop({ type: String, enum: BookingStatus, default: BookingStatus.PENDING, index: true })
  status: BookingStatus;

  @Prop({ type: Number, required: true })
  amount: number;

  @Prop({ type: String, required: false })
  bookingId?: string; // Auto-generated booking ID like B001, B002, etc.

  @Prop({ type: String, enum: PaymentStatus, default: PaymentStatus.PENDING })
  paymentStatus?: PaymentStatus;

  @Prop({ type: String, enum: PaymentMethod, default: PaymentMethod.CASH })
  paymentMethod?: PaymentMethod;

  @Prop({ type: String, required: false })
  paymentIntentId?: string; // Stripe payment intent ID

  @Prop({ type: String, required: false })
  stripeCustomerId?: string; // Stripe customer ID
}

export const BookingSchema = SchemaFactory.createForClass(Booking);

// Create index for efficient queries
BookingSchema.index({ userId: 1, bookingDate: -1 });
BookingSchema.index({ providerId: 1, status: 1 });
BookingSchema.index({ serviceId: 1 });

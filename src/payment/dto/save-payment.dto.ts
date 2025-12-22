import { IsString, IsNotEmpty, IsNumber, IsOptional, IsEnum, IsObject } from 'class-validator';
import { PaymentStatus, PaymentMethod } from '../schemas/payment.schema';

export class SavePaymentDto {
  @IsString({ message: 'paymentIntentId must be a string' })
  @IsNotEmpty({ message: 'paymentIntentId is required' })
  paymentIntentId: string;

  @IsNumber({}, { message: 'amount must be a number' })
  @IsNotEmpty({ message: 'amount is required' })
  amount: number;

  @IsString({ message: 'currency must be a string' })
  @IsNotEmpty({ message: 'currency is required' })
  currency: string;

  @IsEnum(PaymentMethod, { message: 'paymentMethod must be a valid PaymentMethod' })
  @IsNotEmpty({ message: 'paymentMethod is required' })
  paymentMethod: PaymentMethod;

  @IsEnum(PaymentStatus, { message: 'status must be a valid PaymentStatus' })
  @IsOptional()
  status?: PaymentStatus;

  @IsString({ message: 'userId must be a string' })
  @IsOptional()
  userId?: string;

  @IsString({ message: 'bookingId must be a string' })
  @IsOptional()
  bookingId?: string;

  @IsString({ message: 'customerEmail must be a string' })
  @IsOptional()
  customerEmail?: string;

  @IsString({ message: 'customerName must be a string' })
  @IsOptional()
  customerName?: string;

  @IsString({ message: 'customerPhone must be a string' })
  @IsOptional()
  customerPhone?: string;

  @IsString({ message: 'stripeCustomerId must be a string' })
  @IsOptional()
  stripeCustomerId?: string;

  @IsObject({ message: 'metadata must be an object' })
  @IsOptional()
  metadata?: Record<string, any>;
}

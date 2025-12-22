import {
  IsMongoId,
  IsNotEmpty,
  IsString,
  IsNumber,
  IsDateString,
  IsEmail,
  IsOptional,
  Matches,
} from 'class-validator';

export class CreateBookingDto {
  @IsMongoId({ message: 'serviceId must be a valid MongoDB ObjectId' })
  @IsNotEmpty({ message: 'serviceId is required' })
  serviceId: string;

  @IsMongoId({ message: 'providerId must be a valid MongoDB ObjectId' })
  @IsNotEmpty({ message: 'providerId is required' })
  providerId: string;

  @IsDateString({}, { message: 'bookingDate must be a valid date' })
  @IsNotEmpty({ message: 'bookingDate is required' })
  bookingDate: string;

  @IsString({ message: 'bookingTime must be a string' })
  @IsNotEmpty({ message: 'bookingTime is required' })
  bookingTime: string;

  @IsString({ message: 'customerName must be a string' })
  @IsNotEmpty({ message: 'customerName is required' })
  customerName: string;

  @IsString({ message: 'customerPhone must be a string' })
  @IsNotEmpty({ message: 'customerPhone is required' })
  @Matches(/^[0-9]+$/, { message: 'customerPhone must contain only numbers' })
  customerPhone: string;

  @IsEmail({}, { message: 'customerEmail must be a valid email' })
  @IsNotEmpty({ message: 'customerEmail is required' })
  customerEmail: string;

  @IsString({ message: 'customerAddress must be a string' })
  @IsNotEmpty({ message: 'customerAddress is required' })
  customerAddress: string;

  @IsNumber({}, { message: 'amount must be a number' })
  @IsNotEmpty({ message: 'amount is required' })
  amount: number;

  @IsString({ message: 'paymentIntentId must be a string' })
  @IsOptional()
  paymentIntentId?: string;

  @IsString({ message: 'paymentMethod must be a string' })
  @IsOptional()
  paymentMethod?: string;
}

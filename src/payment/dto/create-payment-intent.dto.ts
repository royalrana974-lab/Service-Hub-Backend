import { IsNumber, IsNotEmpty, IsString, IsOptional, Min } from 'class-validator';

export class CreatePaymentIntentDto {
  @IsNumber({}, { message: 'amount must be a number' })
  @IsNotEmpty({ message: 'amount is required' })
  @Min(0.01, { message: 'amount must be at least 0.01' })
  amount: number;

  @IsString({ message: 'currency must be a string' })
  @IsOptional()
  currency?: string;

  @IsString({ message: 'bookingId must be a string' })
  @IsOptional()
  bookingId?: string;

  @IsString({ message: 'customerEmail must be a string' })
  @IsOptional()
  customerEmail?: string;

  @IsString({ message: 'customerName must be a string' })
  @IsOptional()
  customerName?: string;
}

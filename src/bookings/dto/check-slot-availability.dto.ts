import { IsMongoId, IsNotEmpty, IsString, IsDateString } from 'class-validator';

export class CheckSlotAvailabilityDto {
  @IsMongoId({ message: 'providerId must be a valid MongoDB ObjectId' })
  @IsNotEmpty({ message: 'providerId is required' })
  providerId: string;

  @IsDateString({}, { message: 'bookingDate must be a valid date' })
  @IsNotEmpty({ message: 'bookingDate is required' })
  bookingDate: string;

  @IsString({ message: 'bookingTime must be a string' })
  @IsNotEmpty({ message: 'bookingTime is required' })
  bookingTime: string;
}

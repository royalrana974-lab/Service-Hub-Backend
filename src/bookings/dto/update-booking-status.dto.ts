import { IsEnum, IsNotEmpty } from 'class-validator';
import { BookingStatus } from '../schemas/booking.schema';

export class UpdateBookingStatusDto {
  @IsEnum(BookingStatus, { message: 'status must be a valid BookingStatus' })
  @IsNotEmpty({ message: 'status is required' })
  status: BookingStatus;
}

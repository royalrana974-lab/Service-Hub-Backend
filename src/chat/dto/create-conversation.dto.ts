import { IsString, IsNotEmpty, IsOptional, IsMongoId } from 'class-validator';

export class CreateConversationDto {
  @IsMongoId()
  @IsNotEmpty()
  providerId: string;

  @IsMongoId()
  @IsOptional()
  serviceId?: string;

  @IsMongoId()
  @IsOptional()
  bookingId?: string;
}


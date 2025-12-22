import { IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';

export class CreateServiceReviewDto {
  @IsMongoId({ message: 'serviceId must be a valid MongoDB ObjectId' })
  @IsNotEmpty({ message: 'serviceId is required' })
  serviceId: string;

  // userId is NOT in DTO - it comes from JWT token in the controller
  // This prevents validation errors when userId is not sent in request body

  @IsNumber({}, { message: 'rating must be a number' })
  @Min(1, { message: 'rating must be at least 1' })
  @Max(5, { message: 'rating must be at most 5' })
  rating: number;

  @IsOptional()
  @IsString({ message: 'review must be a string' })
  review?: string;
}

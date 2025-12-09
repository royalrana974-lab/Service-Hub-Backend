import { IsString, IsNotEmpty, IsOptional, IsNumber, IsMongoId, Min, Max } from 'class-validator';

export class CreateServiceDto {
  @IsString({ message: 'name must be a string' })
  @IsNotEmpty({ message: 'name is required' })
  name: string;

  @IsMongoId({ message: 'categoryId must be a valid MongoDB ObjectId' })
  @IsNotEmpty({ message: 'categoryId is required' })
  categoryId: string;

  @IsOptional()
  @IsString({ message: 'description must be a string' })
  description?: string;

  @IsOptional()
  @IsString({ message: 'icon must be a string' })
  icon?: string;

  @IsOptional()
  @IsNumber({}, { message: 'price must be a number' })
  @Min(0, { message: 'price must be greater than or equal to 0' })
  price?: number;

  @IsOptional()
  @IsNumber({}, { message: 'rating must be a number' })
  @Min(0, { message: 'rating must be greater than or equal to 0' })
  @Max(5, { message: 'rating must be less than or equal to 5' })
  rating?: number;

  @IsOptional()
  @IsString({ message: 'duration must be a string' })
  duration?: string;

  @IsOptional()
  @IsNumber({}, { message: 'reviewsCount must be a number' })
  @Min(0, { message: 'reviewsCount must be greater than or equal to 0' })
  reviewsCount?: number;
}


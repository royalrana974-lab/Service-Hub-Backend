import { IsString, IsNotEmpty, IsArray, IsMongoId } from 'class-validator';

export class Step2BusinessInfoDto {
  @IsString({ message: 'Business name must be a string' })
  @IsNotEmpty({ message: 'Business name is required' })
  businessName: string;

  @IsString({ message: 'Address must be a string' })
  @IsNotEmpty({ message: 'Address is required' })
  address: string;

  @IsString({ message: 'Years of experience must be a string' })
  @IsNotEmpty({ message: 'Years of experience is required' })
  yearsOfExperience: string;

  @IsArray({ message: 'Selected services must be an array' })
  @IsMongoId({ each: true, message: 'Each service must be a valid MongoDB ObjectId' })
  @IsNotEmpty({ message: 'At least one service must be selected' })
  selectedServices: string[];
}

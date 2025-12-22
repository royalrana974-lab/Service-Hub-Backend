import { IsArray, IsOptional, IsString, IsUrl, MaxLength } from 'class-validator';

export class Step3DocumentsDto {
  @IsOptional()
  @IsUrl({}, { message: 'ID proof must be a valid URL' })
  @MaxLength(500, { message: 'ID proof URL must not exceed 500 characters' })
  idProof?: string;

  @IsOptional()
  @IsUrl({}, { message: 'Business license must be a valid URL' })
  @MaxLength(500, { message: 'Business license URL must not exceed 500 characters' })
  businessLicense?: string;

  @IsOptional()
  @IsUrl({}, { message: 'Tax ID must be a valid URL' })
  @MaxLength(500, { message: 'Tax ID URL must not exceed 500 characters' })
  taxId?: string;

  @IsOptional()
  @IsArray({ message: 'Other documents must be an array' })
  @IsUrl({}, { each: true, message: 'Each other document must be a valid URL' })
  @MaxLength(500, { each: true, message: 'Each document URL must not exceed 500 characters' })
  otherDocuments?: string[];
}

import { IsArray, IsEnum, IsNotEmpty, IsNumber, IsString } from 'class-validator';
import { ServiceType } from 'src/enums/service-type';

export class CreateServicesDto {
  @IsString()
  @IsNotEmpty()
  businessName: string;

  @IsString()
  @IsNotEmpty()
  address: string;

  @IsNumber()
  yearsOfExperience: number;

  @IsArray()
  @IsEnum(ServiceType, { each: true })
  serviceTypes: ServiceType[];
}

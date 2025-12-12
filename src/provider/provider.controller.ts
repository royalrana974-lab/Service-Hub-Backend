import { Body, Controller, Query, Post, InternalServerErrorException } from '@nestjs/common';
import { ProviderService } from './provider.service';
import { CreateProviderDto } from './dto/create-provider.dto';
import { CreateServicesDto } from './dto/create-services.dto';

@Controller('provider')
export class ProviderController {
  constructor(private providerService: ProviderService) {}

  @Post('signup')
  signupProvider(@Body() dto: CreateProviderDto) {
    return this.providerService.signup(dto);
  }

  @Post('addBusiness')
  async addService(@Body() dto: CreateServicesDto, @Query('id') id: string) {
    await this.providerService.addBusinessDetail(dto, id);
    await this.providerService.addServices(dto, id);

    return { message: 'Business details added successfully' };
  }
}

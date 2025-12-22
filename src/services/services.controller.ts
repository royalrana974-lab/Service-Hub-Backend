import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { ServicesService } from './services.service';
import { CreateServiceDto } from './dto/create-service.dto';

@Controller('services')
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateServiceDto) {
    return this.servicesService.create(dto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async findAll() {
    return this.servicesService.findAll();
  }

  @Get('stats/public')
  @HttpCode(HttpStatus.OK)
  async getPublicStats() {
    return this.servicesService.getPublicStats();
  }

  @Get('stats/partner')
  @HttpCode(HttpStatus.OK)
  async getPartnerStats() {
    return this.servicesService.getPartnerStats();
  }

  @Get('category/:categoryId')
  @HttpCode(HttpStatus.OK)
  async findByCategoryId(@Param('categoryId') categoryId: string) {
    return this.servicesService.findByCategoryId(categoryId);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findById(@Param('id') id: string) {
    return this.servicesService.findById(id);
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async update(@Param('id') id: string, @Body() dto: Partial<CreateServiceDto>) {
    return this.servicesService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@Param('id') id: string) {
    await this.servicesService.delete(id);
    return { message: 'Service deleted successfully' };
  }
}

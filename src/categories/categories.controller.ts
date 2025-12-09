import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';

@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateCategoryDto) {
    return this.categoriesService.create(dto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async findAll() {
    return this.categoriesService.findAll();
  }

  @Get('ref/:refId')
  @HttpCode(HttpStatus.OK)
  async findByRefId(@Param('refId') refId: string) {
    return this.categoriesService.findByRefId(refId);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findById(@Param('id') id: string) {
    return this.categoriesService.findById(id);
  }

  @Post('seed')
  @HttpCode(HttpStatus.OK)
  async seedDefaults() {
    return this.categoriesService.seedDefaults();
  }
}


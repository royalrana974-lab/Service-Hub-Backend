import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Request,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ServiceReviewsService } from './service-reviews.service';
import { CreateServiceReviewDto } from './dto/create-service-review.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('service-reviews')
export class ServiceReviewsController {
  constructor(private readonly serviceReviewsService: ServiceReviewsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateServiceReviewDto, @Request() req: any) {
    // Get userId from JWT token (user object is returned by JwtStrategy)
    const user = req.user;
    if (!user || (!user._id && !user.id)) {
      throw new UnauthorizedException('User not authenticated');
    }
    const userId = (user._id || user.id).toString();

    // Pass userId as separate parameter (not in DTO to avoid validation errors)
    return this.serviceReviewsService.create(dto, userId);
  }

  @Get('service/:serviceId')
  @HttpCode(HttpStatus.OK)
  async getByService(@Param('serviceId') serviceId: string) {
    return this.serviceReviewsService.findByServiceId(serviceId);
  }

  @Get('user/:userId')
  @HttpCode(HttpStatus.OK)
  async getByUser(@Param('userId') userId: string) {
    return this.serviceReviewsService.findByUserId(userId);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async getById(@Param('id') id: string) {
    return this.serviceReviewsService.findById(id);
  }
}

import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Put,
  UseGuards,
  Request,
  UnauthorizedException,
  Param,
} from '@nestjs/common';
import { ProviderRegistrationService } from './provider-registration.service';
import { Step1ProviderInfoDto } from './dto/step1-provider-info.dto';
import { Step2BusinessInfoDto } from './dto/step2-business-info.dto';
import { Step3DocumentsDto } from './dto/step3-documents.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Step1ProviderLoginDto } from './dto/step1-provider-login.dto';

@Controller('provider-registration')
export class ProviderRegistrationController {
  constructor(private readonly providerRegistrationService: ProviderRegistrationService) {}

  // Step 1: Create Provider Account
  @Post('step1')
  @HttpCode(HttpStatus.CREATED)
  async step1ProviderInfo(@Body() dto: Step1ProviderInfoDto) {
    return this.providerRegistrationService.step1ProviderInfo(dto);
  }

  // Step 1: Login Provider
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: Step1ProviderLoginDto) {
    return this.providerRegistrationService.loginProvider(dto.email, dto.password);
  }

  // Step 2: Update Business Information
  @Put('step2')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async step2BusinessInfo(@Body() dto: Step2BusinessInfoDto, @Request() req: any) {
    const user = req.user;
    if (!user) {
      throw new UnauthorizedException('User not authenticated');
    }
    
    // Handle both _id and id formats, and convert ObjectId to string
    const userId = user._id ? (user._id.toString ? user._id.toString() : String(user._id)) : 
                    (user.id ? (user.id.toString ? user.id.toString() : String(user.id)) : null);
    
    if (!userId) {
      console.error('Step2: User ID not found in request. User object:', JSON.stringify(user, null, 2));
      throw new UnauthorizedException('User ID not found in token');
    }
    
    console.log(`Step2: Processing business info for userId: ${userId}`);
    return this.providerRegistrationService.step2BusinessInfo(userId, dto);
  }

  // Step 3: Update Documents
  @Put('step3')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async step3Documents(@Body() dto: Step3DocumentsDto, @Request() req: any) {
    const user = req.user;
    if (!user) {
      throw new UnauthorizedException('User not authenticated');
    }
    
    // Handle both _id and id formats, and convert ObjectId to string
    const userId = user._id ? (user._id.toString ? user._id.toString() : String(user._id)) : 
                    (user.id ? (user.id.toString ? user.id.toString() : String(user.id)) : null);
    
    if (!userId) {
      console.error('Step3: User ID not found in request. User object:', JSON.stringify(user, null, 2));
      throw new UnauthorizedException('User ID not found in token');
    }
    
    console.log(`Step3: Processing documents for userId: ${userId}`);
    return this.providerRegistrationService.step3Documents(userId, dto);
  }

  // Get current provider registration status
  @Get('me')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async getCurrentProvider(@Request() req: any) {
    const user = req.user;
    if (!user) {
      throw new UnauthorizedException('User not authenticated');
    }
    
    // Handle both _id and id formats, and convert ObjectId to string
    const userId = user._id ? (user._id.toString ? user._id.toString() : String(user._id)) : 
                    (user.id ? (user.id.toString ? user.id.toString() : String(user.id)) : null);
    
    if (!userId) {
      console.error('GetMe: User ID not found in request. User object:', JSON.stringify(user, null, 2));
      throw new UnauthorizedException('User ID not found in token');
    }
    
    return this.providerRegistrationService.getProviderRegistrationByUserId(userId);
  }

  // Get providers by category ID (public endpoint)
  @Get('category/:categoryId')
  @HttpCode(HttpStatus.OK)
  async getProvidersByCategory(@Param('categoryId') categoryId: string) {
    return this.providerRegistrationService.getProvidersByCategory(categoryId);
  }

  // Get all providers (admin endpoint)
  @Get('all')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async getAllProviders() {
    return this.providerRegistrationService.getAllProviders();
  }

  // Update provider status (admin endpoint)
  @Put(':providerId/status')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async updateProviderStatus(
    @Param('providerId') providerId: string,
    @Body() body: { status: string; rejectionReason?: string },
  ) {
    return this.providerRegistrationService.updateProviderStatus(
      providerId,
      body.status as any,
      body.rejectionReason,
    );
  }

  // Update provider information (admin endpoint)
  @Put(':providerId')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async updateProvider(
    @Param('providerId') providerId: string,
    @Body() updateData: {
      businessName?: string;
      email?: string;
      phoneNumber?: string;
      firstName?: string;
      lastName?: string;
      address?: string;
      yearsOfExperience?: string;
    },
  ) {
    return this.providerRegistrationService.updateProvider(providerId, updateData);
  }
}

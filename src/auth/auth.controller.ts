/**
 * Authentication controller
 * Handles all authentication-related endpoints including:
 * - Phone number OTP authentication (send, verify, get for testing)
 * - Email/password authentication (register, login)
 * - Google OAuth authentication
 */
import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Get,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { EmailRegisterDto } from './dto/email-register.dto';
import { EmailLoginDto } from './dto/email-login.dto';
import { AuthGuard } from '@nestjs/passport';
import { Request, Response } from 'express';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  /**
   * Send OTP to phone number via SMS
   * POST /auth/phone/send-otp
   */
  @Post('phone/send-otp')
  @HttpCode(HttpStatus.OK)
  async sendOtp(@Body() dto: SendOtpDto) {
    return this.authService.sendOtp(dto);
  }

  /**
   * Get OTP for testing purposes (development only)
   * POST /auth/phone/get-otp
   * Returns the latest OTP code for a phone number without sending SMS
   */
  @Post('phone/get-otp')
  @HttpCode(HttpStatus.OK)
  async getOtp(@Body() dto: { phoneNumber: string }) {
    return this.authService.getOtpForTesting(dto.phoneNumber);
  }

  /**
   * Verify OTP code and authenticate user
   * POST /auth/phone/verify-otp
   * Creates user if doesn't exist, verifies phone, and returns JWT token
   */
  @Post('phone/verify-otp')
  @HttpCode(HttpStatus.OK)
  async verifyOtp(@Body() dto: VerifyOtpDto) {
    return this.authService.verifyOtp(dto);
  }

  /**
   * Register user with email and password
   * POST /auth/email/register
   * Creates new user account and returns JWT token
   */
  @Post('email/register')
  @HttpCode(HttpStatus.CREATED)
  async emailRegister(@Body() dto: EmailRegisterDto) {
    return this.authService.emailRegister(dto);
  }

  /**
   * Login user with email and password
   * POST /auth/email/login
   * Validates credentials and returns JWT token
   */
  @Post('email/login')
  @HttpCode(HttpStatus.OK)
  async emailLogin(@Body() dto: EmailLoginDto) {
    return this.authService.emailLogin(dto);
  }

  /**
   * Send email verification OTP
   * POST /auth/email/send-verification
   * Sends verification email with OTP code
   */
  @Post('email/send-verification')
  @HttpCode(HttpStatus.OK)
  async sendEmailVerification(@Body() dto: { email: string }) {
    return this.authService.sendEmailVerification(dto.email);
  }

  /**
   * Verify email with OTP
   * POST /auth/email/verify
   * Verifies email address using OTP code
   */
  @Post('email/verify')
  @HttpCode(HttpStatus.OK)
  async verifyEmail(@Body() dto: { email: string; otp: string }) {
    return this.authService.verifyEmail(dto.email, dto.otp);
  }

  /**
   * Initiate Google OAuth flow
   * GET /auth/google
   * Redirects to Google OAuth consent screen
   */
  @Get('google')
  @UseGuards(AuthGuard('google'))
  async googleAuth() {
    // Guard redirects to Google
  }

  /**
   * Google OAuth callback
   * GET /auth/google/callback
   * Handles Google OAuth callback and redirects to frontend with token
   */
  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleAuthCallback(@Req() req: any, @Res() res: Response) {
    try {
      const googleUser = req.user;

      if (!googleUser) {
        return res.redirect(
          `${process.env.FRONTEND_URL || 'http://localhost:3002'}/login?error=Authentication failed`,
        );
      }

      // Authenticate user and get token
      const result = await this.authService.googleLogin(googleUser);

      // Redirect to frontend with token and user data
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3002';
      const token = encodeURIComponent(result.access_token);
      const user = encodeURIComponent(JSON.stringify(result.user));

      return res.redirect(`${frontendUrl}/login?token=${token}&user=${user}`);
    } catch (error: any) {
      console.error('Google OAuth callback error:', error);
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3002';
      return res.redirect(
        `${frontendUrl}/login?error=${encodeURIComponent(error.message || 'Authentication failed')}`,
      );
    }
  }
}

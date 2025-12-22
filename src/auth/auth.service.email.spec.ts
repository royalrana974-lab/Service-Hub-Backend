/**
 * Unit tests for Auth Service - Email authentication methods
 * Tests emailRegister and emailLogin methods
 */
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { EmailRegisterDto } from './dto/email-register.dto';
import { EmailLoginDto } from './dto/email-login.dto';
import {
  createTestModule,
  mockUserService,
  mockOtpService,
  mockJwtService,
  mockEmailService,
  mockConfigService,
  resetMocks,
} from './auth.service.test-setup';
import { AuthMethod } from '../user/schemas/user.schema';

describe('AuthService - Email Authentication', () => {
  let service: AuthService;

  beforeEach(async () => {
    resetMocks();
    const module = await createTestModule();
    service = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('emailRegister', () => {
    const dto: EmailRegisterDto = {
      email: 'test@example.com',
      password: 'password123',
      confirmPassword: 'password123',
      fullName: 'John Doe',
    };

    it('should register a new user with email', async () => {
      const mockUser = {
        _id: '507f1f77bcf86cd799439020',
        email: dto.email,
        firstName: 'John',
        lastName: 'Doe',
        role: 'customer',
        isEmailVerified: false,
      };
      const accessToken = 'jwt-token';

      mockUserService.findByEmail.mockResolvedValue(null);
      mockUserService.createUser.mockResolvedValue(mockUser);
      mockEmailService.sendRegistrationSuccessEmail.mockResolvedValue(undefined);
      mockOtpService.createOtp.mockResolvedValue('123456');
      mockEmailService.sendVerificationEmail.mockResolvedValue(undefined);
      mockJwtService.sign.mockReturnValue(accessToken);

      const result = await service.emailRegister(dto);

      expect(result.access_token).toBe(accessToken);
      expect(result.user.email).toBe(dto.email);
      expect(mockUserService.createUser).toHaveBeenCalledWith({
        email: dto.email,
        password: dto.password,
        authMethod: AuthMethod.EMAIL,
        firstName: 'John',
        lastName: 'Doe',
      });
      expect(mockEmailService.sendRegistrationSuccessEmail).toHaveBeenCalled();
      expect(mockEmailService.sendVerificationEmail).toHaveBeenCalled();
    });

    it('should throw ConflictException if passwords do not match', async () => {
      const invalidDto = {
        ...dto,
        confirmPassword: 'differentpassword',
      };

      await expect(service.emailRegister(invalidDto)).rejects.toThrow(ConflictException);
    });

    it('should throw ConflictException if user already exists', async () => {
      const existingUser = {
        _id: '507f1f77bcf86cd799439020',
        email: dto.email,
      };

      mockUserService.findByEmail.mockResolvedValue(existingUser);

      await expect(service.emailRegister(dto)).rejects.toThrow(ConflictException);
    });

    it('should handle single name (no last name)', async () => {
      const singleNameDto = {
        ...dto,
        fullName: 'John',
      };
      const mockUser = {
        _id: '507f1f77bcf86cd799439020',
        email: dto.email,
        firstName: 'John',
        lastName: '',
        role: 'customer',
        isEmailVerified: false,
      };

      mockUserService.findByEmail.mockResolvedValue(null);
      mockUserService.createUser.mockResolvedValue(mockUser);
      mockEmailService.sendRegistrationSuccessEmail.mockResolvedValue(undefined);
      mockOtpService.createOtp.mockResolvedValue('123456');
      mockEmailService.sendVerificationEmail.mockResolvedValue(undefined);
      mockJwtService.sign.mockReturnValue('jwt-token');

      await service.emailRegister(singleNameDto);

      expect(mockUserService.createUser).toHaveBeenCalledWith({
        email: dto.email,
        password: dto.password,
        authMethod: AuthMethod.EMAIL,
        firstName: 'John',
        lastName: '',
      });
    });
  });

  describe('emailLogin', () => {
    const dto: EmailLoginDto = {
      email: 'test@example.com',
      password: 'password123',
    };

    it('should login user with valid credentials', async () => {
      const mockUser = {
        _id: '507f1f77bcf86cd799439020',
        email: dto.email,
        firstName: 'John',
        lastName: 'Doe',
        role: 'customer',
        isEmailVerified: true,
        password: 'hashedPassword',
      };
      const accessToken = 'jwt-token';

      mockUserService.findByEmail.mockResolvedValue(mockUser);
      mockUserService.comparePassword.mockResolvedValue(true);
      mockJwtService.sign.mockReturnValue(accessToken);

      const result = await service.emailLogin(dto);

      expect(result.access_token).toBe(accessToken);
      expect(result.user.email).toBe(dto.email);
      expect(mockUserService.comparePassword).toHaveBeenCalledWith(mockUser, dto.password);
    });

    it('should throw UnauthorizedException if user not found', async () => {
      mockUserService.findByEmail.mockResolvedValue(null);

      await expect(service.emailLogin(dto)).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException if password is invalid', async () => {
      const mockUser = {
        _id: '507f1f77bcf86cd799439020',
        email: dto.email,
        password: 'hashedPassword',
      };

      mockUserService.findByEmail.mockResolvedValue(mockUser);
      mockUserService.comparePassword.mockResolvedValue(false);

      await expect(service.emailLogin(dto)).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('sendEmailVerification', () => {
    it('should send email verification OTP', async () => {
      const email = 'test@example.com';
      const mockUser = {
        _id: '507f1f77bcf86cd799439020',
        email,
        firstName: 'John',
        isEmailVerified: false,
      };
      const otp = '123456';

      mockUserService.findByEmail.mockResolvedValue(mockUser);
      mockOtpService.createOtp.mockResolvedValue(otp);
      mockEmailService.sendVerificationEmail.mockResolvedValue(undefined);
      mockConfigService.get.mockReturnValue('development');

      const result = await service.sendEmailVerification(email);

      expect(result.message).toBe('Verification email sent successfully');
      expect(result.otp).toBe(otp);
      expect(mockEmailService.sendVerificationEmail).toHaveBeenCalled();
    });

    it('should return message if email already verified', async () => {
      const email = 'test@example.com';
      const mockUser = {
        _id: '507f1f77bcf86cd799439020',
        email,
        firstName: 'John',
        isEmailVerified: true,
      };

      mockUserService.findByEmail.mockResolvedValue(mockUser);

      const result = await service.sendEmailVerification(email);

      expect(result.message).toBe('Email is already verified');
    });

    it('should throw UnauthorizedException if user not found', async () => {
      const email = 'test@example.com';

      mockUserService.findByEmail.mockResolvedValue(null);

      await expect(service.sendEmailVerification(email)).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('verifyEmail', () => {
    it('should verify email with valid OTP', async () => {
      const email = 'test@example.com';
      const otp = '123456';
      const mockUser = {
        _id: '507f1f77bcf86cd799439020',
        email,
      };

      mockUserService.findByEmail.mockResolvedValue(mockUser);
      mockOtpService.verifyOtp.mockResolvedValue(true);
      mockUserService.verifyEmail.mockResolvedValue(undefined);

      const result = await service.verifyEmail(email, otp);

      expect(result.message).toBe('Email verified successfully');
      expect(mockOtpService.verifyOtp).toHaveBeenCalledWith(email, otp);
      expect(mockUserService.verifyEmail).toHaveBeenCalled();
    });

    it('should throw UnauthorizedException if user not found', async () => {
      const email = 'test@example.com';
      const otp = '123456';

      mockUserService.findByEmail.mockResolvedValue(null);

      await expect(service.verifyEmail(email, otp)).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException if OTP is invalid', async () => {
      const email = 'test@example.com';
      const otp = '123456';
      const mockUser = {
        _id: '507f1f77bcf86cd799439020',
        email,
      };

      mockUserService.findByEmail.mockResolvedValue(mockUser);
      mockOtpService.verifyOtp.mockResolvedValue(false);

      await expect(service.verifyEmail(email, otp)).rejects.toThrow(UnauthorizedException);
    });
  });
});

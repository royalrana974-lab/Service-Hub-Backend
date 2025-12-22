"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const auth_service_1 = require("./auth.service");
const auth_service_test_setup_1 = require("./auth.service.test-setup");
const user_schema_1 = require("../user/schemas/user.schema");
describe('AuthService - Email Authentication', () => {
    let service;
    beforeEach(async () => {
        (0, auth_service_test_setup_1.resetMocks)();
        const module = await (0, auth_service_test_setup_1.createTestModule)();
        service = module.get(auth_service_1.AuthService);
    });
    afterEach(() => {
        jest.clearAllMocks();
    });
    describe('emailRegister', () => {
        const dto = {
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
            auth_service_test_setup_1.mockUserService.findByEmail.mockResolvedValue(null);
            auth_service_test_setup_1.mockUserService.createUser.mockResolvedValue(mockUser);
            auth_service_test_setup_1.mockEmailService.sendRegistrationSuccessEmail.mockResolvedValue(undefined);
            auth_service_test_setup_1.mockOtpService.createOtp.mockResolvedValue('123456');
            auth_service_test_setup_1.mockEmailService.sendVerificationEmail.mockResolvedValue(undefined);
            auth_service_test_setup_1.mockJwtService.sign.mockReturnValue(accessToken);
            const result = await service.emailRegister(dto);
            expect(result.access_token).toBe(accessToken);
            expect(result.user.email).toBe(dto.email);
            expect(auth_service_test_setup_1.mockUserService.createUser).toHaveBeenCalledWith({
                email: dto.email,
                password: dto.password,
                authMethod: user_schema_1.AuthMethod.EMAIL,
                firstName: 'John',
                lastName: 'Doe',
            });
            expect(auth_service_test_setup_1.mockEmailService.sendRegistrationSuccessEmail).toHaveBeenCalled();
            expect(auth_service_test_setup_1.mockEmailService.sendVerificationEmail).toHaveBeenCalled();
        });
        it('should throw ConflictException if passwords do not match', async () => {
            const invalidDto = {
                ...dto,
                confirmPassword: 'differentpassword',
            };
            await expect(service.emailRegister(invalidDto)).rejects.toThrow(common_1.ConflictException);
        });
        it('should throw ConflictException if user already exists', async () => {
            const existingUser = {
                _id: '507f1f77bcf86cd799439020',
                email: dto.email,
            };
            auth_service_test_setup_1.mockUserService.findByEmail.mockResolvedValue(existingUser);
            await expect(service.emailRegister(dto)).rejects.toThrow(common_1.ConflictException);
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
            auth_service_test_setup_1.mockUserService.findByEmail.mockResolvedValue(null);
            auth_service_test_setup_1.mockUserService.createUser.mockResolvedValue(mockUser);
            auth_service_test_setup_1.mockEmailService.sendRegistrationSuccessEmail.mockResolvedValue(undefined);
            auth_service_test_setup_1.mockOtpService.createOtp.mockResolvedValue('123456');
            auth_service_test_setup_1.mockEmailService.sendVerificationEmail.mockResolvedValue(undefined);
            auth_service_test_setup_1.mockJwtService.sign.mockReturnValue('jwt-token');
            await service.emailRegister(singleNameDto);
            expect(auth_service_test_setup_1.mockUserService.createUser).toHaveBeenCalledWith({
                email: dto.email,
                password: dto.password,
                authMethod: user_schema_1.AuthMethod.EMAIL,
                firstName: 'John',
                lastName: '',
            });
        });
    });
    describe('emailLogin', () => {
        const dto = {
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
            auth_service_test_setup_1.mockUserService.findByEmail.mockResolvedValue(mockUser);
            auth_service_test_setup_1.mockUserService.comparePassword.mockResolvedValue(true);
            auth_service_test_setup_1.mockJwtService.sign.mockReturnValue(accessToken);
            const result = await service.emailLogin(dto);
            expect(result.access_token).toBe(accessToken);
            expect(result.user.email).toBe(dto.email);
            expect(auth_service_test_setup_1.mockUserService.comparePassword).toHaveBeenCalledWith(mockUser, dto.password);
        });
        it('should throw UnauthorizedException if user not found', async () => {
            auth_service_test_setup_1.mockUserService.findByEmail.mockResolvedValue(null);
            await expect(service.emailLogin(dto)).rejects.toThrow(common_1.UnauthorizedException);
        });
        it('should throw UnauthorizedException if password is invalid', async () => {
            const mockUser = {
                _id: '507f1f77bcf86cd799439020',
                email: dto.email,
                password: 'hashedPassword',
            };
            auth_service_test_setup_1.mockUserService.findByEmail.mockResolvedValue(mockUser);
            auth_service_test_setup_1.mockUserService.comparePassword.mockResolvedValue(false);
            await expect(service.emailLogin(dto)).rejects.toThrow(common_1.UnauthorizedException);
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
            auth_service_test_setup_1.mockUserService.findByEmail.mockResolvedValue(mockUser);
            auth_service_test_setup_1.mockOtpService.createOtp.mockResolvedValue(otp);
            auth_service_test_setup_1.mockEmailService.sendVerificationEmail.mockResolvedValue(undefined);
            auth_service_test_setup_1.mockConfigService.get.mockReturnValue('development');
            const result = await service.sendEmailVerification(email);
            expect(result.message).toBe('Verification email sent successfully');
            expect(result.otp).toBe(otp);
            expect(auth_service_test_setup_1.mockEmailService.sendVerificationEmail).toHaveBeenCalled();
        });
        it('should return message if email already verified', async () => {
            const email = 'test@example.com';
            const mockUser = {
                _id: '507f1f77bcf86cd799439020',
                email,
                firstName: 'John',
                isEmailVerified: true,
            };
            auth_service_test_setup_1.mockUserService.findByEmail.mockResolvedValue(mockUser);
            const result = await service.sendEmailVerification(email);
            expect(result.message).toBe('Email is already verified');
        });
        it('should throw UnauthorizedException if user not found', async () => {
            const email = 'test@example.com';
            auth_service_test_setup_1.mockUserService.findByEmail.mockResolvedValue(null);
            await expect(service.sendEmailVerification(email)).rejects.toThrow(common_1.UnauthorizedException);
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
            auth_service_test_setup_1.mockUserService.findByEmail.mockResolvedValue(mockUser);
            auth_service_test_setup_1.mockOtpService.verifyOtp.mockResolvedValue(true);
            auth_service_test_setup_1.mockUserService.verifyEmail.mockResolvedValue(undefined);
            const result = await service.verifyEmail(email, otp);
            expect(result.message).toBe('Email verified successfully');
            expect(auth_service_test_setup_1.mockOtpService.verifyOtp).toHaveBeenCalledWith(email, otp);
            expect(auth_service_test_setup_1.mockUserService.verifyEmail).toHaveBeenCalled();
        });
        it('should throw UnauthorizedException if user not found', async () => {
            const email = 'test@example.com';
            const otp = '123456';
            auth_service_test_setup_1.mockUserService.findByEmail.mockResolvedValue(null);
            await expect(service.verifyEmail(email, otp)).rejects.toThrow(common_1.UnauthorizedException);
        });
        it('should throw UnauthorizedException if OTP is invalid', async () => {
            const email = 'test@example.com';
            const otp = '123456';
            const mockUser = {
                _id: '507f1f77bcf86cd799439020',
                email,
            };
            auth_service_test_setup_1.mockUserService.findByEmail.mockResolvedValue(mockUser);
            auth_service_test_setup_1.mockOtpService.verifyOtp.mockResolvedValue(false);
            await expect(service.verifyEmail(email, otp)).rejects.toThrow(common_1.UnauthorizedException);
        });
    });
});
//# sourceMappingURL=auth.service.email.spec.js.map
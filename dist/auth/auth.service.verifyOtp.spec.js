"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const auth_service_1 = require("./auth.service");
const auth_service_test_setup_1 = require("./auth.service.test-setup");
const user_schema_1 = require("../user/schemas/user.schema");
const auth_service_test_setup_2 = require("./auth.service.test-setup");
describe('AuthService - verifyOtp', () => {
    let service;
    beforeEach(async () => {
        (0, auth_service_test_setup_2.resetMocks)();
        const module = await (0, auth_service_test_setup_2.createTestModule)();
        service = module.get(auth_service_1.AuthService);
    });
    afterEach(() => {
        jest.clearAllMocks();
    });
    it('should verify OTP and return JWT token for existing user', async () => {
        const dto = {
            phoneNumber: '+1234567890',
            code: '123456',
        };
        const accessToken = 'jwt-token';
        auth_service_test_setup_2.mockOtpService.verifyOtp.mockResolvedValue(true);
        auth_service_test_setup_2.mockUserService.findByPhone.mockResolvedValue(auth_service_test_setup_1.mockUser);
        auth_service_test_setup_2.mockUserService.verifyPhone.mockResolvedValue(auth_service_test_setup_1.mockUser);
        auth_service_test_setup_2.mockJwtService.sign.mockReturnValue(accessToken);
        const result = await service.verifyOtp(dto);
        expect(result.access_token).toBe(accessToken);
        expect(result.user.phoneNumber).toBe(dto.phoneNumber);
        expect(auth_service_test_setup_2.mockOtpService.verifyOtp).toHaveBeenCalledWith(dto.phoneNumber, dto.code);
        expect(auth_service_test_setup_2.mockJwtService.sign).toHaveBeenCalled();
    });
    it('should create new user if not exists', async () => {
        const dto = {
            phoneNumber: '+1234567890',
            code: '123456',
        };
        const accessToken = 'jwt-token';
        const newUser = { ...auth_service_test_setup_1.mockUser, id: 'new-user-id' };
        auth_service_test_setup_2.mockOtpService.verifyOtp.mockResolvedValue(true);
        auth_service_test_setup_2.mockUserService.findByPhone.mockResolvedValue(null);
        auth_service_test_setup_2.mockUserService.createUser.mockResolvedValue(newUser);
        auth_service_test_setup_2.mockUserService.verifyPhone.mockResolvedValue(newUser);
        auth_service_test_setup_2.mockJwtService.sign.mockReturnValue(accessToken);
        const result = await service.verifyOtp(dto);
        expect(result.access_token).toBe(accessToken);
        expect(auth_service_test_setup_2.mockUserService.createUser).toHaveBeenCalledWith({
            phoneNumber: dto.phoneNumber,
            authMethod: user_schema_1.AuthMethod.PHONE,
        });
    });
    it('should throw UnauthorizedException for invalid OTP', async () => {
        const dto = {
            phoneNumber: '+1234567890',
            code: '999999',
        };
        auth_service_test_setup_2.mockOtpService.verifyOtp.mockResolvedValue(false);
        await expect(service.verifyOtp(dto)).rejects.toThrow(common_1.UnauthorizedException);
        expect(auth_service_test_setup_2.mockUserService.findByPhone).not.toHaveBeenCalled();
    });
    it('should verify phone if not already verified', async () => {
        const dto = {
            phoneNumber: '+1234567890',
            code: '123456',
        };
        const unverifiedUser = { ...auth_service_test_setup_1.mockUser, isPhoneVerified: false };
        const accessToken = 'jwt-token';
        auth_service_test_setup_2.mockOtpService.verifyOtp.mockResolvedValue(true);
        auth_service_test_setup_2.mockUserService.findByPhone.mockResolvedValue(unverifiedUser);
        auth_service_test_setup_2.mockUserService.verifyPhone.mockResolvedValue(unverifiedUser);
        auth_service_test_setup_2.mockJwtService.sign.mockReturnValue(accessToken);
        await service.verifyOtp(dto);
        expect(auth_service_test_setup_2.mockUserService.verifyPhone).toHaveBeenCalledWith(unverifiedUser.id);
    });
});
//# sourceMappingURL=auth.service.verifyOtp.spec.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const auth_service_1 = require("./auth.service");
const auth_service_test_setup_1 = require("./auth.service.test-setup");
describe('AuthService - getOtpForTesting', () => {
    let service;
    beforeEach(async () => {
        (0, auth_service_test_setup_1.resetMocks)();
        const module = await (0, auth_service_test_setup_1.createTestModule)();
        service = module.get(auth_service_1.AuthService);
    });
    afterEach(() => {
        jest.clearAllMocks();
    });
    it('should return OTP in development mode', async () => {
        const phoneNumber = '+1234567890';
        const otpCode = '123456';
        auth_service_test_setup_1.mockConfigService.get.mockReturnValue('development');
        auth_service_test_setup_1.mockOtpService.getLatestOtp.mockResolvedValue(otpCode);
        const result = await service.getOtpForTesting(phoneNumber);
        expect(result.otp).toBe(otpCode);
        expect(result.message).toBe('Latest OTP retrieved successfully');
    });
    it('should throw error in production mode', async () => {
        const phoneNumber = '+1234567890';
        auth_service_test_setup_1.mockConfigService.get.mockReturnValue('production');
        await expect(service.getOtpForTesting(phoneNumber)).rejects.toThrow('This endpoint is only available in development mode');
    });
    it('should return null if no OTP found', async () => {
        const phoneNumber = '+1234567890';
        auth_service_test_setup_1.mockConfigService.get.mockReturnValue('development');
        auth_service_test_setup_1.mockOtpService.getLatestOtp.mockResolvedValue(null);
        const result = await service.getOtpForTesting(phoneNumber);
        expect(result.otp).toBeNull();
        expect(result.message).toContain('No active OTP found');
    });
});
//# sourceMappingURL=auth.service.getOtp.spec.js.map
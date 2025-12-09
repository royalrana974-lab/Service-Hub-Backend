"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const auth_service_1 = require("./auth.service");
const auth_service_test_setup_1 = require("./auth.service.test-setup");
describe('AuthService - sendOtp', () => {
    let service;
    beforeEach(async () => {
        (0, auth_service_test_setup_1.resetMocks)();
        const module = await (0, auth_service_test_setup_1.createTestModule)();
        service = module.get(auth_service_1.AuthService);
    });
    afterEach(() => {
        jest.clearAllMocks();
    });
    describe('sendOtp', () => {
        it('should generate and return OTP when Twilio is not configured', async () => {
            const dto = { phoneNumber: '+1234567890' };
            const otpCode = '123456';
            auth_service_test_setup_1.mockOtpService.createOtp.mockResolvedValue(otpCode);
            auth_service_test_setup_1.mockConfigService.get.mockReturnValue('development');
            const result = await service.sendOtp(dto);
            expect(result.message).toContain('OTP sent successfully');
            expect(result.otp).toBe(otpCode);
            expect(auth_service_test_setup_1.mockOtpService.createOtp).toHaveBeenCalledWith(dto.phoneNumber);
        });
        it('should not return OTP in production mode', async () => {
            const dto = { phoneNumber: '+1234567890' };
            const otpCode = '123456';
            auth_service_test_setup_1.mockOtpService.createOtp.mockResolvedValue(otpCode);
            auth_service_test_setup_1.mockConfigService.get.mockReturnValue('production');
            const result = await service.sendOtp(dto);
            expect(result.otp).toBeUndefined();
        });
    });
});
//# sourceMappingURL=auth.service.sendOtp.spec.js.map
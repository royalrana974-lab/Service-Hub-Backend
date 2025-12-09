"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const auth_service_1 = require("./auth.service");
const auth_service_test_setup_1 = require("./auth.service.test-setup");
describe('AuthService - Twilio SMS (Part 2)', () => {
    let mockTwilioClient;
    beforeEach(() => {
        mockTwilioClient = (0, auth_service_test_setup_1.createMockTwilioClient)();
    });
    it('should handle Twilio error 21266 (same sender/recipient)', async () => {
        const dto = { phoneNumber: '+1234567890' };
        const otpCode = '123456';
        auth_service_test_setup_1.mockOtpService.createOtp.mockResolvedValue(otpCode);
        const mockConfig = {
            get: jest.fn().mockImplementation((key) => {
                if (key === 'TWILIO_ACCOUNT_SID')
                    return 'test-sid';
                if (key === 'TWILIO_AUTH_TOKEN')
                    return 'test-token';
                if (key === 'TWILIO_PHONE_NUMBER')
                    return '+1234567890';
                if (key === 'NODE_ENV')
                    return 'development';
                return undefined;
            }),
        };
        const twilioError = { code: 21266, message: 'Same sender/recipient' };
        mockTwilioClient.messages.create.mockRejectedValue(twilioError);
        auth_service_test_setup_1.twilio.mockReturnValue(mockTwilioClient);
        const module = await (0, auth_service_test_setup_1.createTwilioTestModule)(mockConfig);
        const service = module.get(auth_service_1.AuthService);
        service.twilioClient = mockTwilioClient;
        const result = await service.sendOtp(dto);
        expect(result.message).toContain('Sender and recipient cannot be the same');
        expect(result.otp).toBe(otpCode);
    });
    it('should handle generic Twilio errors', async () => {
        const dto = { phoneNumber: '+1234567890' };
        const otpCode = '123456';
        auth_service_test_setup_1.mockOtpService.createOtp.mockResolvedValue(otpCode);
        const mockConfig = {
            get: jest.fn().mockImplementation((key) => {
                if (key === 'TWILIO_ACCOUNT_SID')
                    return 'test-sid';
                if (key === 'TWILIO_AUTH_TOKEN')
                    return 'test-token';
                if (key === 'TWILIO_PHONE_NUMBER')
                    return '+1987654321';
                if (key === 'NODE_ENV')
                    return 'development';
                return undefined;
            }),
        };
        const twilioError = { code: 99999, message: 'Generic error' };
        mockTwilioClient.messages.create.mockRejectedValue(twilioError);
        auth_service_test_setup_1.twilio.mockReturnValue(mockTwilioClient);
        const module = await (0, auth_service_test_setup_1.createTwilioTestModule)(mockConfig);
        const service = module.get(auth_service_1.AuthService);
        service.twilioClient = mockTwilioClient;
        const result = await service.sendOtp(dto);
        expect(result.message).toContain('SMS failed');
        expect(result.otp).toBe(otpCode);
    });
    it('should handle missing Twilio configuration', async () => {
        const dto = { phoneNumber: '+1234567890' };
        const otpCode = '123456';
        auth_service_test_setup_1.mockOtpService.createOtp.mockResolvedValue(otpCode);
        auth_service_test_setup_1.mockConfigService.get.mockImplementation((key) => {
            if (key === 'TWILIO_ACCOUNT_SID')
                return 'test-sid';
            if (key === 'TWILIO_AUTH_TOKEN')
                return 'test-token';
            if (key === 'NODE_ENV')
                return 'development';
            return undefined;
        });
        const module = await (0, auth_service_test_setup_1.createTwilioTestModule)(auth_service_test_setup_1.mockConfigService);
        const service = module.get(auth_service_1.AuthService);
        mockTwilioClient.messages.create.mockRejectedValue(new Error('TWILIO_MESSAGING_SERVICE_SID or TWILIO_PHONE_NUMBER must be configured'));
        service.twilioClient = mockTwilioClient;
        const result = await service.sendOtp(dto);
        expect(result.otp).toBe(otpCode);
    });
    it('should not return OTP in production when Twilio succeeds', async () => {
        const dto = { phoneNumber: '+1234567890' };
        const otpCode = '123456';
        auth_service_test_setup_1.mockOtpService.createOtp.mockResolvedValue(otpCode);
        const mockConfig = {
            get: jest.fn().mockImplementation((key) => {
                if (key === 'TWILIO_ACCOUNT_SID')
                    return 'test-sid';
                if (key === 'TWILIO_AUTH_TOKEN')
                    return 'test-token';
                if (key === 'TWILIO_PHONE_NUMBER')
                    return '+1987654321';
                if (key === 'NODE_ENV')
                    return 'production';
                return undefined;
            }),
        };
        mockTwilioClient.messages.create.mockResolvedValue({ sid: 'SM123' });
        auth_service_test_setup_1.twilio.mockReturnValue(mockTwilioClient);
        const module = await (0, auth_service_test_setup_1.createTwilioTestModule)(mockConfig);
        const service = module.get(auth_service_1.AuthService);
        service.twilioClient = mockTwilioClient;
        const result = await service.sendOtp(dto);
        expect(result.message).toBe('OTP sent successfully via SMS');
        expect(result.otp).toBeUndefined();
    });
});
//# sourceMappingURL=auth.service.twilio.sms.part2.spec.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const auth_service_1 = require("./auth.service");
const auth_service_test_setup_1 = require("./auth.service.test-setup");
describe('AuthService - Twilio SMS (Part 1)', () => {
    let mockTwilioClient;
    beforeEach(() => {
        mockTwilioClient = (0, auth_service_test_setup_1.createMockTwilioClient)();
    });
    it('should send SMS using Messaging Service when configured', async () => {
        const dto = { phoneNumber: '+1234567890' };
        const otpCode = '123456';
        auth_service_test_setup_1.mockOtpService.createOtp.mockResolvedValue(otpCode);
        const mockConfig = {
            get: jest.fn().mockImplementation((key) => {
                if (key === 'TWILIO_ACCOUNT_SID')
                    return 'test-sid';
                if (key === 'TWILIO_AUTH_TOKEN')
                    return 'test-token';
                if (key === 'TWILIO_MESSAGING_SERVICE_SID')
                    return 'MG123456789';
                if (key === 'NODE_ENV')
                    return 'development';
                return undefined;
            }),
        };
        auth_service_test_setup_1.twilio.mockReturnValue(mockTwilioClient);
        mockTwilioClient.messages.create.mockResolvedValue({ sid: 'SM123' });
        const module = await (0, auth_service_test_setup_1.createTwilioTestModule)(mockConfig);
        const service = module.get(auth_service_1.AuthService);
        service.twilioClient = mockTwilioClient;
        const result = await service.sendOtp(dto);
        expect(result.message).toBe('OTP sent successfully via SMS');
        expect(result.otp).toBe(otpCode);
        expect(mockTwilioClient.messages.create).toHaveBeenCalledWith({
            body: `Your SERVICEHUB verification code is: ${otpCode}`,
            to: dto.phoneNumber,
            messagingServiceSid: 'MG123456789',
        });
    });
    it('should send SMS using direct phone number when Messaging Service not configured', async () => {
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
        mockTwilioClient.messages.create.mockResolvedValue({ sid: 'SM123' });
        auth_service_test_setup_1.twilio.mockReturnValue(mockTwilioClient);
        const module = await (0, auth_service_test_setup_1.createTwilioTestModule)(mockConfig);
        const service = module.get(auth_service_1.AuthService);
        service.twilioClient = mockTwilioClient;
        const result = await service.sendOtp(dto);
        expect(result.message).toBe('OTP sent successfully via SMS');
        expect(mockTwilioClient.messages.create).toHaveBeenCalledWith({
            body: `Your SERVICEHUB verification code is: ${otpCode}`,
            to: dto.phoneNumber,
            from: '+1987654321',
        });
    });
    it('should handle Twilio error 21608 (unverified recipient)', async () => {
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
        const twilioError = { code: 21608, message: 'Unverified recipient' };
        mockTwilioClient.messages.create.mockRejectedValue(twilioError);
        auth_service_test_setup_1.twilio.mockReturnValue(mockTwilioClient);
        const module = await (0, auth_service_test_setup_1.createTwilioTestModule)(mockConfig);
        const service = module.get(auth_service_1.AuthService);
        service.twilioClient = mockTwilioClient;
        const result = await service.sendOtp(dto);
        expect(result.message).toContain('Recipient number not verified');
        expect(result.otp).toBe(otpCode);
    });
    it('should handle Twilio error 21659 (invalid sender)', async () => {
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
        const twilioError = { code: 21659, message: 'Invalid sender' };
        mockTwilioClient.messages.create.mockRejectedValue(twilioError);
        auth_service_test_setup_1.twilio.mockReturnValue(mockTwilioClient);
        const module = await (0, auth_service_test_setup_1.createTwilioTestModule)(mockConfig);
        const service = module.get(auth_service_1.AuthService);
        service.twilioClient = mockTwilioClient;
        const result = await service.sendOtp(dto);
        expect(result.message).toContain('Invalid sender number');
        expect(result.otp).toBe(otpCode);
    });
});
//# sourceMappingURL=auth.service.twilio.sms.part1.spec.js.map
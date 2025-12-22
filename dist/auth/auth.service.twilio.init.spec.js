"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const auth_service_1 = require("./auth.service");
const user_service_1 = require("../user/user.service");
const otp_service_1 = require("../otp/otp.service");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const auth_service_test_setup_1 = require("./auth.service.test-setup");
const email_service_1 = require("../email/email.service");
describe('AuthService - Twilio Initialization', () => {
    it('should initialize Twilio client when credentials are provided', async () => {
        const mockTwilioClient = {
            messages: {
                create: jest.fn(),
            },
        };
        auth_service_test_setup_1.mockConfigService.get.mockImplementation((key) => {
            if (key === 'TWILIO_ACCOUNT_SID')
                return 'test-account-sid';
            if (key === 'TWILIO_AUTH_TOKEN')
                return 'test-auth-token';
            if (key === 'NODE_ENV')
                return 'test';
            return undefined;
        });
        auth_service_test_setup_1.twilio.mockReturnValue(mockTwilioClient);
        const module = await testing_1.Test.createTestingModule({
            providers: [
                auth_service_1.AuthService,
                { provide: user_service_1.UserService, useValue: auth_service_test_setup_1.mockUserService },
                { provide: otp_service_1.OtpService, useValue: auth_service_test_setup_1.mockOtpService },
                { provide: email_service_1.EmailService, useValue: auth_service_test_setup_1.mockEmailService },
                { provide: jwt_1.JwtService, useValue: auth_service_test_setup_1.mockJwtService },
                { provide: config_1.ConfigService, useValue: auth_service_test_setup_1.mockConfigService },
            ],
        }).compile();
        const newService = module.get(auth_service_1.AuthService);
        expect(newService).toBeDefined();
    });
    it('should handle Twilio initialization errors gracefully', async () => {
        auth_service_test_setup_1.mockConfigService.get.mockImplementation((key) => {
            if (key === 'TWILIO_ACCOUNT_SID')
                return 'test-account-sid';
            if (key === 'TWILIO_AUTH_TOKEN')
                return 'test-auth-token';
            if (key === 'NODE_ENV')
                return 'test';
            return undefined;
        });
        auth_service_test_setup_1.twilio.mockImplementation(() => {
            throw new Error('Twilio initialization failed');
        });
        const module = await testing_1.Test.createTestingModule({
            providers: [
                auth_service_1.AuthService,
                { provide: user_service_1.UserService, useValue: auth_service_test_setup_1.mockUserService },
                { provide: otp_service_1.OtpService, useValue: auth_service_test_setup_1.mockOtpService },
                { provide: email_service_1.EmailService, useValue: auth_service_test_setup_1.mockEmailService },
                { provide: jwt_1.JwtService, useValue: auth_service_test_setup_1.mockJwtService },
                { provide: config_1.ConfigService, useValue: auth_service_test_setup_1.mockConfigService },
            ],
        }).compile();
        const newService = module.get(auth_service_1.AuthService);
        expect(newService).toBeDefined();
    });
});
//# sourceMappingURL=auth.service.twilio.init.spec.js.map
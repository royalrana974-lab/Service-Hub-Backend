"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.twilio = exports.mockUser = exports.mockConfigService = exports.mockJwtService = exports.mockEmailService = exports.mockOtpService = exports.mockUserService = void 0;
exports.createTestModule = createTestModule;
exports.resetMocks = resetMocks;
exports.createTwilioTestModule = createTwilioTestModule;
exports.createMockTwilioClient = createMockTwilioClient;
const testing_1 = require("@nestjs/testing");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const auth_service_1 = require("./auth.service");
const user_service_1 = require("../user/user.service");
const otp_service_1 = require("../otp/otp.service");
const email_service_1 = require("../email/email.service");
const user_schema_1 = require("../user/schemas/user.schema");
const twilio_1 = __importDefault(require("twilio"));
exports.twilio = twilio_1.default;
jest.mock('twilio', () => {
    return jest.fn().mockImplementation(() => ({
        messages: {
            create: jest.fn(),
        },
    }));
});
exports.mockUserService = {
    findByPhone: jest.fn(),
    findByEmail: jest.fn(),
    createUser: jest.fn(),
    verifyPhone: jest.fn(),
    verifyEmail: jest.fn(),
    updateUser: jest.fn(),
    comparePassword: jest.fn(),
};
exports.mockOtpService = {
    createOtp: jest.fn(),
    verifyOtp: jest.fn(),
    getLatestOtp: jest.fn(),
};
exports.mockEmailService = {
    sendRegistrationSuccessEmail: jest.fn().mockResolvedValue(undefined),
    sendVerificationEmail: jest.fn().mockResolvedValue(undefined),
};
exports.mockJwtService = {
    sign: jest.fn(),
};
exports.mockConfigService = {
    get: jest.fn().mockImplementation((key) => {
        if (key === 'TWILIO_ACCOUNT_SID' || key === 'TWILIO_AUTH_TOKEN') {
            return undefined;
        }
        if (key === 'NODE_ENV') {
            return 'test';
        }
        if (key === 'TWILIO_PHONE_NUMBER') {
            return undefined;
        }
        return undefined;
    }),
};
exports.mockUser = {
    id: '507f1f77bcf86cd799439011',
    phoneNumber: '+1234567890',
    email: 'test@example.com',
    role: user_schema_1.UserRole.CUSTOMER,
    isPhoneVerified: false,
    isEmailVerified: true,
    firstName: 'John',
    lastName: 'Doe',
    profilePicture: 'https://example.com/pic.jpg',
};
async function createTestModule() {
    return testing_1.Test.createTestingModule({
        providers: [
            auth_service_1.AuthService,
            {
                provide: user_service_1.UserService,
                useValue: exports.mockUserService,
            },
            {
                provide: otp_service_1.OtpService,
                useValue: exports.mockOtpService,
            },
            {
                provide: email_service_1.EmailService,
                useValue: exports.mockEmailService,
            },
            {
                provide: jwt_1.JwtService,
                useValue: exports.mockJwtService,
            },
            {
                provide: config_1.ConfigService,
                useValue: exports.mockConfigService,
            },
        ],
    }).compile();
}
function resetMocks() {
    exports.mockConfigService.get.mockImplementation((key) => {
        if (key === 'TWILIO_ACCOUNT_SID' || key === 'TWILIO_AUTH_TOKEN') {
            return undefined;
        }
        if (key === 'NODE_ENV') {
            return 'test';
        }
        if (key === 'TWILIO_PHONE_NUMBER') {
            return undefined;
        }
        return undefined;
    });
    jest.clearAllMocks();
}
function createTwilioTestModule(mockConfig) {
    return testing_1.Test.createTestingModule({
        providers: [
            auth_service_1.AuthService,
            { provide: user_service_1.UserService, useValue: exports.mockUserService },
            { provide: otp_service_1.OtpService, useValue: exports.mockOtpService },
            { provide: email_service_1.EmailService, useValue: exports.mockEmailService },
            { provide: jwt_1.JwtService, useValue: exports.mockJwtService },
            { provide: config_1.ConfigService, useValue: mockConfig },
        ],
    }).compile();
}
function createMockTwilioClient() {
    return {
        messages: {
            create: jest.fn(),
        },
    };
}
//# sourceMappingURL=auth.service.test-setup.js.map
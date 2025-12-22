import { TestingModule } from '@nestjs/testing';
import { UserRole } from '../user/schemas/user.schema';
import twilio from 'twilio';
export declare const mockUserService: {
    findByPhone: jest.Mock<any, any, any>;
    findByEmail: jest.Mock<any, any, any>;
    createUser: jest.Mock<any, any, any>;
    verifyPhone: jest.Mock<any, any, any>;
    verifyEmail: jest.Mock<any, any, any>;
    updateUser: jest.Mock<any, any, any>;
    comparePassword: jest.Mock<any, any, any>;
};
export declare const mockOtpService: {
    createOtp: jest.Mock<any, any, any>;
    verifyOtp: jest.Mock<any, any, any>;
    getLatestOtp: jest.Mock<any, any, any>;
};
export declare const mockEmailService: {
    sendRegistrationSuccessEmail: jest.Mock<any, any, any>;
    sendVerificationEmail: jest.Mock<any, any, any>;
};
export declare const mockJwtService: {
    sign: jest.Mock<any, any, any>;
};
export declare const mockConfigService: {
    get: jest.Mock<any, any, any>;
};
export declare const mockUser: {
    id: string;
    phoneNumber: string;
    email: string;
    role: UserRole;
    isPhoneVerified: boolean;
    isEmailVerified: boolean;
    firstName: string;
    lastName: string;
    profilePicture: string;
};
export declare function createTestModule(): Promise<TestingModule>;
export declare function resetMocks(): void;
export { twilio };
export declare function createTwilioTestModule(mockConfig: any): Promise<TestingModule>;
export declare function createMockTwilioClient(): {
    messages: {
        create: jest.Mock<any, any, any>;
    };
};

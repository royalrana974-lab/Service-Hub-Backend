import { TestingModule } from '@nestjs/testing';
export declare const mockOtp: {
    identifier: string;
    code: string;
    isUsed: boolean;
    expiresAt: Date;
    save: jest.Mock<any, any, any>;
    toObject: jest.Mock<any, any, any>;
};
export declare const mockOtpModel: any;
export declare function createOtpTestModule(): Promise<TestingModule>;
export declare function resetOtpMocks(): void;

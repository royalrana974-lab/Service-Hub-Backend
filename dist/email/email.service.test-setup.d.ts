import { TestingModule } from '@nestjs/testing';
export declare const mockTransporter: {
    verify: jest.Mock<void, [callback: any], any>;
    sendMail: jest.Mock<any, any, any>;
};
export declare const mockConfigService: {
    get: jest.Mock<any, any, any>;
};
export declare function createEmailTestModule(): Promise<TestingModule>;
export declare function resetEmailMocks(): void;

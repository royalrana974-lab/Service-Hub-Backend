import { TestingModule } from '@nestjs/testing';
import { UserRole, AuthMethod } from './schemas/user.schema';
export declare const mockUserModel: any;
export declare const mockUser: {
    _id: string;
    id: string;
    phoneNumber: string;
    email: string;
    password: string;
    isPhoneVerified: boolean;
    isEmailVerified: boolean;
    role: UserRole;
    authMethod: AuthMethod;
    save: jest.Mock<any, any, any>;
    toObject: jest.Mock<any, any, any>;
};
export declare function createUserTestModule(): Promise<TestingModule>;
export declare function resetUserMocks(): void;

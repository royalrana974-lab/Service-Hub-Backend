import { TestingModule } from '@nestjs/testing';
import { ProviderStatus } from './schemas/provider-registration.schema';
import { UserRole } from '../user/schemas/user.schema';
import { BookingStatus } from '../bookings/schemas/booking.schema';
export declare const mockProvider: {
    _id: string;
    userId: string;
    email: string;
    phoneNumber: string;
    firstName: string;
    lastName: string;
    businessName: string;
    address: string;
    yearsOfExperience: string;
    selectedServices: string[];
    status: ProviderStatus;
    currentStep: number;
    save: jest.Mock<any, any, any>;
    populate: jest.Mock<any, any, any>;
    toObject: jest.Mock<any, any, any>;
};
export declare const mockUser: {
    _id: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phoneNumber: string;
    role: UserRole;
    isEmailVerified: boolean;
    save: jest.Mock<any, any, any>;
    toObject: jest.Mock<any, any, any>;
};
export declare const mockCategory: {
    _id: string;
    refId: string;
    name: string;
    icon: string;
};
export declare const mockBooking: {
    _id: string;
    serviceId: string;
    status: BookingStatus;
};
export declare const mockService: {
    _id: string;
    name: string;
    rating: number;
};
export declare const mockProviderRegistrationModel: any;
export declare const mockUserModel: any;
export declare const mockCategoryModel: any;
export declare const mockBookingModel: any;
export declare const mockServiceModel: any;
export declare const mockJwtService: {
    sign: jest.Mock<any, any, any>;
};
export declare const mockEmailService: {
    sendProviderRegistrationEmail: jest.Mock<any, any, any>;
    sendProviderRegistrationCompleteEmail: jest.Mock<any, any, any>;
    sendProviderApprovalEmail: jest.Mock<any, any, any>;
    sendProviderRejectionEmail: jest.Mock<any, any, any>;
};
export declare function createProviderRegistrationTestModule(): Promise<TestingModule>;
export declare function resetProviderRegistrationMocks(): void;

import { TestingModule } from '@nestjs/testing';
import { Types } from 'mongoose';
import { BookingStatus, PaymentStatus, PaymentMethod } from './schemas/booking.schema';
export declare const mockBooking: {
    _id: string;
    bookingId: string;
    userId: Types.ObjectId;
    serviceId: Types.ObjectId;
    providerId: Types.ObjectId;
    bookingDate: Date;
    bookingTime: string;
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    customerAddress: string;
    amount: number;
    status: BookingStatus;
    paymentStatus: PaymentStatus;
    paymentMethod: PaymentMethod;
    paymentIntentId: any;
    save: jest.Mock<any, any, any>;
    toObject: jest.Mock<any, any, any>;
};
export declare const mockService: {
    _id: string;
    name: string;
    description: string;
    categoryId: string;
    price: number;
};
export declare const mockUser: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
};
export declare const mockProvider: {
    _id: Types.ObjectId;
    userId: Types.ObjectId;
    businessName: string;
    firstName: string;
    lastName: string;
};
export declare const mockBookingModel: any;
export declare const mockServiceModel: any;
export declare const mockUserModel: any;
export declare const mockProviderRegistrationModel: any;
export declare const mockPaymentService: {
    getPaymentsByBookingId: jest.Mock<any, any, any>;
    savePayment: jest.Mock<any, any, any>;
};
export declare const mockEmailService: {
    sendBookingConfirmationEmail: jest.Mock<any, any, any>;
    sendBookingStatusUpdateEmail: jest.Mock<any, any, any>;
};
export declare function createBookingsTestModule(): Promise<TestingModule>;
export declare function resetBookingMocks(): void;

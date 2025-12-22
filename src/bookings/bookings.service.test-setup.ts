/**
 * Shared test setup for Bookings Service tests
 * Contains common mocks and test utilities
 */
import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { Booking, BookingStatus, PaymentStatus, PaymentMethod } from './schemas/booking.schema';
import { Service } from '../services/schemas/service.schema';
import { User } from '../user/schemas/user.schema';
import { ProviderRegistration } from '../provider-registration/schemas/provider-registration.schema';
import { PaymentService } from '../payment/payment.service';
import { EmailService } from '../email/email.service';

export const mockBooking = {
  _id: '507f1f77bcf86cd799439011',
  bookingId: 'B001',
  userId: new Types.ObjectId('507f1f77bcf86cd799439020'),
  serviceId: new Types.ObjectId('507f1f77bcf86cd799439021'),
  providerId: new Types.ObjectId('507f1f77bcf86cd799439022'),
  bookingDate: new Date('2024-12-25'),
  bookingTime: '10:00 AM',
  customerName: 'John Doe',
  customerPhone: '1234567890',
  customerEmail: 'john@example.com',
  customerAddress: '123 Main St',
  amount: 100,
  status: BookingStatus.PENDING,
  paymentStatus: PaymentStatus.PENDING,
  paymentMethod: PaymentMethod.CASH,
  paymentIntentId: undefined,
  save: jest.fn().mockResolvedValue(true),
  toObject: jest.fn().mockReturnThis(),
};

export const mockService = {
  _id: '507f1f77bcf86cd799439021',
  name: 'House Cleaning',
  description: 'Professional cleaning service',
  categoryId: '507f1f77bcf86cd799439012',
  price: 100,
};

export const mockUser = {
  _id: '507f1f77bcf86cd799439020',
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com',
};

export const mockProvider = {
  _id: new Types.ObjectId('507f1f77bcf86cd799439022'),
  userId: new Types.ObjectId('507f1f77bcf86cd799439020'),
  businessName: 'Clean Pro',
  firstName: 'Jane',
  lastName: 'Smith',
};

export const mockBookingModel: any = jest.fn().mockImplementation(() => mockBooking);
mockBookingModel.findOne = jest.fn();
mockBookingModel.find = jest.fn();
mockBookingModel.findById = jest.fn();
mockBookingModel.findByIdAndUpdate = jest.fn();
mockBookingModel.countDocuments = jest.fn().mockResolvedValue(0);
mockBookingModel.exec = jest.fn();
mockBookingModel.sort = jest.fn();
mockBookingModel.populate = jest.fn();
mockBookingModel.lean = jest.fn();

export const mockServiceModel: any = {
  findById: jest.fn(),
};

export const mockUserModel: any = {
  findById: jest.fn(),
};

export const mockProviderRegistrationModel: any = {
  findById: jest.fn(),
  findOne: jest.fn(),
};

export const mockPaymentService = {
  getPaymentsByBookingId: jest.fn().mockResolvedValue([]),
  savePayment: jest.fn().mockResolvedValue({}),
};

export const mockEmailService = {
  sendBookingConfirmationEmail: jest.fn().mockResolvedValue(undefined),
  sendBookingStatusUpdateEmail: jest.fn().mockResolvedValue(undefined),
};

export async function createBookingsTestModule(): Promise<TestingModule> {
  const { BookingsService } = await import('./bookings.service');
  
  return Test.createTestingModule({
    providers: [
      BookingsService,
      {
        provide: getModelToken(Booking.name),
        useValue: mockBookingModel,
      },
      {
        provide: getModelToken(Service.name),
        useValue: mockServiceModel,
      },
      {
        provide: getModelToken(User.name),
        useValue: mockUserModel,
      },
      {
        provide: getModelToken(ProviderRegistration.name),
        useValue: mockProviderRegistrationModel,
      },
      {
        provide: PaymentService,
        useValue: mockPaymentService,
      },
      {
        provide: EmailService,
        useValue: mockEmailService,
      },
    ],
  }).compile();
}

export function resetBookingMocks() {
  jest.clearAllMocks();
  mockBooking.save.mockResolvedValue(mockBooking);
  mockPaymentService.getPaymentsByBookingId.mockResolvedValue([]);
  mockPaymentService.savePayment.mockResolvedValue({});
  mockEmailService.sendBookingConfirmationEmail.mockResolvedValue(undefined);
  mockEmailService.sendBookingStatusUpdateEmail.mockResolvedValue(undefined);
}


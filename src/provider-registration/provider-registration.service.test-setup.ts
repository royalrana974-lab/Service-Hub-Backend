/**
 * Shared test setup for Provider Registration Service tests
 * Contains common mocks and test utilities
 */
import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { ProviderRegistration, ProviderStatus } from './schemas/provider-registration.schema';
import { User, UserRole } from '../user/schemas/user.schema';
import { Category } from '../categories/schemas/category.schema';
import { Booking, BookingStatus } from '../bookings/schemas/booking.schema';
import { Service } from '../services/schemas/service.schema';
import { JwtService } from '@nestjs/jwt';
import { EmailService } from '../email/email.service';

export const mockProvider = {
  _id: '507f1f77bcf86cd799439022',
  userId: '507f1f77bcf86cd799439020',
  email: 'provider@example.com',
  phoneNumber: '1234567890',
  firstName: 'Jane',
  lastName: 'Smith',
  businessName: 'Clean Pro',
  address: '123 Business St',
  yearsOfExperience: '5',
  selectedServices: ['507f1f77bcf86cd799439012'],
  status: ProviderStatus.INCOMPLETE,
  currentStep: 1,
  save: jest.fn().mockResolvedValue(true),
  populate: jest.fn().mockResolvedValue(true),
  toObject: jest.fn().mockReturnThis(),
};

export const mockUser = {
  _id: '507f1f77bcf86cd799439020',
  email: 'provider@example.com',
  password: 'hashedPassword',
  firstName: 'Jane',
  lastName: 'Smith',
  phoneNumber: '1234567890',
  role: UserRole.PROVIDER,
  isEmailVerified: false,
  save: jest.fn().mockResolvedValue(true),
  toObject: jest.fn().mockReturnThis(),
};

export const mockCategory = {
  _id: '507f1f77bcf86cd799439012',
  refId: 'cleaning',
  name: 'Cleaning',
  icon: 'cleaning',
};

export const mockBooking = {
  _id: '507f1f77bcf86cd799439030',
  serviceId: '507f1f77bcf86cd799439021',
  status: BookingStatus.COMPLETED,
};

export const mockService = {
  _id: '507f1f77bcf86cd799439021',
  name: 'House Cleaning',
  rating: 4.5,
};

export const mockProviderRegistrationModel: any = jest.fn().mockImplementation(() => mockProvider);
mockProviderRegistrationModel.findOne = jest.fn();
mockProviderRegistrationModel.findById = jest.fn();
mockProviderRegistrationModel.findByIdAndUpdate = jest.fn();
mockProviderRegistrationModel.find = jest.fn();
mockProviderRegistrationModel.exec = jest.fn();
mockProviderRegistrationModel.sort = jest.fn();
mockProviderRegistrationModel.populate = jest.fn();
mockProviderRegistrationModel.lean = jest.fn();
mockProviderRegistrationModel.select = jest.fn();

export const mockUserModel: any = jest.fn().mockImplementation(() => mockUser);
mockUserModel.findOne = jest.fn();
mockUserModel.findById = jest.fn();
mockUserModel.exec = jest.fn();

export const mockCategoryModel: any = {
  findById: jest.fn(),
  exec: jest.fn(),
};

export const mockBookingModel: any = {
  countDocuments: jest.fn().mockResolvedValue(0),
  find: jest.fn(),
  select: jest.fn(),
  lean: jest.fn(),
  exec: jest.fn(),
};

export const mockServiceModel: any = {
  find: jest.fn(),
  select: jest.fn(),
  lean: jest.fn(),
  exec: jest.fn(),
};

export const mockJwtService = {
  sign: jest.fn().mockReturnValue('mock-jwt-token'),
};

export const mockEmailService = {
  sendProviderRegistrationEmail: jest.fn().mockResolvedValue(undefined),
  sendProviderRegistrationCompleteEmail: jest.fn().mockResolvedValue(undefined),
  sendProviderApprovalEmail: jest.fn().mockResolvedValue(undefined),
  sendProviderRejectionEmail: jest.fn().mockResolvedValue(undefined),
};

export async function createProviderRegistrationTestModule(): Promise<TestingModule> {
  const { ProviderRegistrationService } = await import('./provider-registration.service');
  
  return Test.createTestingModule({
    providers: [
      ProviderRegistrationService,
      {
        provide: getModelToken(ProviderRegistration.name),
        useValue: mockProviderRegistrationModel,
      },
      {
        provide: getModelToken(User.name),
        useValue: mockUserModel,
      },
      {
        provide: getModelToken(Category.name),
        useValue: mockCategoryModel,
      },
      {
        provide: getModelToken(Booking.name),
        useValue: mockBookingModel,
      },
      {
        provide: getModelToken(Service.name),
        useValue: mockServiceModel,
      },
      {
        provide: JwtService,
        useValue: mockJwtService,
      },
      {
        provide: EmailService,
        useValue: mockEmailService,
      },
    ],
  }).compile();
}

export function resetProviderRegistrationMocks() {
  jest.clearAllMocks();
  mockProvider.save.mockResolvedValue(mockProvider);
  mockUser.save.mockResolvedValue(mockUser);
  mockJwtService.sign.mockReturnValue('mock-jwt-token');
  mockEmailService.sendProviderRegistrationEmail.mockResolvedValue(undefined);
  mockEmailService.sendProviderRegistrationCompleteEmail.mockResolvedValue(undefined);
  mockEmailService.sendProviderApprovalEmail.mockResolvedValue(undefined);
  mockEmailService.sendProviderRejectionEmail.mockResolvedValue(undefined);
}


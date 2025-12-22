/**
 * Shared test setup for Services Service tests
 * Contains common mocks and test utilities
 */
import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { ServicesService } from './services.service';
import { Service } from './schemas/service.schema';
import { Category } from '../categories/schemas/category.schema';
import { User } from '../user/schemas/user.schema';
import { ProviderRegistration } from '../provider-registration/schemas/provider-registration.schema';

export const mockService = {
  _id: '507f1f77bcf86cd799439011',
  name: 'House Cleaning',
  description: 'Professional house cleaning service',
  categoryId: '507f1f77bcf86cd799439012',
  price: 50,
  duration: 120,
  rating: 4.5,
  reviewsCount: 10,
  createdAt: new Date(),
  updatedAt: new Date(),
  save: jest.fn().mockResolvedValue(true),
  toObject: jest.fn().mockReturnThis(),
};

export const mockCategory = {
  _id: '507f1f77bcf86cd799439012',
  refId: 'cleaning',
  name: 'Cleaning',
  icon: 'cleaning',
};

export const mockServiceModel: any = jest.fn().mockImplementation(() => mockService);
mockServiceModel.find = jest.fn();
mockServiceModel.findById = jest.fn();
mockServiceModel.findByIdAndUpdate = jest.fn();
mockServiceModel.findByIdAndDelete = jest.fn();
mockServiceModel.countDocuments = jest.fn().mockResolvedValue(0);
mockServiceModel.exec = jest.fn();

export const mockCategoryModel: any = {
  findById: jest.fn(),
  exec: jest.fn(),
};

export const mockUserModel: any = {
  countDocuments: jest.fn().mockResolvedValue(0),
};

export const mockProviderRegistrationModel: any = {
  countDocuments: jest.fn().mockResolvedValue(0),
};

export async function createServicesTestModule(): Promise<TestingModule> {
  return Test.createTestingModule({
    providers: [
      ServicesService,
      {
        provide: getModelToken(Service.name),
        useValue: mockServiceModel,
      },
      {
        provide: getModelToken(Category.name),
        useValue: mockCategoryModel,
      },
      {
        provide: getModelToken(User.name),
        useValue: mockUserModel,
      },
      {
        provide: getModelToken(ProviderRegistration.name),
        useValue: mockProviderRegistrationModel,
      },
    ],
  }).compile();
}

export function resetServiceMocks() {
  jest.clearAllMocks();
}


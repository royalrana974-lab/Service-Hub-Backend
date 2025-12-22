/**
 * Shared test setup for Service Reviews Service tests
 * Contains common mocks and test utilities
 */
import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { ServiceReviewsService } from './service-reviews.service';
import { ServiceReview } from './schemas/service-review.schema';
import { Service } from '../services/schemas/service.schema';
import { User } from '../user/schemas/user.schema';

export const mockReview = {
  _id: '507f1f77bcf86cd799439011',
  serviceId: '507f1f77bcf86cd799439012',
  userId: '507f1f77bcf86cd799439013',
  rating: 4.5,
  review: 'Great service!',
  createdAt: new Date(),
  updatedAt: new Date(),
  save: jest.fn().mockResolvedValue(true),
  toObject: jest.fn().mockReturnThis(),
};

export const mockService = {
  _id: '507f1f77bcf86cd799439012',
  name: 'House Cleaning',
  categoryId: '507f1f77bcf86cd799439014',
};

export const mockUser = {
  _id: '507f1f77bcf86cd799439013',
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com',
};

export const mockReviewModel: any = jest.fn().mockImplementation(() => mockReview);
mockReviewModel.find = jest.fn();
mockReviewModel.findOne = jest.fn();
mockReviewModel.findById = jest.fn();
mockReviewModel.exec = jest.fn();

export const mockServiceModel: any = {
  findById: jest.fn(),
  findByIdAndUpdate: jest.fn(),
  exec: jest.fn(),
};

export const mockUserModel: any = {
  findById: jest.fn(),
  exec: jest.fn(),
};

export async function createServiceReviewsTestModule(): Promise<TestingModule> {
  return Test.createTestingModule({
    providers: [
      ServiceReviewsService,
      {
        provide: getModelToken(ServiceReview.name),
        useValue: mockReviewModel,
      },
      {
        provide: getModelToken(Service.name),
        useValue: mockServiceModel,
      },
      {
        provide: getModelToken(User.name),
        useValue: mockUserModel,
      },
    ],
  }).compile();
}

export function resetReviewMocks() {
  jest.clearAllMocks();
  // Reset findOne to return null by default (no existing review)
  // In Mongoose, findOne can be awaited directly, so return a promise
  mockReviewModel.findOne = jest.fn().mockResolvedValue(null);
  // Reset other mocks
  mockReviewModel.find = jest.fn();
  mockReviewModel.findById = jest.fn();
}


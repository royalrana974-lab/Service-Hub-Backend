/**
 * Shared test setup for Categories Service tests
 * Contains common mocks and test utilities
 */
import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { CategoriesService } from './categories.service';
import { Category } from './schemas/category.schema';

export const mockCategory = {
  _id: '507f1f77bcf86cd799439011',
  refId: 'cleaning',
  name: 'Cleaning',
  description: 'Cleaning services',
  icon: 'cleaning',
  createdAt: new Date(),
  updatedAt: new Date(),
  toObject: jest.fn().mockReturnThis(),
};

export const mockCategoryModel: any = jest.fn().mockImplementation(() => mockCategory);
mockCategoryModel.findOne = jest.fn();
mockCategoryModel.findById = jest.fn();
mockCategoryModel.find = jest.fn();
mockCategoryModel.exists = jest.fn();
mockCategoryModel.create = jest.fn();
mockCategoryModel.exec = jest.fn();

export async function createCategoriesTestModule(): Promise<TestingModule> {
  return Test.createTestingModule({
    providers: [
      CategoriesService,
      {
        provide: getModelToken(Category.name),
        useValue: mockCategoryModel,
      },
    ],
  }).compile();
}

export function resetCategoryMocks() {
  jest.clearAllMocks();
}


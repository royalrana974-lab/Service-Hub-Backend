/**
 * Unit tests for Service Reviews Service
 */
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ServiceReviewsService } from './service-reviews.service';
import {
  createServiceReviewsTestModule,
  mockReviewModel,
  mockServiceModel,
  mockUserModel,
  mockReview,
  mockService,
  mockUser,
  resetReviewMocks,
} from './service-reviews.service.test-setup';
import { CreateServiceReviewDto } from './dto/create-service-review.dto';
import { Types } from 'mongoose';

describe('ServiceReviewsService', () => {
  let service: ServiceReviewsService;

  beforeEach(async () => {
    resetReviewMocks();
    // Ensure findOne returns null by default before creating module
    mockReviewModel.findOne = jest.fn().mockResolvedValue(null);
    const module = await createServiceReviewsTestModule();
    service = module.get<ServiceReviewsService>(ServiceReviewsService);
  });

  afterEach(() => {
    resetReviewMocks();
  });

  describe('create', () => {
    it('should create a new review', async () => {
      const dto: CreateServiceReviewDto = {
        serviceId: '507f1f77bcf86cd799439012',
        rating: 4.5,
        review: 'Great service!',
      };
      const userId = '507f1f77bcf86cd799439013';

      // Reset all mocks first
      jest.clearAllMocks();

      mockServiceModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockService),
      });

      mockUserModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockUser),
      });

      // Mock findOne to return a promise that resolves to null (no existing review)
      // In Mongoose, findOne can be awaited directly, so we return a promise
      mockReviewModel.findOne = jest.fn().mockResolvedValue(null);

      // Mock find for recalculateAggregates
      mockReviewModel.find.mockReturnValue({
        lean: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue([]),
      });

      // Mock findByIdAndUpdate for recalculateAggregates
      mockServiceModel.findByIdAndUpdate.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockService),
      });

      const mockSave = jest.fn().mockResolvedValue(mockReview);
      mockReviewModel.mockReturnValue({
        ...mockReview,
        save: mockSave,
      });

      const result = await service.create(dto, userId);

      expect(result).toBeDefined();
      expect(mockServiceModel.findById).toHaveBeenCalledWith(dto.serviceId);
      expect(mockUserModel.findById).toHaveBeenCalledWith(userId);
      expect(mockReviewModel.findOne).toHaveBeenCalledWith({
        serviceId: new Types.ObjectId(dto.serviceId),
        userId: new Types.ObjectId(userId),
      });
      expect(mockSave).toHaveBeenCalled();
    });

    it('should throw NotFoundException if service not found', async () => {
      const dto: CreateServiceReviewDto = {
        serviceId: '507f1f77bcf86cd799439012',
        rating: 4.5,
      };
      const userId = '507f1f77bcf86cd799439013';

      mockServiceModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      mockUserModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockUser),
      });

      await expect(service.create(dto, userId)).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException if user not found', async () => {
      const dto: CreateServiceReviewDto = {
        serviceId: '507f1f77bcf86cd799439012',
        rating: 4.5,
      };
      const userId = '507f1f77bcf86cd799439013';

      mockServiceModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockService),
      });

      mockUserModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(service.create(dto, userId)).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if review already exists', async () => {
      const dto: CreateServiceReviewDto = {
        serviceId: '507f1f77bcf86cd799439012',
        rating: 4.5,
      };
      const userId = '507f1f77bcf86cd799439013';

      mockServiceModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockService),
      });

      mockUserModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockUser),
      });

      // Explicitly set findOne to return existing review
      mockReviewModel.findOne = jest.fn().mockResolvedValue(mockReview);

      await expect(service.create(dto, userId)).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException for invalid serviceId format', async () => {
      const dto: CreateServiceReviewDto = {
        serviceId: 'invalid-id',
        rating: 4.5,
      };
      const userId = '507f1f77bcf86cd799439013';

      await expect(service.create(dto, userId)).rejects.toThrow(BadRequestException);
    });
  });

  describe('findByServiceId', () => {
    it('should return reviews for a service', async () => {
      const serviceId = '507f1f77bcf86cd799439012';
      const reviews = [mockReview];

      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        lean: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(reviews),
      };

      mockReviewModel.find.mockReturnValue(mockQuery);

      const result = await service.findByServiceId(serviceId);

      expect(result).toEqual(reviews);
      expect(mockReviewModel.find).toHaveBeenCalledWith({
        serviceId: new Types.ObjectId(serviceId),
      });
    });

    it('should throw BadRequestException for invalid serviceId format', async () => {
      const serviceId = 'invalid-id';

      await expect(service.findByServiceId(serviceId)).rejects.toThrow(BadRequestException);
    });
  });

  describe('findByUserId', () => {
    it('should return reviews by a user', async () => {
      const userId = '507f1f77bcf86cd799439013';
      const reviews = [mockReview];

      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        lean: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(reviews),
      };

      mockReviewModel.find.mockReturnValue(mockQuery);

      const result = await service.findByUserId(userId);

      expect(result).toEqual(reviews);
      expect(mockReviewModel.find).toHaveBeenCalledWith({
        userId: new Types.ObjectId(userId),
      });
    });
  });

  describe('findById', () => {
    it('should return review by id', async () => {
      const id = '507f1f77bcf86cd799439011';

      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        lean: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(mockReview),
      };

      mockReviewModel.findById.mockReturnValue(mockQuery);

      const result = await service.findById(id);

      expect(result).toEqual(mockReview);
      expect(mockReviewModel.findById).toHaveBeenCalledWith(id);
    });

    it('should throw NotFoundException if review not found', async () => {
      const id = '507f1f77bcf86cd799439012';

      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        lean: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(null),
      };

      mockReviewModel.findById.mockReturnValue(mockQuery);

      await expect(service.findById(id)).rejects.toThrow(NotFoundException);
    });
  });
});


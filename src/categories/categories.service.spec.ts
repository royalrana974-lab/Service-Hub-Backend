/**
 * Unit tests for Categories Service
 */
import { ConflictException, NotFoundException } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import {
  createCategoriesTestModule,
  mockCategoryModel,
  mockCategory,
  resetCategoryMocks,
} from './categories.service.test-setup';
import { CreateCategoryDto } from './dto/create-category.dto';

describe('CategoriesService', () => {
  let service: CategoriesService;

  beforeEach(async () => {
    const module = await createCategoriesTestModule();
    service = module.get<CategoriesService>(CategoriesService);
  });

  afterEach(() => {
    resetCategoryMocks();
  });

  describe('create', () => {
    it('should create a new category', async () => {
      const dto: CreateCategoryDto = {
        refId: 'plumbing',
        name: 'Plumbing',
        description: 'Plumbing services',
        icon: 'plumbing',
      };

      mockCategoryModel.exists.mockResolvedValue(null);
      const mockSave = jest.fn().mockResolvedValue(mockCategory);
      mockCategoryModel.mockReturnValue({
        ...mockCategory,
        save: mockSave,
      });

      const result = await service.create(dto);

      expect(result).toBeDefined();
      expect(mockCategoryModel.exists).toHaveBeenCalledWith({ refId: dto.refId });
      expect(mockSave).toHaveBeenCalled();
    });

    it('should throw ConflictException if refId already exists', async () => {
      const dto: CreateCategoryDto = {
        refId: 'cleaning',
        name: 'Cleaning',
      };

      mockCategoryModel.exists.mockResolvedValue({ _id: '507f1f77bcf86cd799439011' });

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
      expect(mockCategoryModel.exists).toHaveBeenCalledWith({ refId: dto.refId });
    });
  });

  describe('findAll', () => {
    it('should return all categories sorted by name', async () => {
      const categories = [mockCategory, { ...mockCategory, refId: 'plumbing', name: 'Plumbing' }];
      const mockQuery = {
        sort: jest.fn().mockReturnThis(),
        lean: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(categories),
      };

      mockCategoryModel.find.mockReturnValue(mockQuery);

      const result = await service.findAll();

      expect(result).toEqual(categories);
      expect(mockCategoryModel.find).toHaveBeenCalled();
      expect(mockQuery.sort).toHaveBeenCalledWith({ name: 1 });
    });
  });

  describe('findById', () => {
    it('should return category by id', async () => {
      const id = '507f1f77bcf86cd799439011';
      const mockQuery = {
        lean: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(mockCategory),
      };

      mockCategoryModel.findById.mockReturnValue(mockQuery);

      const result = await service.findById(id);

      expect(result).toEqual(mockCategory);
      expect(mockCategoryModel.findById).toHaveBeenCalledWith(id);
    });

    it('should throw NotFoundException if category not found', async () => {
      const id = '507f1f77bcf86cd799439012';
      const mockQuery = {
        lean: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(null),
      };

      mockCategoryModel.findById.mockReturnValue(mockQuery);

      await expect(service.findById(id)).rejects.toThrow(NotFoundException);
    });
  });

  describe('findByRefId', () => {
    it('should return category by refId', async () => {
      const refId = 'cleaning';
      const mockQuery = {
        lean: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(mockCategory),
      };

      mockCategoryModel.findOne.mockReturnValue(mockQuery);

      const result = await service.findByRefId(refId);

      expect(result).toEqual(mockCategory);
      expect(mockCategoryModel.findOne).toHaveBeenCalledWith({ refId });
    });

    it('should throw NotFoundException if category not found', async () => {
      const refId = 'nonexistent';
      const mockQuery = {
        lean: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(null),
      };

      mockCategoryModel.findOne.mockReturnValue(mockQuery);

      await expect(service.findByRefId(refId)).rejects.toThrow(NotFoundException);
    });
  });

  describe('seedDefaults', () => {
    it('should insert new categories and skip existing ones', async () => {
      // seedDefaults has 7 default categories
      // Mock: first 3 exist, last 4 don't
      mockCategoryModel.exists
        .mockResolvedValueOnce({ _id: '507f1f77bcf86cd799439011' }) // cleaning exists
        .mockResolvedValueOnce({ _id: '507f1f77bcf86cd799439012' }) // plumbing exists
        .mockResolvedValueOnce({ _id: '507f1f77bcf86cd799439013' }) // electrical exists
        .mockResolvedValueOnce(null) // salon-spa doesn't exist
        .mockResolvedValueOnce(null) // carpentry doesn't exist
        .mockResolvedValueOnce(null) // painting doesn't exist
        .mockResolvedValueOnce(null); // appliances doesn't exist

      mockCategoryModel.create.mockResolvedValue(mockCategory);

      const result = await service.seedDefaults();

      expect(result.inserted).toBe(4);
      expect(result.skipped).toBe(3);
      expect(mockCategoryModel.exists).toHaveBeenCalledTimes(7);
      expect(mockCategoryModel.create).toHaveBeenCalledTimes(4);
    });

    it('should skip all categories if they all exist', async () => {
      mockCategoryModel.exists.mockResolvedValue({ _id: '507f1f77bcf86cd799439011' });

      const result = await service.seedDefaults();

      expect(result.inserted).toBe(0);
      expect(result.skipped).toBe(7); // All 7 default categories
      expect(mockCategoryModel.create).not.toHaveBeenCalled();
    });
  });
});


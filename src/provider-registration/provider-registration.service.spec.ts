import { ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { ProviderRegistrationService } from './provider-registration.service';
import {
  createProviderRegistrationTestModule,
  resetProviderRegistrationMocks,
  mockProvider,
  mockUser,
  mockCategory,
  mockBooking,
  mockService,
  mockProviderRegistrationModel,
  mockUserModel,
  mockCategoryModel,
  mockBookingModel,
  mockServiceModel,
  mockJwtService,
  mockEmailService,
} from './provider-registration.service.test-setup';
import { ProviderStatus } from './schemas/provider-registration.schema';
import { UserRole } from '../user/schemas/user.schema';
import { Types } from 'mongoose';

// Mock bcrypt
jest.mock('bcrypt', () => ({
  hash: jest.fn().mockResolvedValue('hashedPassword'),
  compare: jest.fn().mockResolvedValue(true),
}));

describe('ProviderRegistrationService', () => {
  let service: ProviderRegistrationService;

  beforeEach(async () => {
    const module = await createProviderRegistrationTestModule();
    service = module.get<ProviderRegistrationService>(ProviderRegistrationService);
    resetProviderRegistrationMocks();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('step1ProviderInfo', () => {
    const dto = {
      email: 'provider@example.com',
      password: 'password123',
      firstName: 'Jane',
      lastName: 'Smith',
      phoneNumber: '1234567890',
    };

    it('should create provider registration successfully', async () => {
      mockUserModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });
      const mockUserSave = jest.fn().mockResolvedValue(mockUser);
      mockUserModel.mockReturnValue({
        ...mockUser,
        save: mockUserSave,
      });
      const mockProviderSave = jest.fn().mockResolvedValue(mockProvider);
      mockProviderRegistrationModel.mockReturnValue({
        ...mockProvider,
        save: mockProviderSave,
      });

      const result = await service.step1ProviderInfo(dto);

      expect(result).toBeDefined();
      expect(result.token).toBe('mock-jwt-token');
      expect(result.user.email).toBe(dto.email);
      expect(mockUserSave).toHaveBeenCalled();
      expect(mockProviderSave).toHaveBeenCalled();
      expect(mockJwtService.sign).toHaveBeenCalled();
      expect(mockEmailService.sendProviderRegistrationEmail).toHaveBeenCalled();
    });

    it('should throw ConflictException if user already exists', async () => {
      mockUserModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockUser),
      });

      await expect(service.step1ProviderInfo(dto)).rejects.toThrow(ConflictException);
    });
  });

  describe('loginProvider', () => {
    const email = 'provider@example.com';
    const password = 'password123';

    it('should login provider successfully', async () => {
      mockUserModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockUser),
      });
      mockProviderRegistrationModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockProvider),
      });

      const result = await service.loginProvider(email, password);

      expect(result).toBeDefined();
      expect(result.token).toBe('mock-jwt-token');
      expect(result.user.email).toBe(email);
      expect(mockJwtService.sign).toHaveBeenCalled();
    });

    it('should throw NotFoundException if user not found', async () => {
      mockUserModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(service.loginProvider(email, password)).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if user is not a provider', async () => {
      const customerUser = { ...mockUser, role: UserRole.CUSTOMER };
      mockUserModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(customerUser),
      });

      await expect(service.loginProvider(email, password)).rejects.toThrow(BadRequestException);
    });

    it('should create provider registration if it does not exist', async () => {
      mockUserModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockUser),
      });
      mockProviderRegistrationModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });
      const mockProviderSave = jest.fn().mockResolvedValue(mockProvider);
      mockProviderRegistrationModel.mockReturnValue({
        ...mockProvider,
        save: mockProviderSave,
      });

      const result = await service.loginProvider(email, password);

      expect(result).toBeDefined();
      expect(mockProviderSave).toHaveBeenCalled();
    });
  });

  describe('step2BusinessInfo', () => {
    const userId = '507f1f77bcf86cd799439020';
    const dto = {
      businessName: 'Clean Pro',
      address: '123 Business St',
      yearsOfExperience: '5',
      selectedServices: ['507f1f77bcf86cd799439012'],
    };

    it('should update business info successfully', async () => {
      const providerWithSave = {
        ...mockProvider,
        currentStep: 1,
        save: jest.fn().mockResolvedValue({
          ...mockProvider,
          ...dto,
          currentStep: 2,
        }),
        populate: jest.fn().mockResolvedValue({
          ...mockProvider,
          ...dto,
          currentStep: 2,
        }),
      };
      mockProviderRegistrationModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(providerWithSave),
      });
      mockCategoryModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockCategory),
      });

      const result = await service.step2BusinessInfo(userId, dto);

      expect(result).toBeDefined();
      expect(providerWithSave.save).toHaveBeenCalled();
      expect(result.currentStep).toBe(2);
    });

    it('should throw NotFoundException if provider not found', async () => {
      mockProviderRegistrationModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });
      mockUserModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(service.step2BusinessInfo(userId, dto)).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if category not found', async () => {
      const providerWithSave = {
        ...mockProvider,
        save: jest.fn().mockResolvedValue(mockProvider),
      };
      mockProviderRegistrationModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(providerWithSave),
      });
      mockCategoryModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(service.step2BusinessInfo(userId, dto)).rejects.toThrow(BadRequestException);
    });
  });

  describe('step3Documents', () => {
    const userId = '507f1f77bcf86cd799439020';
    const dto = {
      idProof: 'id-proof-url',
      businessLicense: 'license-url',
      taxId: 'tax-id-url',
      otherDocuments: ['doc1-url', 'doc2-url'],
    };

    it('should update documents successfully', async () => {
      const providerWithSave = {
        ...mockProvider,
        businessName: 'Clean Pro',
        address: '123 Business St',
        selectedServices: [new Types.ObjectId('507f1f77bcf86cd799439012')],
        currentStep: 2,
        save: jest.fn().mockResolvedValue({
          ...mockProvider,
          documents: dto,
          currentStep: 3,
          status: ProviderStatus.PENDING,
        }),
        populate: jest.fn().mockResolvedValue({
          ...mockProvider,
          documents: dto,
          currentStep: 3,
          status: ProviderStatus.PENDING,
        }),
      };
      mockProviderRegistrationModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(providerWithSave),
      });

      const result = await service.step3Documents(userId, dto);

      expect(result).toBeDefined();
      expect(result.currentStep).toBe(3);
      expect(result.status).toBe(ProviderStatus.PENDING);
      expect(mockEmailService.sendProviderRegistrationCompleteEmail).toHaveBeenCalled();
    });

    it('should throw NotFoundException if provider not found', async () => {
      mockProviderRegistrationModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });
      mockUserModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(service.step3Documents(userId, dto)).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if step 2 not completed', async () => {
      const providerWithSave = {
        ...mockProvider,
        businessName: undefined, // Step 2 not completed
        save: jest.fn().mockResolvedValue(mockProvider),
      };
      mockProviderRegistrationModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(providerWithSave),
      });

      await expect(service.step3Documents(userId, dto)).rejects.toThrow(BadRequestException);
    });
  });

  describe('getProviderRegistrationByUserId', () => {
    it('should return provider registration', async () => {
      const userId = '507f1f77bcf86cd799439020';
      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        lean: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(mockProvider),
      };
      mockProviderRegistrationModel.findOne.mockReturnValue(mockQuery);

      const result = await service.getProviderRegistrationByUserId(userId);

      expect(result).toEqual(mockProvider);
      expect(mockProviderRegistrationModel.findOne).toHaveBeenCalled();
    });

    it('should throw NotFoundException if provider not found', async () => {
      const userId = '507f1f77bcf86cd799439020';
      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        lean: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(null),
      };
      mockProviderRegistrationModel.findOne.mockReturnValue(mockQuery);

      await expect(service.getProviderRegistrationByUserId(userId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('getProvidersByCategory', () => {
    it('should return providers for a category', async () => {
      const categoryId = '507f1f77bcf86cd799439012';
      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        lean: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue([mockProvider]),
      };
      mockProviderRegistrationModel.find.mockReturnValue(mockQuery);
      mockBookingModel.countDocuments.mockResolvedValue(5);
      mockBookingModel.find.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        lean: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue([mockBooking]),
      });
      mockServiceModel.find.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        lean: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue([mockService]),
      });

      const result = await service.getProvidersByCategory(categoryId);

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
      expect(mockProviderRegistrationModel.find).toHaveBeenCalled();
    });

    it('should throw BadRequestException for invalid category ID', async () => {
      const invalidCategoryId = 'invalid';

      await expect(service.getProvidersByCategory(invalidCategoryId)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('getAllProviders', () => {
    it('should return all providers', async () => {
      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        lean: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue([mockProvider]),
      };
      mockProviderRegistrationModel.find.mockReturnValue(mockQuery);
      mockBookingModel.countDocuments.mockResolvedValue(5);
      mockBookingModel.find.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        lean: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue([mockBooking]),
      });
      mockServiceModel.find.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        lean: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue([mockService]),
      });

      const result = await service.getAllProviders();

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
      expect(mockProviderRegistrationModel.find).toHaveBeenCalled();
    });
  });

  describe('updateProviderStatus', () => {
    it('should update provider status to APPROVED', async () => {
      const providerId = '507f1f77bcf86cd799439022';
      const status = ProviderStatus.APPROVED;
      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        lean: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue({
          ...mockProvider,
          status: ProviderStatus.APPROVED,
        }),
      };
      mockProviderRegistrationModel.findByIdAndUpdate.mockReturnValue(mockQuery);

      const result = await service.updateProviderStatus(providerId, status);

      expect(result.status).toBe(ProviderStatus.APPROVED);
      expect(mockProviderRegistrationModel.findByIdAndUpdate).toHaveBeenCalled();
      expect(mockEmailService.sendProviderApprovalEmail).toHaveBeenCalled();
    });

    it('should update provider status to REJECTED with reason', async () => {
      const providerId = '507f1f77bcf86cd799439022';
      const status = ProviderStatus.REJECTED;
      const rejectionReason = 'Incomplete documentation';
      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        lean: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue({
          ...mockProvider,
          status: ProviderStatus.REJECTED,
          rejectionReason,
        }),
      };
      mockProviderRegistrationModel.findByIdAndUpdate.mockReturnValue(mockQuery);

      const result = await service.updateProviderStatus(providerId, status, rejectionReason);

      expect(result.status).toBe(ProviderStatus.REJECTED);
      expect(mockEmailService.sendProviderRejectionEmail).toHaveBeenCalled();
    });

    it('should throw BadRequestException for invalid provider ID', async () => {
      const invalidProviderId = 'invalid';

      await expect(
        service.updateProviderStatus(invalidProviderId, ProviderStatus.APPROVED),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw NotFoundException if provider not found', async () => {
      const providerId = '507f1f77bcf86cd799439022';
      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        lean: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(null),
      };
      mockProviderRegistrationModel.findByIdAndUpdate.mockReturnValue(mockQuery);

      await expect(
        service.updateProviderStatus(providerId, ProviderStatus.APPROVED),
      ).rejects.toThrow(NotFoundException);
    });
  });
});


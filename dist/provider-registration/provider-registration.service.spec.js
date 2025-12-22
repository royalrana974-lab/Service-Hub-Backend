"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const provider_registration_service_1 = require("./provider-registration.service");
const provider_registration_service_test_setup_1 = require("./provider-registration.service.test-setup");
const provider_registration_schema_1 = require("./schemas/provider-registration.schema");
const user_schema_1 = require("../user/schemas/user.schema");
const mongoose_1 = require("mongoose");
jest.mock('bcrypt', () => ({
    hash: jest.fn().mockResolvedValue('hashedPassword'),
    compare: jest.fn().mockResolvedValue(true),
}));
describe('ProviderRegistrationService', () => {
    let service;
    beforeEach(async () => {
        const module = await (0, provider_registration_service_test_setup_1.createProviderRegistrationTestModule)();
        service = module.get(provider_registration_service_1.ProviderRegistrationService);
        (0, provider_registration_service_test_setup_1.resetProviderRegistrationMocks)();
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
            provider_registration_service_test_setup_1.mockUserModel.findOne.mockReturnValue({
                exec: jest.fn().mockResolvedValue(null),
            });
            const mockUserSave = jest.fn().mockResolvedValue(provider_registration_service_test_setup_1.mockUser);
            provider_registration_service_test_setup_1.mockUserModel.mockReturnValue({
                ...provider_registration_service_test_setup_1.mockUser,
                save: mockUserSave,
            });
            const mockProviderSave = jest.fn().mockResolvedValue(provider_registration_service_test_setup_1.mockProvider);
            provider_registration_service_test_setup_1.mockProviderRegistrationModel.mockReturnValue({
                ...provider_registration_service_test_setup_1.mockProvider,
                save: mockProviderSave,
            });
            const result = await service.step1ProviderInfo(dto);
            expect(result).toBeDefined();
            expect(result.token).toBe('mock-jwt-token');
            expect(result.user.email).toBe(dto.email);
            expect(mockUserSave).toHaveBeenCalled();
            expect(mockProviderSave).toHaveBeenCalled();
            expect(provider_registration_service_test_setup_1.mockJwtService.sign).toHaveBeenCalled();
            expect(provider_registration_service_test_setup_1.mockEmailService.sendProviderRegistrationEmail).toHaveBeenCalled();
        });
        it('should throw ConflictException if user already exists', async () => {
            provider_registration_service_test_setup_1.mockUserModel.findOne.mockReturnValue({
                exec: jest.fn().mockResolvedValue(provider_registration_service_test_setup_1.mockUser),
            });
            await expect(service.step1ProviderInfo(dto)).rejects.toThrow(common_1.ConflictException);
        });
    });
    describe('loginProvider', () => {
        const email = 'provider@example.com';
        const password = 'password123';
        it('should login provider successfully', async () => {
            provider_registration_service_test_setup_1.mockUserModel.findOne.mockReturnValue({
                exec: jest.fn().mockResolvedValue(provider_registration_service_test_setup_1.mockUser),
            });
            provider_registration_service_test_setup_1.mockProviderRegistrationModel.findOne.mockReturnValue({
                exec: jest.fn().mockResolvedValue(provider_registration_service_test_setup_1.mockProvider),
            });
            const result = await service.loginProvider(email, password);
            expect(result).toBeDefined();
            expect(result.token).toBe('mock-jwt-token');
            expect(result.user.email).toBe(email);
            expect(provider_registration_service_test_setup_1.mockJwtService.sign).toHaveBeenCalled();
        });
        it('should throw NotFoundException if user not found', async () => {
            provider_registration_service_test_setup_1.mockUserModel.findOne.mockReturnValue({
                exec: jest.fn().mockResolvedValue(null),
            });
            await expect(service.loginProvider(email, password)).rejects.toThrow(common_1.NotFoundException);
        });
        it('should throw BadRequestException if user is not a provider', async () => {
            const customerUser = { ...provider_registration_service_test_setup_1.mockUser, role: user_schema_1.UserRole.CUSTOMER };
            provider_registration_service_test_setup_1.mockUserModel.findOne.mockReturnValue({
                exec: jest.fn().mockResolvedValue(customerUser),
            });
            await expect(service.loginProvider(email, password)).rejects.toThrow(common_1.BadRequestException);
        });
        it('should create provider registration if it does not exist', async () => {
            provider_registration_service_test_setup_1.mockUserModel.findOne.mockReturnValue({
                exec: jest.fn().mockResolvedValue(provider_registration_service_test_setup_1.mockUser),
            });
            provider_registration_service_test_setup_1.mockProviderRegistrationModel.findOne.mockReturnValue({
                exec: jest.fn().mockResolvedValue(null),
            });
            const mockProviderSave = jest.fn().mockResolvedValue(provider_registration_service_test_setup_1.mockProvider);
            provider_registration_service_test_setup_1.mockProviderRegistrationModel.mockReturnValue({
                ...provider_registration_service_test_setup_1.mockProvider,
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
                ...provider_registration_service_test_setup_1.mockProvider,
                currentStep: 1,
                save: jest.fn().mockResolvedValue({
                    ...provider_registration_service_test_setup_1.mockProvider,
                    ...dto,
                    currentStep: 2,
                }),
                populate: jest.fn().mockResolvedValue({
                    ...provider_registration_service_test_setup_1.mockProvider,
                    ...dto,
                    currentStep: 2,
                }),
            };
            provider_registration_service_test_setup_1.mockProviderRegistrationModel.findOne.mockReturnValue({
                exec: jest.fn().mockResolvedValue(providerWithSave),
            });
            provider_registration_service_test_setup_1.mockCategoryModel.findById.mockReturnValue({
                exec: jest.fn().mockResolvedValue(provider_registration_service_test_setup_1.mockCategory),
            });
            const result = await service.step2BusinessInfo(userId, dto);
            expect(result).toBeDefined();
            expect(providerWithSave.save).toHaveBeenCalled();
            expect(result.currentStep).toBe(2);
        });
        it('should throw NotFoundException if provider not found', async () => {
            provider_registration_service_test_setup_1.mockProviderRegistrationModel.findOne.mockReturnValue({
                exec: jest.fn().mockResolvedValue(null),
            });
            provider_registration_service_test_setup_1.mockUserModel.findById.mockReturnValue({
                exec: jest.fn().mockResolvedValue(null),
            });
            await expect(service.step2BusinessInfo(userId, dto)).rejects.toThrow(common_1.NotFoundException);
        });
        it('should throw BadRequestException if category not found', async () => {
            const providerWithSave = {
                ...provider_registration_service_test_setup_1.mockProvider,
                save: jest.fn().mockResolvedValue(provider_registration_service_test_setup_1.mockProvider),
            };
            provider_registration_service_test_setup_1.mockProviderRegistrationModel.findOne.mockReturnValue({
                exec: jest.fn().mockResolvedValue(providerWithSave),
            });
            provider_registration_service_test_setup_1.mockCategoryModel.findById.mockReturnValue({
                exec: jest.fn().mockResolvedValue(null),
            });
            await expect(service.step2BusinessInfo(userId, dto)).rejects.toThrow(common_1.BadRequestException);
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
                ...provider_registration_service_test_setup_1.mockProvider,
                businessName: 'Clean Pro',
                address: '123 Business St',
                selectedServices: [new mongoose_1.Types.ObjectId('507f1f77bcf86cd799439012')],
                currentStep: 2,
                save: jest.fn().mockResolvedValue({
                    ...provider_registration_service_test_setup_1.mockProvider,
                    documents: dto,
                    currentStep: 3,
                    status: provider_registration_schema_1.ProviderStatus.PENDING,
                }),
                populate: jest.fn().mockResolvedValue({
                    ...provider_registration_service_test_setup_1.mockProvider,
                    documents: dto,
                    currentStep: 3,
                    status: provider_registration_schema_1.ProviderStatus.PENDING,
                }),
            };
            provider_registration_service_test_setup_1.mockProviderRegistrationModel.findOne.mockReturnValue({
                exec: jest.fn().mockResolvedValue(providerWithSave),
            });
            const result = await service.step3Documents(userId, dto);
            expect(result).toBeDefined();
            expect(result.currentStep).toBe(3);
            expect(result.status).toBe(provider_registration_schema_1.ProviderStatus.PENDING);
            expect(provider_registration_service_test_setup_1.mockEmailService.sendProviderRegistrationCompleteEmail).toHaveBeenCalled();
        });
        it('should throw NotFoundException if provider not found', async () => {
            provider_registration_service_test_setup_1.mockProviderRegistrationModel.findOne.mockReturnValue({
                exec: jest.fn().mockResolvedValue(null),
            });
            provider_registration_service_test_setup_1.mockUserModel.findById.mockReturnValue({
                exec: jest.fn().mockResolvedValue(null),
            });
            await expect(service.step3Documents(userId, dto)).rejects.toThrow(common_1.NotFoundException);
        });
        it('should throw BadRequestException if step 2 not completed', async () => {
            const providerWithSave = {
                ...provider_registration_service_test_setup_1.mockProvider,
                businessName: undefined,
                save: jest.fn().mockResolvedValue(provider_registration_service_test_setup_1.mockProvider),
            };
            provider_registration_service_test_setup_1.mockProviderRegistrationModel.findOne.mockReturnValue({
                exec: jest.fn().mockResolvedValue(providerWithSave),
            });
            await expect(service.step3Documents(userId, dto)).rejects.toThrow(common_1.BadRequestException);
        });
    });
    describe('getProviderRegistrationByUserId', () => {
        it('should return provider registration', async () => {
            const userId = '507f1f77bcf86cd799439020';
            const mockQuery = {
                populate: jest.fn().mockReturnThis(),
                lean: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue(provider_registration_service_test_setup_1.mockProvider),
            };
            provider_registration_service_test_setup_1.mockProviderRegistrationModel.findOne.mockReturnValue(mockQuery);
            const result = await service.getProviderRegistrationByUserId(userId);
            expect(result).toEqual(provider_registration_service_test_setup_1.mockProvider);
            expect(provider_registration_service_test_setup_1.mockProviderRegistrationModel.findOne).toHaveBeenCalled();
        });
        it('should throw NotFoundException if provider not found', async () => {
            const userId = '507f1f77bcf86cd799439020';
            const mockQuery = {
                populate: jest.fn().mockReturnThis(),
                lean: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue(null),
            };
            provider_registration_service_test_setup_1.mockProviderRegistrationModel.findOne.mockReturnValue(mockQuery);
            await expect(service.getProviderRegistrationByUserId(userId)).rejects.toThrow(common_1.NotFoundException);
        });
    });
    describe('getProvidersByCategory', () => {
        it('should return providers for a category', async () => {
            const categoryId = '507f1f77bcf86cd799439012';
            const mockQuery = {
                populate: jest.fn().mockReturnThis(),
                lean: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue([provider_registration_service_test_setup_1.mockProvider]),
            };
            provider_registration_service_test_setup_1.mockProviderRegistrationModel.find.mockReturnValue(mockQuery);
            provider_registration_service_test_setup_1.mockBookingModel.countDocuments.mockResolvedValue(5);
            provider_registration_service_test_setup_1.mockBookingModel.find.mockReturnValue({
                select: jest.fn().mockReturnThis(),
                lean: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue([provider_registration_service_test_setup_1.mockBooking]),
            });
            provider_registration_service_test_setup_1.mockServiceModel.find.mockReturnValue({
                select: jest.fn().mockReturnThis(),
                lean: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue([provider_registration_service_test_setup_1.mockService]),
            });
            const result = await service.getProvidersByCategory(categoryId);
            expect(result).toBeDefined();
            expect(Array.isArray(result)).toBe(true);
            expect(provider_registration_service_test_setup_1.mockProviderRegistrationModel.find).toHaveBeenCalled();
        });
        it('should throw BadRequestException for invalid category ID', async () => {
            const invalidCategoryId = 'invalid';
            await expect(service.getProvidersByCategory(invalidCategoryId)).rejects.toThrow(common_1.BadRequestException);
        });
    });
    describe('getAllProviders', () => {
        it('should return all providers', async () => {
            const mockQuery = {
                populate: jest.fn().mockReturnThis(),
                sort: jest.fn().mockReturnThis(),
                lean: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue([provider_registration_service_test_setup_1.mockProvider]),
            };
            provider_registration_service_test_setup_1.mockProviderRegistrationModel.find.mockReturnValue(mockQuery);
            provider_registration_service_test_setup_1.mockBookingModel.countDocuments.mockResolvedValue(5);
            provider_registration_service_test_setup_1.mockBookingModel.find.mockReturnValue({
                select: jest.fn().mockReturnThis(),
                lean: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue([provider_registration_service_test_setup_1.mockBooking]),
            });
            provider_registration_service_test_setup_1.mockServiceModel.find.mockReturnValue({
                select: jest.fn().mockReturnThis(),
                lean: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue([provider_registration_service_test_setup_1.mockService]),
            });
            const result = await service.getAllProviders();
            expect(result).toBeDefined();
            expect(Array.isArray(result)).toBe(true);
            expect(provider_registration_service_test_setup_1.mockProviderRegistrationModel.find).toHaveBeenCalled();
        });
    });
    describe('updateProviderStatus', () => {
        it('should update provider status to APPROVED', async () => {
            const providerId = '507f1f77bcf86cd799439022';
            const status = provider_registration_schema_1.ProviderStatus.APPROVED;
            const mockQuery = {
                populate: jest.fn().mockReturnThis(),
                lean: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue({
                    ...provider_registration_service_test_setup_1.mockProvider,
                    status: provider_registration_schema_1.ProviderStatus.APPROVED,
                }),
            };
            provider_registration_service_test_setup_1.mockProviderRegistrationModel.findByIdAndUpdate.mockReturnValue(mockQuery);
            const result = await service.updateProviderStatus(providerId, status);
            expect(result.status).toBe(provider_registration_schema_1.ProviderStatus.APPROVED);
            expect(provider_registration_service_test_setup_1.mockProviderRegistrationModel.findByIdAndUpdate).toHaveBeenCalled();
            expect(provider_registration_service_test_setup_1.mockEmailService.sendProviderApprovalEmail).toHaveBeenCalled();
        });
        it('should update provider status to REJECTED with reason', async () => {
            const providerId = '507f1f77bcf86cd799439022';
            const status = provider_registration_schema_1.ProviderStatus.REJECTED;
            const rejectionReason = 'Incomplete documentation';
            const mockQuery = {
                populate: jest.fn().mockReturnThis(),
                lean: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue({
                    ...provider_registration_service_test_setup_1.mockProvider,
                    status: provider_registration_schema_1.ProviderStatus.REJECTED,
                    rejectionReason,
                }),
            };
            provider_registration_service_test_setup_1.mockProviderRegistrationModel.findByIdAndUpdate.mockReturnValue(mockQuery);
            const result = await service.updateProviderStatus(providerId, status, rejectionReason);
            expect(result.status).toBe(provider_registration_schema_1.ProviderStatus.REJECTED);
            expect(provider_registration_service_test_setup_1.mockEmailService.sendProviderRejectionEmail).toHaveBeenCalled();
        });
        it('should throw BadRequestException for invalid provider ID', async () => {
            const invalidProviderId = 'invalid';
            await expect(service.updateProviderStatus(invalidProviderId, provider_registration_schema_1.ProviderStatus.APPROVED)).rejects.toThrow(common_1.BadRequestException);
        });
        it('should throw NotFoundException if provider not found', async () => {
            const providerId = '507f1f77bcf86cd799439022';
            const mockQuery = {
                populate: jest.fn().mockReturnThis(),
                lean: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue(null),
            };
            provider_registration_service_test_setup_1.mockProviderRegistrationModel.findByIdAndUpdate.mockReturnValue(mockQuery);
            await expect(service.updateProviderStatus(providerId, provider_registration_schema_1.ProviderStatus.APPROVED)).rejects.toThrow(common_1.NotFoundException);
        });
    });
});
//# sourceMappingURL=provider-registration.service.spec.js.map
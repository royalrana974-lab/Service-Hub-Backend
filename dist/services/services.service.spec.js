"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const services_service_1 = require("./services.service");
const services_service_test_setup_1 = require("./services.service.test-setup");
const user_schema_1 = require("../user/schemas/user.schema");
const provider_registration_schema_1 = require("../provider-registration/schemas/provider-registration.schema");
describe('ServicesService', () => {
    let service;
    beforeEach(async () => {
        const module = await (0, services_service_test_setup_1.createServicesTestModule)();
        service = module.get(services_service_1.ServicesService);
    });
    afterEach(() => {
        (0, services_service_test_setup_1.resetServiceMocks)();
    });
    describe('create', () => {
        it('should create a new service', async () => {
            const dto = {
                name: 'House Cleaning',
                categoryId: '507f1f77bcf86cd799439012',
                description: 'Professional cleaning',
                price: 50,
            };
            services_service_test_setup_1.mockCategoryModel.findById.mockReturnValue({
                exec: jest.fn().mockResolvedValue(services_service_test_setup_1.mockCategory),
            });
            const mockSave = jest.fn().mockResolvedValue(services_service_test_setup_1.mockService);
            services_service_test_setup_1.mockServiceModel.mockReturnValue({
                ...services_service_test_setup_1.mockService,
                save: mockSave,
            });
            const result = await service.create(dto);
            expect(result).toBeDefined();
            expect(services_service_test_setup_1.mockCategoryModel.findById).toHaveBeenCalledWith(dto.categoryId);
            expect(mockSave).toHaveBeenCalled();
        });
        it('should throw NotFoundException if category not found', async () => {
            const dto = {
                name: 'House Cleaning',
                categoryId: '507f1f77bcf86cd799439012',
            };
            services_service_test_setup_1.mockCategoryModel.findById.mockReturnValue({
                exec: jest.fn().mockResolvedValue(null),
            });
            await expect(service.create(dto)).rejects.toThrow(common_1.NotFoundException);
        });
        it('should throw NotFoundException for invalid categoryId format (findById returns null)', async () => {
            const dto = {
                name: 'House Cleaning',
                categoryId: 'invalid-id',
            };
            services_service_test_setup_1.mockCategoryModel.findById.mockReturnValue({
                exec: jest.fn().mockResolvedValue(null),
            });
            await expect(service.create(dto)).rejects.toThrow(common_1.NotFoundException);
        });
    });
    describe('findAll', () => {
        it('should return all services with populated category', async () => {
            const services = [services_service_test_setup_1.mockService];
            const mockQuery = {
                populate: jest.fn().mockReturnThis(),
                sort: jest.fn().mockReturnThis(),
                lean: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue(services),
            };
            services_service_test_setup_1.mockServiceModel.find.mockReturnValue(mockQuery);
            const result = await service.findAll();
            expect(result).toEqual(services);
            expect(services_service_test_setup_1.mockServiceModel.find).toHaveBeenCalled();
            expect(mockQuery.populate).toHaveBeenCalledWith('categoryId', 'name refId icon');
            expect(mockQuery.sort).toHaveBeenCalledWith({ createdAt: -1 });
        });
    });
    describe('findById', () => {
        it('should return service by id', async () => {
            const id = '507f1f77bcf86cd799439011';
            const mockQuery = {
                populate: jest.fn().mockReturnThis(),
                lean: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue(services_service_test_setup_1.mockService),
            };
            services_service_test_setup_1.mockServiceModel.findById.mockReturnValue(mockQuery);
            const result = await service.findById(id);
            expect(result).toEqual(services_service_test_setup_1.mockService);
            expect(services_service_test_setup_1.mockServiceModel.findById).toHaveBeenCalledWith(id);
        });
        it('should throw NotFoundException if service not found', async () => {
            const id = '507f1f77bcf86cd799439012';
            const mockQuery = {
                populate: jest.fn().mockReturnThis(),
                lean: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue(null),
            };
            services_service_test_setup_1.mockServiceModel.findById.mockReturnValue(mockQuery);
            await expect(service.findById(id)).rejects.toThrow(common_1.NotFoundException);
        });
        it('should throw BadRequestException for invalid id format', async () => {
            const id = 'invalid-id';
            await expect(service.findById(id)).rejects.toThrow(common_1.BadRequestException);
        });
    });
    describe('findByCategoryId', () => {
        it('should return services by category id', async () => {
            const categoryId = '507f1f77bcf86cd799439012';
            const services = [services_service_test_setup_1.mockService];
            const mockQuery = {
                find: jest.fn().mockReturnThis(),
                populate: jest.fn().mockReturnThis(),
                sort: jest.fn().mockReturnThis(),
                lean: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue(services),
            };
            services_service_test_setup_1.mockCategoryModel.findById.mockReturnValue({
                exec: jest.fn().mockResolvedValue(services_service_test_setup_1.mockCategory),
            });
            services_service_test_setup_1.mockServiceModel.find.mockReturnValue(mockQuery);
            const result = await service.findByCategoryId(categoryId);
            expect(result).toEqual(services);
            expect(services_service_test_setup_1.mockCategoryModel.findById).toHaveBeenCalledWith(categoryId);
            expect(services_service_test_setup_1.mockServiceModel.find).toHaveBeenCalled();
        });
        it('should throw NotFoundException if category not found', async () => {
            const categoryId = '507f1f77bcf86cd799439012';
            services_service_test_setup_1.mockCategoryModel.findById.mockReturnValue({
                exec: jest.fn().mockResolvedValue(null),
            });
            await expect(service.findByCategoryId(categoryId)).rejects.toThrow(common_1.NotFoundException);
        });
    });
    describe('update', () => {
        it('should update service', async () => {
            const id = '507f1f77bcf86cd799439011';
            const dto = {
                name: 'Updated Service',
                price: 75,
            };
            const mockQuery = {
                populate: jest.fn().mockReturnThis(),
                lean: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue({ ...services_service_test_setup_1.mockService, ...dto }),
            };
            services_service_test_setup_1.mockServiceModel.findByIdAndUpdate.mockReturnValue(mockQuery);
            const result = await service.update(id, dto);
            expect(result).toBeDefined();
            expect(services_service_test_setup_1.mockServiceModel.findByIdAndUpdate).toHaveBeenCalledWith(id, dto, { new: true });
        });
        it('should validate categoryId when updating', async () => {
            const id = '507f1f77bcf86cd799439011';
            const dto = {
                categoryId: '507f1f77bcf86cd799439012',
            };
            services_service_test_setup_1.mockCategoryModel.findById.mockReturnValue({
                exec: jest.fn().mockResolvedValue(services_service_test_setup_1.mockCategory),
            });
            const mockQuery = {
                populate: jest.fn().mockReturnThis(),
                lean: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue(services_service_test_setup_1.mockService),
            };
            services_service_test_setup_1.mockServiceModel.findByIdAndUpdate.mockReturnValue(mockQuery);
            await service.update(id, dto);
            expect(services_service_test_setup_1.mockCategoryModel.findById).toHaveBeenCalled();
            expect(services_service_test_setup_1.mockCategoryModel.findById.mock.calls.length).toBeGreaterThan(0);
        });
        it('should throw NotFoundException if service not found', async () => {
            const id = '507f1f77bcf86cd799439012';
            const dto = { name: 'Updated' };
            const mockQuery = {
                populate: jest.fn().mockReturnThis(),
                lean: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue(null),
            };
            services_service_test_setup_1.mockServiceModel.findByIdAndUpdate.mockReturnValue(mockQuery);
            await expect(service.update(id, dto)).rejects.toThrow(common_1.NotFoundException);
        });
    });
    describe('delete', () => {
        it('should delete service', async () => {
            const id = '507f1f77bcf86cd799439011';
            services_service_test_setup_1.mockServiceModel.findByIdAndDelete.mockReturnValue({
                exec: jest.fn().mockResolvedValue(services_service_test_setup_1.mockService),
            });
            await service.delete(id);
            expect(services_service_test_setup_1.mockServiceModel.findByIdAndDelete).toHaveBeenCalledWith(id);
        });
        it('should throw NotFoundException if service not found', async () => {
            const id = '507f1f77bcf86cd799439012';
            services_service_test_setup_1.mockServiceModel.findByIdAndDelete.mockReturnValue({
                exec: jest.fn().mockResolvedValue(null),
            });
            await expect(service.delete(id)).rejects.toThrow(common_1.NotFoundException);
        });
    });
    describe('getPublicStats', () => {
        it('should return public statistics', async () => {
            const servicesWithRating = [
                { ...services_service_test_setup_1.mockService, rating: 4.5 },
                { ...services_service_test_setup_1.mockService, rating: 4.0 },
            ];
            services_service_test_setup_1.mockUserModel.countDocuments = jest.fn().mockResolvedValue(10);
            services_service_test_setup_1.mockProviderRegistrationModel.countDocuments = jest.fn().mockResolvedValue(5);
            services_service_test_setup_1.mockServiceModel.countDocuments = jest.fn().mockResolvedValue(20);
            services_service_test_setup_1.mockServiceModel.find.mockReturnValue({
                lean: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue(servicesWithRating),
            });
            const result = await service.getPublicStats();
            expect(result).toEqual({
                totalCustomers: 10,
                totalProviders: 5,
                totalServices: 20,
                averageRating: 4.3,
            });
            expect(services_service_test_setup_1.mockUserModel.countDocuments).toHaveBeenCalledWith({ role: user_schema_1.UserRole.CUSTOMER });
            expect(services_service_test_setup_1.mockProviderRegistrationModel.countDocuments).toHaveBeenCalledWith({
                status: provider_registration_schema_1.ProviderStatus.APPROVED,
            });
        });
        it('should return default rating when no services have ratings', async () => {
            services_service_test_setup_1.mockUserModel.countDocuments = jest.fn().mockResolvedValue(0);
            services_service_test_setup_1.mockProviderRegistrationModel.countDocuments = jest.fn().mockResolvedValue(0);
            services_service_test_setup_1.mockServiceModel.countDocuments = jest.fn().mockResolvedValue(0);
            services_service_test_setup_1.mockServiceModel.find.mockReturnValue({
                lean: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue([]),
            });
            const result = await service.getPublicStats();
            expect(result.averageRating).toBe(4.8);
        });
    });
});
//# sourceMappingURL=services.service.spec.js.map
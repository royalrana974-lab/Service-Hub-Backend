"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const categories_service_1 = require("./categories.service");
const categories_service_test_setup_1 = require("./categories.service.test-setup");
describe('CategoriesService', () => {
    let service;
    beforeEach(async () => {
        const module = await (0, categories_service_test_setup_1.createCategoriesTestModule)();
        service = module.get(categories_service_1.CategoriesService);
    });
    afterEach(() => {
        (0, categories_service_test_setup_1.resetCategoryMocks)();
    });
    describe('create', () => {
        it('should create a new category', async () => {
            const dto = {
                refId: 'plumbing',
                name: 'Plumbing',
                description: 'Plumbing services',
                icon: 'plumbing',
            };
            categories_service_test_setup_1.mockCategoryModel.exists.mockResolvedValue(null);
            const mockSave = jest.fn().mockResolvedValue(categories_service_test_setup_1.mockCategory);
            categories_service_test_setup_1.mockCategoryModel.mockReturnValue({
                ...categories_service_test_setup_1.mockCategory,
                save: mockSave,
            });
            const result = await service.create(dto);
            expect(result).toBeDefined();
            expect(categories_service_test_setup_1.mockCategoryModel.exists).toHaveBeenCalledWith({ refId: dto.refId });
            expect(mockSave).toHaveBeenCalled();
        });
        it('should throw ConflictException if refId already exists', async () => {
            const dto = {
                refId: 'cleaning',
                name: 'Cleaning',
            };
            categories_service_test_setup_1.mockCategoryModel.exists.mockResolvedValue({ _id: '507f1f77bcf86cd799439011' });
            await expect(service.create(dto)).rejects.toThrow(common_1.ConflictException);
            expect(categories_service_test_setup_1.mockCategoryModel.exists).toHaveBeenCalledWith({ refId: dto.refId });
        });
    });
    describe('findAll', () => {
        it('should return all categories sorted by name', async () => {
            const categories = [categories_service_test_setup_1.mockCategory, { ...categories_service_test_setup_1.mockCategory, refId: 'plumbing', name: 'Plumbing' }];
            const mockQuery = {
                sort: jest.fn().mockReturnThis(),
                lean: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue(categories),
            };
            categories_service_test_setup_1.mockCategoryModel.find.mockReturnValue(mockQuery);
            const result = await service.findAll();
            expect(result).toEqual(categories);
            expect(categories_service_test_setup_1.mockCategoryModel.find).toHaveBeenCalled();
            expect(mockQuery.sort).toHaveBeenCalledWith({ name: 1 });
        });
    });
    describe('findById', () => {
        it('should return category by id', async () => {
            const id = '507f1f77bcf86cd799439011';
            const mockQuery = {
                lean: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue(categories_service_test_setup_1.mockCategory),
            };
            categories_service_test_setup_1.mockCategoryModel.findById.mockReturnValue(mockQuery);
            const result = await service.findById(id);
            expect(result).toEqual(categories_service_test_setup_1.mockCategory);
            expect(categories_service_test_setup_1.mockCategoryModel.findById).toHaveBeenCalledWith(id);
        });
        it('should throw NotFoundException if category not found', async () => {
            const id = '507f1f77bcf86cd799439012';
            const mockQuery = {
                lean: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue(null),
            };
            categories_service_test_setup_1.mockCategoryModel.findById.mockReturnValue(mockQuery);
            await expect(service.findById(id)).rejects.toThrow(common_1.NotFoundException);
        });
    });
    describe('findByRefId', () => {
        it('should return category by refId', async () => {
            const refId = 'cleaning';
            const mockQuery = {
                lean: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue(categories_service_test_setup_1.mockCategory),
            };
            categories_service_test_setup_1.mockCategoryModel.findOne.mockReturnValue(mockQuery);
            const result = await service.findByRefId(refId);
            expect(result).toEqual(categories_service_test_setup_1.mockCategory);
            expect(categories_service_test_setup_1.mockCategoryModel.findOne).toHaveBeenCalledWith({ refId });
        });
        it('should throw NotFoundException if category not found', async () => {
            const refId = 'nonexistent';
            const mockQuery = {
                lean: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue(null),
            };
            categories_service_test_setup_1.mockCategoryModel.findOne.mockReturnValue(mockQuery);
            await expect(service.findByRefId(refId)).rejects.toThrow(common_1.NotFoundException);
        });
    });
    describe('seedDefaults', () => {
        it('should insert new categories and skip existing ones', async () => {
            categories_service_test_setup_1.mockCategoryModel.exists
                .mockResolvedValueOnce({ _id: '507f1f77bcf86cd799439011' })
                .mockResolvedValueOnce({ _id: '507f1f77bcf86cd799439012' })
                .mockResolvedValueOnce({ _id: '507f1f77bcf86cd799439013' })
                .mockResolvedValueOnce(null)
                .mockResolvedValueOnce(null)
                .mockResolvedValueOnce(null)
                .mockResolvedValueOnce(null);
            categories_service_test_setup_1.mockCategoryModel.create.mockResolvedValue(categories_service_test_setup_1.mockCategory);
            const result = await service.seedDefaults();
            expect(result.inserted).toBe(4);
            expect(result.skipped).toBe(3);
            expect(categories_service_test_setup_1.mockCategoryModel.exists).toHaveBeenCalledTimes(7);
            expect(categories_service_test_setup_1.mockCategoryModel.create).toHaveBeenCalledTimes(4);
        });
        it('should skip all categories if they all exist', async () => {
            categories_service_test_setup_1.mockCategoryModel.exists.mockResolvedValue({ _id: '507f1f77bcf86cd799439011' });
            const result = await service.seedDefaults();
            expect(result.inserted).toBe(0);
            expect(result.skipped).toBe(7);
            expect(categories_service_test_setup_1.mockCategoryModel.create).not.toHaveBeenCalled();
        });
    });
});
//# sourceMappingURL=categories.service.spec.js.map
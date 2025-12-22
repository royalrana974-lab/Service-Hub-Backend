"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const service_reviews_service_1 = require("./service-reviews.service");
const service_reviews_service_test_setup_1 = require("./service-reviews.service.test-setup");
const mongoose_1 = require("mongoose");
describe('ServiceReviewsService', () => {
    let service;
    beforeEach(async () => {
        (0, service_reviews_service_test_setup_1.resetReviewMocks)();
        service_reviews_service_test_setup_1.mockReviewModel.findOne = jest.fn().mockResolvedValue(null);
        const module = await (0, service_reviews_service_test_setup_1.createServiceReviewsTestModule)();
        service = module.get(service_reviews_service_1.ServiceReviewsService);
    });
    afterEach(() => {
        (0, service_reviews_service_test_setup_1.resetReviewMocks)();
    });
    describe('create', () => {
        it('should create a new review', async () => {
            const dto = {
                serviceId: '507f1f77bcf86cd799439012',
                rating: 4.5,
                review: 'Great service!',
            };
            const userId = '507f1f77bcf86cd799439013';
            jest.clearAllMocks();
            service_reviews_service_test_setup_1.mockServiceModel.findById.mockReturnValue({
                exec: jest.fn().mockResolvedValue(service_reviews_service_test_setup_1.mockService),
            });
            service_reviews_service_test_setup_1.mockUserModel.findById.mockReturnValue({
                exec: jest.fn().mockResolvedValue(service_reviews_service_test_setup_1.mockUser),
            });
            service_reviews_service_test_setup_1.mockReviewModel.findOne = jest.fn().mockResolvedValue(null);
            service_reviews_service_test_setup_1.mockReviewModel.find.mockReturnValue({
                lean: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue([]),
            });
            service_reviews_service_test_setup_1.mockServiceModel.findByIdAndUpdate.mockReturnValue({
                exec: jest.fn().mockResolvedValue(service_reviews_service_test_setup_1.mockService),
            });
            const mockSave = jest.fn().mockResolvedValue(service_reviews_service_test_setup_1.mockReview);
            service_reviews_service_test_setup_1.mockReviewModel.mockReturnValue({
                ...service_reviews_service_test_setup_1.mockReview,
                save: mockSave,
            });
            const result = await service.create(dto, userId);
            expect(result).toBeDefined();
            expect(service_reviews_service_test_setup_1.mockServiceModel.findById).toHaveBeenCalledWith(dto.serviceId);
            expect(service_reviews_service_test_setup_1.mockUserModel.findById).toHaveBeenCalledWith(userId);
            expect(service_reviews_service_test_setup_1.mockReviewModel.findOne).toHaveBeenCalledWith({
                serviceId: new mongoose_1.Types.ObjectId(dto.serviceId),
                userId: new mongoose_1.Types.ObjectId(userId),
            });
            expect(mockSave).toHaveBeenCalled();
        });
        it('should throw NotFoundException if service not found', async () => {
            const dto = {
                serviceId: '507f1f77bcf86cd799439012',
                rating: 4.5,
            };
            const userId = '507f1f77bcf86cd799439013';
            service_reviews_service_test_setup_1.mockServiceModel.findById.mockReturnValue({
                exec: jest.fn().mockResolvedValue(null),
            });
            service_reviews_service_test_setup_1.mockUserModel.findById.mockReturnValue({
                exec: jest.fn().mockResolvedValue(service_reviews_service_test_setup_1.mockUser),
            });
            await expect(service.create(dto, userId)).rejects.toThrow(common_1.NotFoundException);
        });
        it('should throw NotFoundException if user not found', async () => {
            const dto = {
                serviceId: '507f1f77bcf86cd799439012',
                rating: 4.5,
            };
            const userId = '507f1f77bcf86cd799439013';
            service_reviews_service_test_setup_1.mockServiceModel.findById.mockReturnValue({
                exec: jest.fn().mockResolvedValue(service_reviews_service_test_setup_1.mockService),
            });
            service_reviews_service_test_setup_1.mockUserModel.findById.mockReturnValue({
                exec: jest.fn().mockResolvedValue(null),
            });
            await expect(service.create(dto, userId)).rejects.toThrow(common_1.NotFoundException);
        });
        it('should throw BadRequestException if review already exists', async () => {
            const dto = {
                serviceId: '507f1f77bcf86cd799439012',
                rating: 4.5,
            };
            const userId = '507f1f77bcf86cd799439013';
            service_reviews_service_test_setup_1.mockServiceModel.findById.mockReturnValue({
                exec: jest.fn().mockResolvedValue(service_reviews_service_test_setup_1.mockService),
            });
            service_reviews_service_test_setup_1.mockUserModel.findById.mockReturnValue({
                exec: jest.fn().mockResolvedValue(service_reviews_service_test_setup_1.mockUser),
            });
            service_reviews_service_test_setup_1.mockReviewModel.findOne = jest.fn().mockResolvedValue(service_reviews_service_test_setup_1.mockReview);
            await expect(service.create(dto, userId)).rejects.toThrow(common_1.BadRequestException);
        });
        it('should throw BadRequestException for invalid serviceId format', async () => {
            const dto = {
                serviceId: 'invalid-id',
                rating: 4.5,
            };
            const userId = '507f1f77bcf86cd799439013';
            await expect(service.create(dto, userId)).rejects.toThrow(common_1.BadRequestException);
        });
    });
    describe('findByServiceId', () => {
        it('should return reviews for a service', async () => {
            const serviceId = '507f1f77bcf86cd799439012';
            const reviews = [service_reviews_service_test_setup_1.mockReview];
            const mockQuery = {
                populate: jest.fn().mockReturnThis(),
                sort: jest.fn().mockReturnThis(),
                lean: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue(reviews),
            };
            service_reviews_service_test_setup_1.mockReviewModel.find.mockReturnValue(mockQuery);
            const result = await service.findByServiceId(serviceId);
            expect(result).toEqual(reviews);
            expect(service_reviews_service_test_setup_1.mockReviewModel.find).toHaveBeenCalledWith({
                serviceId: new mongoose_1.Types.ObjectId(serviceId),
            });
        });
        it('should throw BadRequestException for invalid serviceId format', async () => {
            const serviceId = 'invalid-id';
            await expect(service.findByServiceId(serviceId)).rejects.toThrow(common_1.BadRequestException);
        });
    });
    describe('findByUserId', () => {
        it('should return reviews by a user', async () => {
            const userId = '507f1f77bcf86cd799439013';
            const reviews = [service_reviews_service_test_setup_1.mockReview];
            const mockQuery = {
                populate: jest.fn().mockReturnThis(),
                sort: jest.fn().mockReturnThis(),
                lean: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue(reviews),
            };
            service_reviews_service_test_setup_1.mockReviewModel.find.mockReturnValue(mockQuery);
            const result = await service.findByUserId(userId);
            expect(result).toEqual(reviews);
            expect(service_reviews_service_test_setup_1.mockReviewModel.find).toHaveBeenCalledWith({
                userId: new mongoose_1.Types.ObjectId(userId),
            });
        });
    });
    describe('findById', () => {
        it('should return review by id', async () => {
            const id = '507f1f77bcf86cd799439011';
            const mockQuery = {
                populate: jest.fn().mockReturnThis(),
                lean: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue(service_reviews_service_test_setup_1.mockReview),
            };
            service_reviews_service_test_setup_1.mockReviewModel.findById.mockReturnValue(mockQuery);
            const result = await service.findById(id);
            expect(result).toEqual(service_reviews_service_test_setup_1.mockReview);
            expect(service_reviews_service_test_setup_1.mockReviewModel.findById).toHaveBeenCalledWith(id);
        });
        it('should throw NotFoundException if review not found', async () => {
            const id = '507f1f77bcf86cd799439012';
            const mockQuery = {
                populate: jest.fn().mockReturnThis(),
                lean: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue(null),
            };
            service_reviews_service_test_setup_1.mockReviewModel.findById.mockReturnValue(mockQuery);
            await expect(service.findById(id)).rejects.toThrow(common_1.NotFoundException);
        });
    });
});
//# sourceMappingURL=service-reviews.service.spec.js.map
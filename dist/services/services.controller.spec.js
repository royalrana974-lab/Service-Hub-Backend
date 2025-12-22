"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const services_controller_1 = require("./services.controller");
const services_service_1 = require("./services.service");
describe('ServicesController', () => {
    let controller;
    let service;
    const mockServicesService = {
        create: jest.fn(),
        findAll: jest.fn(),
        findById: jest.fn(),
        findByCategoryId: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        getPublicStats: jest.fn(),
    };
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            controllers: [services_controller_1.ServicesController],
            providers: [
                {
                    provide: services_service_1.ServicesService,
                    useValue: mockServicesService,
                },
            ],
        }).compile();
        controller = module.get(services_controller_1.ServicesController);
        service = module.get(services_service_1.ServicesService);
    });
    afterEach(() => {
        jest.clearAllMocks();
    });
    it('should be defined', () => {
        expect(controller).toBeDefined();
    });
    describe('create', () => {
        it('should create a service', async () => {
            const dto = {
                name: 'House Cleaning',
                categoryId: '507f1f77bcf86cd799439012',
                description: 'Professional cleaning',
                price: 50,
            };
            const expectedResult = {
                _id: '507f1f77bcf86cd799439011',
                ...dto,
            };
            mockServicesService.create.mockResolvedValue(expectedResult);
            const result = await controller.create(dto);
            expect(result).toEqual(expectedResult);
            expect(mockServicesService.create).toHaveBeenCalledWith(dto);
        });
    });
    describe('findAll', () => {
        it('should return all services', async () => {
            const expectedResult = [
                {
                    _id: '507f1f77bcf86cd799439011',
                    name: 'House Cleaning',
                },
            ];
            mockServicesService.findAll.mockResolvedValue(expectedResult);
            const result = await controller.findAll();
            expect(result).toEqual(expectedResult);
            expect(mockServicesService.findAll).toHaveBeenCalled();
        });
    });
    describe('findById', () => {
        it('should return a service by id', async () => {
            const id = '507f1f77bcf86cd799439011';
            const expectedResult = {
                _id: id,
                name: 'House Cleaning',
            };
            mockServicesService.findById.mockResolvedValue(expectedResult);
            const result = await controller.findById(id);
            expect(result).toEqual(expectedResult);
            expect(mockServicesService.findById).toHaveBeenCalledWith(id);
        });
    });
    describe('findByCategoryId', () => {
        it('should return services by category id', async () => {
            const categoryId = '507f1f77bcf86cd799439012';
            const expectedResult = [
                {
                    _id: '507f1f77bcf86cd799439011',
                    name: 'House Cleaning',
                    categoryId,
                },
            ];
            mockServicesService.findByCategoryId.mockResolvedValue(expectedResult);
            const result = await controller.findByCategoryId(categoryId);
            expect(result).toEqual(expectedResult);
            expect(mockServicesService.findByCategoryId).toHaveBeenCalledWith(categoryId);
        });
    });
    describe('update', () => {
        it('should update a service', async () => {
            const id = '507f1f77bcf86cd799439011';
            const dto = {
                name: 'Updated Cleaning',
            };
            const expectedResult = {
                _id: id,
                name: 'Updated Cleaning',
            };
            mockServicesService.update.mockResolvedValue(expectedResult);
            const result = await controller.update(id, dto);
            expect(result).toEqual(expectedResult);
            expect(mockServicesService.update).toHaveBeenCalledWith(id, dto);
        });
    });
    describe('delete', () => {
        it('should delete a service', async () => {
            const id = '507f1f77bcf86cd799439011';
            mockServicesService.delete.mockResolvedValue(undefined);
            const result = await controller.delete(id);
            expect(result).toEqual({ message: 'Service deleted successfully' });
            expect(mockServicesService.delete).toHaveBeenCalledWith(id);
        });
    });
    describe('getPublicStats', () => {
        it('should return public stats', async () => {
            const expectedResult = {
                totalServices: 10,
                totalCategories: 5,
                averageRating: 4.5,
            };
            mockServicesService.getPublicStats.mockResolvedValue(expectedResult);
            const result = await controller.getPublicStats();
            expect(result).toEqual(expectedResult);
            expect(mockServicesService.getPublicStats).toHaveBeenCalled();
        });
    });
});
//# sourceMappingURL=services.controller.spec.js.map
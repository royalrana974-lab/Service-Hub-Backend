"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const categories_controller_1 = require("./categories.controller");
const categories_service_1 = require("./categories.service");
describe('CategoriesController', () => {
    let controller;
    let service;
    const mockCategoriesService = {
        create: jest.fn(),
        findAll: jest.fn(),
        findById: jest.fn(),
        findByRefId: jest.fn(),
        seedDefaults: jest.fn(),
    };
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            controllers: [categories_controller_1.CategoriesController],
            providers: [
                {
                    provide: categories_service_1.CategoriesService,
                    useValue: mockCategoriesService,
                },
            ],
        }).compile();
        controller = module.get(categories_controller_1.CategoriesController);
        service = module.get(categories_service_1.CategoriesService);
    });
    afterEach(() => {
        jest.clearAllMocks();
    });
    it('should be defined', () => {
        expect(controller).toBeDefined();
    });
    describe('create', () => {
        it('should create a category', async () => {
            const dto = {
                refId: 'cleaning',
                name: 'Cleaning',
                icon: 'cleaning',
            };
            const expectedResult = {
                _id: '507f1f77bcf86cd799439012',
                ...dto,
            };
            mockCategoriesService.create.mockResolvedValue(expectedResult);
            const result = await controller.create(dto);
            expect(result).toEqual(expectedResult);
            expect(mockCategoriesService.create).toHaveBeenCalledWith(dto);
        });
    });
    describe('findAll', () => {
        it('should return all categories', async () => {
            const expectedResult = [
                {
                    _id: '507f1f77bcf86cd799439012',
                    refId: 'cleaning',
                    name: 'Cleaning',
                },
            ];
            mockCategoriesService.findAll.mockResolvedValue(expectedResult);
            const result = await controller.findAll();
            expect(result).toEqual(expectedResult);
            expect(mockCategoriesService.findAll).toHaveBeenCalled();
        });
    });
    describe('findById', () => {
        it('should return a category by id', async () => {
            const id = '507f1f77bcf86cd799439012';
            const expectedResult = {
                _id: id,
                refId: 'cleaning',
                name: 'Cleaning',
            };
            mockCategoriesService.findById.mockResolvedValue(expectedResult);
            const result = await controller.findById(id);
            expect(result).toEqual(expectedResult);
            expect(mockCategoriesService.findById).toHaveBeenCalledWith(id);
        });
    });
    describe('findByRefId', () => {
        it('should return a category by refId', async () => {
            const refId = 'cleaning';
            const expectedResult = {
                _id: '507f1f77bcf86cd799439012',
                refId,
                name: 'Cleaning',
            };
            mockCategoriesService.findByRefId.mockResolvedValue(expectedResult);
            const result = await controller.findByRefId(refId);
            expect(result).toEqual(expectedResult);
            expect(mockCategoriesService.findByRefId).toHaveBeenCalledWith(refId);
        });
    });
    describe('seedDefaults', () => {
        it('should seed default categories', async () => {
            const expectedResult = {
                inserted: 7,
                skipped: 0,
            };
            mockCategoriesService.seedDefaults.mockResolvedValue(expectedResult);
            const result = await controller.seedDefaults();
            expect(result).toEqual(expectedResult);
            expect(mockCategoriesService.seedDefaults).toHaveBeenCalled();
        });
    });
});
//# sourceMappingURL=categories.controller.spec.js.map
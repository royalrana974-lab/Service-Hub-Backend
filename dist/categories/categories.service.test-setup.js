"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mockCategoryModel = exports.mockCategory = void 0;
exports.createCategoriesTestModule = createCategoriesTestModule;
exports.resetCategoryMocks = resetCategoryMocks;
const testing_1 = require("@nestjs/testing");
const mongoose_1 = require("@nestjs/mongoose");
const categories_service_1 = require("./categories.service");
const category_schema_1 = require("./schemas/category.schema");
exports.mockCategory = {
    _id: '507f1f77bcf86cd799439011',
    refId: 'cleaning',
    name: 'Cleaning',
    description: 'Cleaning services',
    icon: 'cleaning',
    createdAt: new Date(),
    updatedAt: new Date(),
    toObject: jest.fn().mockReturnThis(),
};
exports.mockCategoryModel = jest.fn().mockImplementation(() => exports.mockCategory);
exports.mockCategoryModel.findOne = jest.fn();
exports.mockCategoryModel.findById = jest.fn();
exports.mockCategoryModel.find = jest.fn();
exports.mockCategoryModel.exists = jest.fn();
exports.mockCategoryModel.create = jest.fn();
exports.mockCategoryModel.exec = jest.fn();
async function createCategoriesTestModule() {
    return testing_1.Test.createTestingModule({
        providers: [
            categories_service_1.CategoriesService,
            {
                provide: (0, mongoose_1.getModelToken)(category_schema_1.Category.name),
                useValue: exports.mockCategoryModel,
            },
        ],
    }).compile();
}
function resetCategoryMocks() {
    jest.clearAllMocks();
}
//# sourceMappingURL=categories.service.test-setup.js.map
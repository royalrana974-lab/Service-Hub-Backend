"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mockProviderRegistrationModel = exports.mockUserModel = exports.mockCategoryModel = exports.mockServiceModel = exports.mockCategory = exports.mockService = void 0;
exports.createServicesTestModule = createServicesTestModule;
exports.resetServiceMocks = resetServiceMocks;
const testing_1 = require("@nestjs/testing");
const mongoose_1 = require("@nestjs/mongoose");
const services_service_1 = require("./services.service");
const service_schema_1 = require("./schemas/service.schema");
const category_schema_1 = require("../categories/schemas/category.schema");
const user_schema_1 = require("../user/schemas/user.schema");
const provider_registration_schema_1 = require("../provider-registration/schemas/provider-registration.schema");
exports.mockService = {
    _id: '507f1f77bcf86cd799439011',
    name: 'House Cleaning',
    description: 'Professional house cleaning service',
    categoryId: '507f1f77bcf86cd799439012',
    price: 50,
    duration: 120,
    rating: 4.5,
    reviewsCount: 10,
    createdAt: new Date(),
    updatedAt: new Date(),
    save: jest.fn().mockResolvedValue(true),
    toObject: jest.fn().mockReturnThis(),
};
exports.mockCategory = {
    _id: '507f1f77bcf86cd799439012',
    refId: 'cleaning',
    name: 'Cleaning',
    icon: 'cleaning',
};
exports.mockServiceModel = jest.fn().mockImplementation(() => exports.mockService);
exports.mockServiceModel.find = jest.fn();
exports.mockServiceModel.findById = jest.fn();
exports.mockServiceModel.findByIdAndUpdate = jest.fn();
exports.mockServiceModel.findByIdAndDelete = jest.fn();
exports.mockServiceModel.countDocuments = jest.fn().mockResolvedValue(0);
exports.mockServiceModel.exec = jest.fn();
exports.mockCategoryModel = {
    findById: jest.fn(),
    exec: jest.fn(),
};
exports.mockUserModel = {
    countDocuments: jest.fn().mockResolvedValue(0),
};
exports.mockProviderRegistrationModel = {
    countDocuments: jest.fn().mockResolvedValue(0),
};
async function createServicesTestModule() {
    return testing_1.Test.createTestingModule({
        providers: [
            services_service_1.ServicesService,
            {
                provide: (0, mongoose_1.getModelToken)(service_schema_1.Service.name),
                useValue: exports.mockServiceModel,
            },
            {
                provide: (0, mongoose_1.getModelToken)(category_schema_1.Category.name),
                useValue: exports.mockCategoryModel,
            },
            {
                provide: (0, mongoose_1.getModelToken)(user_schema_1.User.name),
                useValue: exports.mockUserModel,
            },
            {
                provide: (0, mongoose_1.getModelToken)(provider_registration_schema_1.ProviderRegistration.name),
                useValue: exports.mockProviderRegistrationModel,
            },
        ],
    }).compile();
}
function resetServiceMocks() {
    jest.clearAllMocks();
}
//# sourceMappingURL=services.service.test-setup.js.map
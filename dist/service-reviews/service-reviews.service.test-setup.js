"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mockUserModel = exports.mockServiceModel = exports.mockReviewModel = exports.mockUser = exports.mockService = exports.mockReview = void 0;
exports.createServiceReviewsTestModule = createServiceReviewsTestModule;
exports.resetReviewMocks = resetReviewMocks;
const testing_1 = require("@nestjs/testing");
const mongoose_1 = require("@nestjs/mongoose");
const service_reviews_service_1 = require("./service-reviews.service");
const service_review_schema_1 = require("./schemas/service-review.schema");
const service_schema_1 = require("../services/schemas/service.schema");
const user_schema_1 = require("../user/schemas/user.schema");
exports.mockReview = {
    _id: '507f1f77bcf86cd799439011',
    serviceId: '507f1f77bcf86cd799439012',
    userId: '507f1f77bcf86cd799439013',
    rating: 4.5,
    review: 'Great service!',
    createdAt: new Date(),
    updatedAt: new Date(),
    save: jest.fn().mockResolvedValue(true),
    toObject: jest.fn().mockReturnThis(),
};
exports.mockService = {
    _id: '507f1f77bcf86cd799439012',
    name: 'House Cleaning',
    categoryId: '507f1f77bcf86cd799439014',
};
exports.mockUser = {
    _id: '507f1f77bcf86cd799439013',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
};
exports.mockReviewModel = jest.fn().mockImplementation(() => exports.mockReview);
exports.mockReviewModel.find = jest.fn();
exports.mockReviewModel.findOne = jest.fn();
exports.mockReviewModel.findById = jest.fn();
exports.mockReviewModel.exec = jest.fn();
exports.mockServiceModel = {
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    exec: jest.fn(),
};
exports.mockUserModel = {
    findById: jest.fn(),
    exec: jest.fn(),
};
async function createServiceReviewsTestModule() {
    return testing_1.Test.createTestingModule({
        providers: [
            service_reviews_service_1.ServiceReviewsService,
            {
                provide: (0, mongoose_1.getModelToken)(service_review_schema_1.ServiceReview.name),
                useValue: exports.mockReviewModel,
            },
            {
                provide: (0, mongoose_1.getModelToken)(service_schema_1.Service.name),
                useValue: exports.mockServiceModel,
            },
            {
                provide: (0, mongoose_1.getModelToken)(user_schema_1.User.name),
                useValue: exports.mockUserModel,
            },
        ],
    }).compile();
}
function resetReviewMocks() {
    jest.clearAllMocks();
    exports.mockReviewModel.findOne = jest.fn().mockResolvedValue(null);
    exports.mockReviewModel.find = jest.fn();
    exports.mockReviewModel.findById = jest.fn();
}
//# sourceMappingURL=service-reviews.service.test-setup.js.map
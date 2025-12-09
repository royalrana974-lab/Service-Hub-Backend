"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mockUser = exports.mockUserModel = void 0;
exports.createUserTestModule = createUserTestModule;
exports.resetUserMocks = resetUserMocks;
const testing_1 = require("@nestjs/testing");
const mongoose_1 = require("@nestjs/mongoose");
const user_service_1 = require("./user.service");
const user_schema_1 = require("./schemas/user.schema");
exports.mockUserModel = jest.fn().mockImplementation(() => exports.mockUser);
exports.mockUserModel.findOne = jest.fn();
exports.mockUserModel.findById = jest.fn();
exports.mockUserModel.findByIdAndUpdate = jest.fn();
exports.mockUserModel.exec = jest.fn();
exports.mockUser = {
    _id: '507f1f77bcf86cd799439011',
    id: '507f1f77bcf86cd799439011',
    phoneNumber: '+1234567890',
    email: 'test@example.com',
    password: '$2b$10$hashedpassword',
    isPhoneVerified: false,
    isEmailVerified: false,
    role: user_schema_1.UserRole.CUSTOMER,
    authMethod: user_schema_1.AuthMethod.PHONE,
    save: jest.fn(),
    toObject: jest.fn(),
};
async function createUserTestModule() {
    return testing_1.Test.createTestingModule({
        providers: [
            user_service_1.UserService,
            {
                provide: (0, mongoose_1.getModelToken)(user_schema_1.User.name),
                useValue: exports.mockUserModel,
            },
        ],
    }).compile();
}
function resetUserMocks() {
    jest.clearAllMocks();
}
//# sourceMappingURL=user.service.test-setup.js.map
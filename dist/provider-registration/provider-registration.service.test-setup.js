"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.mockEmailService = exports.mockJwtService = exports.mockServiceModel = exports.mockBookingModel = exports.mockCategoryModel = exports.mockUserModel = exports.mockProviderRegistrationModel = exports.mockService = exports.mockBooking = exports.mockCategory = exports.mockUser = exports.mockProvider = void 0;
exports.createProviderRegistrationTestModule = createProviderRegistrationTestModule;
exports.resetProviderRegistrationMocks = resetProviderRegistrationMocks;
const testing_1 = require("@nestjs/testing");
const mongoose_1 = require("@nestjs/mongoose");
const provider_registration_schema_1 = require("./schemas/provider-registration.schema");
const user_schema_1 = require("../user/schemas/user.schema");
const category_schema_1 = require("../categories/schemas/category.schema");
const booking_schema_1 = require("../bookings/schemas/booking.schema");
const service_schema_1 = require("../services/schemas/service.schema");
const jwt_1 = require("@nestjs/jwt");
const email_service_1 = require("../email/email.service");
exports.mockProvider = {
    _id: '507f1f77bcf86cd799439022',
    userId: '507f1f77bcf86cd799439020',
    email: 'provider@example.com',
    phoneNumber: '1234567890',
    firstName: 'Jane',
    lastName: 'Smith',
    businessName: 'Clean Pro',
    address: '123 Business St',
    yearsOfExperience: '5',
    selectedServices: ['507f1f77bcf86cd799439012'],
    status: provider_registration_schema_1.ProviderStatus.INCOMPLETE,
    currentStep: 1,
    save: jest.fn().mockResolvedValue(true),
    populate: jest.fn().mockResolvedValue(true),
    toObject: jest.fn().mockReturnThis(),
};
exports.mockUser = {
    _id: '507f1f77bcf86cd799439020',
    email: 'provider@example.com',
    password: 'hashedPassword',
    firstName: 'Jane',
    lastName: 'Smith',
    phoneNumber: '1234567890',
    role: user_schema_1.UserRole.PROVIDER,
    isEmailVerified: false,
    save: jest.fn().mockResolvedValue(true),
    toObject: jest.fn().mockReturnThis(),
};
exports.mockCategory = {
    _id: '507f1f77bcf86cd799439012',
    refId: 'cleaning',
    name: 'Cleaning',
    icon: 'cleaning',
};
exports.mockBooking = {
    _id: '507f1f77bcf86cd799439030',
    serviceId: '507f1f77bcf86cd799439021',
    status: booking_schema_1.BookingStatus.COMPLETED,
};
exports.mockService = {
    _id: '507f1f77bcf86cd799439021',
    name: 'House Cleaning',
    rating: 4.5,
};
exports.mockProviderRegistrationModel = jest.fn().mockImplementation(() => exports.mockProvider);
exports.mockProviderRegistrationModel.findOne = jest.fn();
exports.mockProviderRegistrationModel.findById = jest.fn();
exports.mockProviderRegistrationModel.findByIdAndUpdate = jest.fn();
exports.mockProviderRegistrationModel.find = jest.fn();
exports.mockProviderRegistrationModel.exec = jest.fn();
exports.mockProviderRegistrationModel.sort = jest.fn();
exports.mockProviderRegistrationModel.populate = jest.fn();
exports.mockProviderRegistrationModel.lean = jest.fn();
exports.mockProviderRegistrationModel.select = jest.fn();
exports.mockUserModel = jest.fn().mockImplementation(() => exports.mockUser);
exports.mockUserModel.findOne = jest.fn();
exports.mockUserModel.findById = jest.fn();
exports.mockUserModel.exec = jest.fn();
exports.mockCategoryModel = {
    findById: jest.fn(),
    exec: jest.fn(),
};
exports.mockBookingModel = {
    countDocuments: jest.fn().mockResolvedValue(0),
    find: jest.fn(),
    select: jest.fn(),
    lean: jest.fn(),
    exec: jest.fn(),
};
exports.mockServiceModel = {
    find: jest.fn(),
    select: jest.fn(),
    lean: jest.fn(),
    exec: jest.fn(),
};
exports.mockJwtService = {
    sign: jest.fn().mockReturnValue('mock-jwt-token'),
};
exports.mockEmailService = {
    sendProviderRegistrationEmail: jest.fn().mockResolvedValue(undefined),
    sendProviderRegistrationCompleteEmail: jest.fn().mockResolvedValue(undefined),
    sendProviderApprovalEmail: jest.fn().mockResolvedValue(undefined),
    sendProviderRejectionEmail: jest.fn().mockResolvedValue(undefined),
};
async function createProviderRegistrationTestModule() {
    const { ProviderRegistrationService } = await Promise.resolve().then(() => __importStar(require('./provider-registration.service')));
    return testing_1.Test.createTestingModule({
        providers: [
            ProviderRegistrationService,
            {
                provide: (0, mongoose_1.getModelToken)(provider_registration_schema_1.ProviderRegistration.name),
                useValue: exports.mockProviderRegistrationModel,
            },
            {
                provide: (0, mongoose_1.getModelToken)(user_schema_1.User.name),
                useValue: exports.mockUserModel,
            },
            {
                provide: (0, mongoose_1.getModelToken)(category_schema_1.Category.name),
                useValue: exports.mockCategoryModel,
            },
            {
                provide: (0, mongoose_1.getModelToken)(booking_schema_1.Booking.name),
                useValue: exports.mockBookingModel,
            },
            {
                provide: (0, mongoose_1.getModelToken)(service_schema_1.Service.name),
                useValue: exports.mockServiceModel,
            },
            {
                provide: jwt_1.JwtService,
                useValue: exports.mockJwtService,
            },
            {
                provide: email_service_1.EmailService,
                useValue: exports.mockEmailService,
            },
        ],
    }).compile();
}
function resetProviderRegistrationMocks() {
    jest.clearAllMocks();
    exports.mockProvider.save.mockResolvedValue(exports.mockProvider);
    exports.mockUser.save.mockResolvedValue(exports.mockUser);
    exports.mockJwtService.sign.mockReturnValue('mock-jwt-token');
    exports.mockEmailService.sendProviderRegistrationEmail.mockResolvedValue(undefined);
    exports.mockEmailService.sendProviderRegistrationCompleteEmail.mockResolvedValue(undefined);
    exports.mockEmailService.sendProviderApprovalEmail.mockResolvedValue(undefined);
    exports.mockEmailService.sendProviderRejectionEmail.mockResolvedValue(undefined);
}
//# sourceMappingURL=provider-registration.service.test-setup.js.map
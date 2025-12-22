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
exports.mockEmailService = exports.mockPaymentService = exports.mockProviderRegistrationModel = exports.mockUserModel = exports.mockServiceModel = exports.mockBookingModel = exports.mockProvider = exports.mockUser = exports.mockService = exports.mockBooking = void 0;
exports.createBookingsTestModule = createBookingsTestModule;
exports.resetBookingMocks = resetBookingMocks;
const testing_1 = require("@nestjs/testing");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const booking_schema_1 = require("./schemas/booking.schema");
const service_schema_1 = require("../services/schemas/service.schema");
const user_schema_1 = require("../user/schemas/user.schema");
const provider_registration_schema_1 = require("../provider-registration/schemas/provider-registration.schema");
const payment_service_1 = require("../payment/payment.service");
const email_service_1 = require("../email/email.service");
exports.mockBooking = {
    _id: '507f1f77bcf86cd799439011',
    bookingId: 'B001',
    userId: new mongoose_2.Types.ObjectId('507f1f77bcf86cd799439020'),
    serviceId: new mongoose_2.Types.ObjectId('507f1f77bcf86cd799439021'),
    providerId: new mongoose_2.Types.ObjectId('507f1f77bcf86cd799439022'),
    bookingDate: new Date('2024-12-25'),
    bookingTime: '10:00 AM',
    customerName: 'John Doe',
    customerPhone: '1234567890',
    customerEmail: 'john@example.com',
    customerAddress: '123 Main St',
    amount: 100,
    status: booking_schema_1.BookingStatus.PENDING,
    paymentStatus: booking_schema_1.PaymentStatus.PENDING,
    paymentMethod: booking_schema_1.PaymentMethod.CASH,
    paymentIntentId: undefined,
    save: jest.fn().mockResolvedValue(true),
    toObject: jest.fn().mockReturnThis(),
};
exports.mockService = {
    _id: '507f1f77bcf86cd799439021',
    name: 'House Cleaning',
    description: 'Professional cleaning service',
    categoryId: '507f1f77bcf86cd799439012',
    price: 100,
};
exports.mockUser = {
    _id: '507f1f77bcf86cd799439020',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
};
exports.mockProvider = {
    _id: new mongoose_2.Types.ObjectId('507f1f77bcf86cd799439022'),
    userId: new mongoose_2.Types.ObjectId('507f1f77bcf86cd799439020'),
    businessName: 'Clean Pro',
    firstName: 'Jane',
    lastName: 'Smith',
};
exports.mockBookingModel = jest.fn().mockImplementation(() => exports.mockBooking);
exports.mockBookingModel.findOne = jest.fn();
exports.mockBookingModel.find = jest.fn();
exports.mockBookingModel.findById = jest.fn();
exports.mockBookingModel.findByIdAndUpdate = jest.fn();
exports.mockBookingModel.countDocuments = jest.fn().mockResolvedValue(0);
exports.mockBookingModel.exec = jest.fn();
exports.mockBookingModel.sort = jest.fn();
exports.mockBookingModel.populate = jest.fn();
exports.mockBookingModel.lean = jest.fn();
exports.mockServiceModel = {
    findById: jest.fn(),
};
exports.mockUserModel = {
    findById: jest.fn(),
};
exports.mockProviderRegistrationModel = {
    findById: jest.fn(),
    findOne: jest.fn(),
};
exports.mockPaymentService = {
    getPaymentsByBookingId: jest.fn().mockResolvedValue([]),
    savePayment: jest.fn().mockResolvedValue({}),
};
exports.mockEmailService = {
    sendBookingConfirmationEmail: jest.fn().mockResolvedValue(undefined),
    sendBookingStatusUpdateEmail: jest.fn().mockResolvedValue(undefined),
};
async function createBookingsTestModule() {
    const { BookingsService } = await Promise.resolve().then(() => __importStar(require('./bookings.service')));
    return testing_1.Test.createTestingModule({
        providers: [
            BookingsService,
            {
                provide: (0, mongoose_1.getModelToken)(booking_schema_1.Booking.name),
                useValue: exports.mockBookingModel,
            },
            {
                provide: (0, mongoose_1.getModelToken)(service_schema_1.Service.name),
                useValue: exports.mockServiceModel,
            },
            {
                provide: (0, mongoose_1.getModelToken)(user_schema_1.User.name),
                useValue: exports.mockUserModel,
            },
            {
                provide: (0, mongoose_1.getModelToken)(provider_registration_schema_1.ProviderRegistration.name),
                useValue: exports.mockProviderRegistrationModel,
            },
            {
                provide: payment_service_1.PaymentService,
                useValue: exports.mockPaymentService,
            },
            {
                provide: email_service_1.EmailService,
                useValue: exports.mockEmailService,
            },
        ],
    }).compile();
}
function resetBookingMocks() {
    jest.clearAllMocks();
    exports.mockBooking.save.mockResolvedValue(exports.mockBooking);
    exports.mockPaymentService.getPaymentsByBookingId.mockResolvedValue([]);
    exports.mockPaymentService.savePayment.mockResolvedValue({});
    exports.mockEmailService.sendBookingConfirmationEmail.mockResolvedValue(undefined);
    exports.mockEmailService.sendBookingStatusUpdateEmail.mockResolvedValue(undefined);
}
//# sourceMappingURL=bookings.service.test-setup.js.map
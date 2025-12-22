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
exports.mockStripe = exports.mockConfigService = exports.mockPaymentModel = exports.mockPayment = void 0;
exports.createPaymentTestModule = createPaymentTestModule;
exports.resetPaymentMocks = resetPaymentMocks;
const testing_1 = require("@nestjs/testing");
const mongoose_1 = require("@nestjs/mongoose");
const config_1 = require("@nestjs/config");
const payment_schema_1 = require("./schemas/payment.schema");
const payment_schema_2 = require("./schemas/payment.schema");
exports.mockPayment = {
    _id: '507f1f77bcf86cd799439011',
    paymentIntentId: 'pi_test_123',
    amount: 5000,
    currency: 'eur',
    status: payment_schema_2.PaymentStatus.PENDING,
    paymentMethod: payment_schema_2.PaymentMethod.STRIPE,
    save: jest.fn().mockResolvedValue(true),
    toObject: jest.fn().mockReturnThis(),
};
exports.mockPaymentModel = jest.fn().mockImplementation(() => exports.mockPayment);
exports.mockPaymentModel.findOne = jest.fn();
exports.mockPaymentModel.find = jest.fn();
exports.mockPaymentModel.exec = jest.fn();
exports.mockConfigService = {
    get: jest.fn().mockImplementation((key) => {
        if (key === 'STRIPE_SECRET_KEY') {
            return 'sk_test_1234567890';
        }
        if (key === 'STRIPE_WEBHOOK_SECRET') {
            return 'whsec_test_1234567890';
        }
        return undefined;
    }),
};
exports.mockStripe = {
    paymentIntents: {
        create: jest.fn(),
        retrieve: jest.fn(),
        confirm: jest.fn(),
    },
    customers: {
        create: jest.fn(),
    },
    webhooks: {
        constructEvent: jest.fn(),
    },
};
async function createPaymentTestModule() {
    const { PaymentService } = await Promise.resolve().then(() => __importStar(require('./payment.service')));
    return testing_1.Test.createTestingModule({
        providers: [
            PaymentService,
            {
                provide: (0, mongoose_1.getModelToken)(payment_schema_1.Payment.name),
                useValue: exports.mockPaymentModel,
            },
            {
                provide: config_1.ConfigService,
                useValue: exports.mockConfigService,
            },
        ],
    }).compile();
}
function resetPaymentMocks() {
    jest.clearAllMocks();
    exports.mockPayment.save.mockResolvedValue(exports.mockPayment);
    exports.mockConfigService.get.mockImplementation((key) => {
        if (key === 'STRIPE_SECRET_KEY') {
            return 'sk_test_1234567890';
        }
        if (key === 'STRIPE_WEBHOOK_SECRET') {
            return 'whsec_test_1234567890';
        }
        return undefined;
    });
}
//# sourceMappingURL=payment.service.test-setup.js.map
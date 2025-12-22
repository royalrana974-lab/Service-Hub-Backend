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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const payment_service_1 = require("./payment.service");
const payment_service_test_setup_1 = require("./payment.service.test-setup");
const payment_schema_1 = require("./schemas/payment.schema");
const stripe_1 = __importDefault(require("stripe"));
jest.mock('stripe', () => {
    return jest.fn().mockImplementation(() => ({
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
    }));
});
describe('PaymentService', () => {
    let service;
    let StripeMock;
    beforeEach(async () => {
        (0, payment_service_test_setup_1.resetPaymentMocks)();
        StripeMock = stripe_1.default;
        StripeMock.mockReturnValue(payment_service_test_setup_1.mockStripe);
        const module = await (0, payment_service_test_setup_1.createPaymentTestModule)();
        service = module.get(payment_service_1.PaymentService);
    });
    afterEach(() => {
        (0, payment_service_test_setup_1.resetPaymentMocks)();
    });
    describe('createPaymentIntent', () => {
        it('should create a payment intent', async () => {
            const amount = 50;
            const currency = 'eur';
            const mockPaymentIntent = {
                id: 'pi_test_123',
                amount: 5000,
                currency: 'eur',
                status: 'requires_payment_method',
            };
            payment_service_test_setup_1.mockStripe.paymentIntents.create.mockResolvedValue(mockPaymentIntent);
            const result = await service.createPaymentIntent(amount, currency);
            expect(result).toEqual(mockPaymentIntent);
            expect(StripeMock).toHaveBeenCalledWith('sk_test_1234567890', {
                apiVersion: '2025-11-17.clover',
            });
            expect(payment_service_test_setup_1.mockStripe.paymentIntents.create).toHaveBeenCalledWith({
                amount: 5000,
                currency: 'eur',
                metadata: {},
                automatic_payment_methods: {
                    enabled: true,
                },
            });
        });
        it('should throw BadRequestException for invalid amount', async () => {
            await expect(service.createPaymentIntent(0, 'eur')).rejects.toThrow(common_1.BadRequestException);
            await expect(service.createPaymentIntent(-10, 'eur')).rejects.toThrow(common_1.BadRequestException);
        });
        it('should throw BadRequestException when Stripe is not configured', async () => {
            payment_service_test_setup_1.mockConfigService.get.mockReturnValue(undefined);
            const newModule = await (0, payment_service_test_setup_1.createPaymentTestModule)();
            const newService = newModule.get(payment_service_1.PaymentService);
            await expect(newService.createPaymentIntent(50, 'eur')).rejects.toThrow(common_1.BadRequestException);
        });
    });
    describe('retrievePaymentIntent', () => {
        it('should retrieve a payment intent', async () => {
            const paymentIntentId = 'pi_test_123';
            const mockPaymentIntent = {
                id: paymentIntentId,
                amount: 5000,
                currency: 'eur',
            };
            payment_service_test_setup_1.mockStripe.paymentIntents.retrieve.mockResolvedValue(mockPaymentIntent);
            const result = await service.retrievePaymentIntent(paymentIntentId);
            expect(result).toEqual(mockPaymentIntent);
            expect(payment_service_test_setup_1.mockStripe.paymentIntents.retrieve).toHaveBeenCalledWith(paymentIntentId);
        });
    });
    describe('confirmPaymentIntent', () => {
        it('should confirm a payment intent', async () => {
            const paymentIntentId = 'pi_test_123';
            const mockPaymentIntent = {
                id: paymentIntentId,
                status: 'succeeded',
            };
            payment_service_test_setup_1.mockStripe.paymentIntents.confirm.mockResolvedValue(mockPaymentIntent);
            const result = await service.confirmPaymentIntent(paymentIntentId);
            expect(result).toEqual(mockPaymentIntent);
            expect(payment_service_test_setup_1.mockStripe.paymentIntents.confirm).toHaveBeenCalledWith(paymentIntentId);
        });
    });
    describe('createCustomer', () => {
        it('should create a Stripe customer', async () => {
            const email = 'test@example.com';
            const name = 'John Doe';
            const mockCustomer = {
                id: 'cus_test_123',
                email,
                name,
            };
            payment_service_test_setup_1.mockStripe.customers.create.mockResolvedValue(mockCustomer);
            const result = await service.createCustomer(email, name);
            expect(result).toEqual(mockCustomer);
            expect(payment_service_test_setup_1.mockStripe.customers.create).toHaveBeenCalledWith({
                email,
                name,
                metadata: {},
            });
        });
    });
    describe('savePayment', () => {
        it('should save a payment record', async () => {
            const dto = {
                paymentIntentId: 'pi_test_123',
                amount: 5000,
                currency: 'eur',
                paymentMethod: payment_schema_1.PaymentMethod.STRIPE,
                status: payment_schema_1.PaymentStatus.PENDING,
            };
            const mockSave = jest.fn().mockResolvedValue(payment_service_test_setup_1.mockPayment);
            payment_service_test_setup_1.mockPaymentModel.mockReturnValue({
                ...payment_service_test_setup_1.mockPayment,
                save: mockSave,
            });
            const result = await service.savePayment(dto);
            expect(result).toBeDefined();
            expect(mockSave).toHaveBeenCalled();
        });
        it('should save payment with userId and bookingId', async () => {
            const dto = {
                paymentIntentId: 'pi_test_123',
                amount: 5000,
                currency: 'eur',
                paymentMethod: payment_schema_1.PaymentMethod.STRIPE,
                userId: '507f1f77bcf86cd799439011',
                bookingId: '507f1f77bcf86cd799439012',
            };
            const mockSave = jest.fn().mockResolvedValue(payment_service_test_setup_1.mockPayment);
            payment_service_test_setup_1.mockPaymentModel.mockReturnValue({
                ...payment_service_test_setup_1.mockPayment,
                save: mockSave,
            });
            await service.savePayment(dto);
            expect(mockSave).toHaveBeenCalled();
        });
    });
    describe('updatePaymentStatus', () => {
        it('should update payment status', async () => {
            const paymentIntentId = 'pi_test_123';
            const status = payment_schema_1.PaymentStatus.SUCCEEDED;
            const mockSave = jest.fn().mockResolvedValue({ ...payment_service_test_setup_1.mockPayment, status });
            const paymentWithSave = {
                ...payment_service_test_setup_1.mockPayment,
                status: payment_schema_1.PaymentStatus.PENDING,
                save: mockSave,
            };
            payment_service_test_setup_1.mockPaymentModel.findOne = jest.fn().mockResolvedValue(paymentWithSave);
            const result = await service.updatePaymentStatus(paymentIntentId, status);
            expect(result).toBeDefined();
            expect(paymentWithSave.status).toBe(status);
            expect(mockSave).toHaveBeenCalled();
        });
        it('should throw NotFoundException if payment not found', async () => {
            const paymentIntentId = 'pi_test_123';
            payment_service_test_setup_1.mockPaymentModel.findOne = jest.fn().mockResolvedValue(null);
            await expect(service.updatePaymentStatus(paymentIntentId, payment_schema_1.PaymentStatus.SUCCEEDED)).rejects.toThrow(common_1.NotFoundException);
        });
    });
    describe('getPaymentByIntentId', () => {
        it('should return payment by payment intent id', async () => {
            const paymentIntentId = 'pi_test_123';
            payment_service_test_setup_1.mockPaymentModel.findOne.mockReturnValue({
                exec: jest.fn().mockResolvedValue(payment_service_test_setup_1.mockPayment),
            });
            const result = await service.getPaymentByIntentId(paymentIntentId);
            expect(result).toEqual(payment_service_test_setup_1.mockPayment);
            expect(payment_service_test_setup_1.mockPaymentModel.findOne).toHaveBeenCalledWith({ paymentIntentId });
        });
    });
    describe('getPaymentsByUserId', () => {
        it('should return payments for a user', async () => {
            const userId = '507f1f77bcf86cd799439011';
            const payments = [payment_service_test_setup_1.mockPayment];
            const mockQuery = {
                populate: jest.fn().mockReturnThis(),
                sort: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue(payments),
            };
            payment_service_test_setup_1.mockPaymentModel.find.mockReturnValue(mockQuery);
            const result = await service.getPaymentsByUserId(userId);
            expect(result).toEqual(payments);
            expect(payment_service_test_setup_1.mockPaymentModel.find).toHaveBeenCalled();
        });
    });
    describe('getPaymentsByBookingId', () => {
        it('should return payments for a booking', async () => {
            const bookingId = '507f1f77bcf86cd799439011';
            const payments = [payment_service_test_setup_1.mockPayment];
            const mockQuery = {
                sort: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue(payments),
            };
            payment_service_test_setup_1.mockPaymentModel.find.mockReturnValue(mockQuery);
            const result = await service.getPaymentsByBookingId(bookingId);
            expect(result).toEqual(payments);
            expect(payment_service_test_setup_1.mockPaymentModel.find).toHaveBeenCalled();
        });
    });
    describe('updatePaymentWithBooking', () => {
        it('should update payment with bookingId', async () => {
            const paymentIntentId = 'pi_test_123';
            const bookingId = '507f1f77bcf86cd799439011';
            const mockSave = jest.fn().mockResolvedValue({ ...payment_service_test_setup_1.mockPayment, bookingId });
            const paymentWithSave = {
                ...payment_service_test_setup_1.mockPayment,
                save: mockSave,
            };
            payment_service_test_setup_1.mockPaymentModel.findOne.mockResolvedValue(paymentWithSave);
            const result = await service.updatePaymentWithBooking(paymentIntentId, bookingId);
            expect(result).toBeDefined();
            expect(mockSave).toHaveBeenCalled();
        });
        it('should throw NotFoundException if payment not found', async () => {
            const paymentIntentId = 'pi_test_123';
            const bookingId = '507f1f77bcf86cd799439011';
            payment_service_test_setup_1.mockPaymentModel.findOne.mockResolvedValue(null);
            await expect(service.updatePaymentWithBooking(paymentIntentId, bookingId)).rejects.toThrow(common_1.NotFoundException);
        });
    });
    describe('getAllPayments', () => {
        it('should return all payments', async () => {
            const payments = [payment_service_test_setup_1.mockPayment];
            const mockQuery = {
                populate: jest.fn().mockReturnThis(),
                sort: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue(payments),
            };
            payment_service_test_setup_1.mockPaymentModel.find.mockReturnValue(mockQuery);
            const result = await service.getAllPayments();
            expect(result).toEqual(payments);
            expect(payment_service_test_setup_1.mockPaymentModel.find).toHaveBeenCalled();
        });
    });
    describe('retrievePaymentIntent', () => {
        it('should retrieve payment intent from Stripe', async () => {
            const paymentIntentId = 'pi_test_123';
            const expectedIntent = {
                id: paymentIntentId,
                status: 'succeeded',
                amount: 5000,
            };
            payment_service_test_setup_1.mockStripe.paymentIntents.retrieve.mockResolvedValue(expectedIntent);
            const result = await service.retrievePaymentIntent(paymentIntentId);
            expect(result).toEqual(expectedIntent);
            expect(payment_service_test_setup_1.mockStripe.paymentIntents.retrieve).toHaveBeenCalledWith(paymentIntentId);
        });
    });
    describe('confirmPaymentIntent', () => {
        it('should confirm payment intent', async () => {
            const paymentIntentId = 'pi_test_123';
            const expectedIntent = {
                id: paymentIntentId,
                status: 'succeeded',
            };
            payment_service_test_setup_1.mockStripe.paymentIntents.confirm.mockResolvedValue(expectedIntent);
            const result = await service.confirmPaymentIntent(paymentIntentId);
            expect(result).toEqual(expectedIntent);
            expect(payment_service_test_setup_1.mockStripe.paymentIntents.confirm).toHaveBeenCalledWith(paymentIntentId);
        });
    });
    describe('createCustomer', () => {
        it('should create a Stripe customer', async () => {
            const email = 'customer@example.com';
            const name = 'John Doe';
            const expectedCustomer = {
                id: 'cus_test_123',
                email,
                name,
            };
            payment_service_test_setup_1.mockStripe.customers.create.mockResolvedValue(expectedCustomer);
            const result = await service.createCustomer(email, name);
            expect(result).toEqual(expectedCustomer);
            expect(payment_service_test_setup_1.mockStripe.customers.create).toHaveBeenCalledWith({
                email,
                name,
                metadata: {},
            });
        });
    });
    describe('handleWebhook', () => {
        it('should handle webhook and return event', async () => {
            const payload = 'test-payload';
            const signature = 'test-signature';
            const expectedEvent = {
                id: 'evt_test_123',
                type: 'payment_intent.succeeded',
            };
            payment_service_test_setup_1.mockStripe.webhooks.constructEvent.mockReturnValue(expectedEvent);
            const result = await service.handleWebhook(payload, signature);
            expect(result).toEqual(expectedEvent);
            expect(payment_service_test_setup_1.mockStripe.webhooks.constructEvent).toHaveBeenCalledWith(payload, signature, 'whsec_test_1234567890');
        });
        it('should throw BadRequestException if webhook secret not configured', async () => {
            const payload = 'test-payload';
            const signature = 'test-signature';
            const { mockConfigService } = await Promise.resolve().then(() => __importStar(require('./payment.service.test-setup')));
            mockConfigService.get.mockImplementation((key) => {
                if (key === 'STRIPE_SECRET_KEY') {
                    return 'sk_test_1234567890';
                }
                return undefined;
            });
            await expect(service.handleWebhook(payload, signature)).rejects.toThrow(common_1.BadRequestException);
        });
    });
});
//# sourceMappingURL=payment.service.spec.js.map
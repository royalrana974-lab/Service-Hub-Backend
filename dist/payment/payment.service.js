"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const config_1 = require("@nestjs/config");
const stripe_1 = __importDefault(require("stripe"));
const payment_schema_1 = require("./schemas/payment.schema");
let PaymentService = class PaymentService {
    constructor(configService, paymentModel) {
        this.configService = configService;
        this.paymentModel = paymentModel;
        const stripeSecretKey = this.configService.get('STRIPE_SECRET_KEY');
        if (stripeSecretKey) {
            this.stripe = new stripe_1.default(stripeSecretKey, {
                apiVersion: '2025-11-17.clover',
            });
        }
    }
    ensureStripeInitialized() {
        if (!this.stripe) {
            throw new common_1.BadRequestException('STRIPE_SECRET_KEY is not configured. Please add it to your .env file.');
        }
    }
    async createPaymentIntent(amount, currency = 'eur', metadata) {
        this.ensureStripeInitialized();
        try {
            if (!amount || amount <= 0) {
                throw new common_1.BadRequestException('Amount must be greater than 0');
            }
            const amountInCents = Math.round(amount * 100);
            console.log(`Creating payment intent: ${amount} ${currency} = ${amountInCents} cents`);
            const paymentIntent = await this.stripe.paymentIntents.create({
                amount: amountInCents,
                currency: currency.toLowerCase(),
                metadata: metadata || {},
                automatic_payment_methods: {
                    enabled: true,
                },
            });
            console.log('Stripe payment intent created successfully:', paymentIntent.id);
            return paymentIntent;
        }
        catch (error) {
            console.error('Error creating payment intent:', error);
            if (error instanceof common_1.BadRequestException) {
                throw error;
            }
            const errorMessage = error?.message || 'Unknown error';
            throw new common_1.BadRequestException(`Failed to create payment intent: ${errorMessage}`);
        }
    }
    async retrievePaymentIntent(paymentIntentId) {
        this.ensureStripeInitialized();
        try {
            return await this.stripe.paymentIntents.retrieve(paymentIntentId);
        }
        catch (error) {
            console.error('Error retrieving payment intent:', error);
            throw new common_1.BadRequestException(`Failed to retrieve payment intent: ${error.message}`);
        }
    }
    async confirmPaymentIntent(paymentIntentId) {
        this.ensureStripeInitialized();
        try {
            return await this.stripe.paymentIntents.confirm(paymentIntentId);
        }
        catch (error) {
            console.error('Error confirming payment intent:', error);
            throw new common_1.BadRequestException(`Failed to confirm payment intent: ${error.message}`);
        }
    }
    async createCustomer(email, name, metadata) {
        this.ensureStripeInitialized();
        try {
            return await this.stripe.customers.create({
                email,
                name,
                metadata: metadata || {},
            });
        }
        catch (error) {
            console.error('Error creating customer:', error);
            throw new common_1.BadRequestException(`Failed to create customer: ${error.message}`);
        }
    }
    async handleWebhook(payload, signature) {
        this.ensureStripeInitialized();
        const webhookSecret = this.configService.get('STRIPE_WEBHOOK_SECRET');
        if (!webhookSecret) {
            throw new common_1.BadRequestException('STRIPE_WEBHOOK_SECRET is not configured');
        }
        try {
            const event = this.stripe.webhooks.constructEvent(payload, signature, webhookSecret);
            return event;
        }
        catch (error) {
            console.error('Webhook signature verification failed:', error);
            throw new common_1.BadRequestException(`Webhook signature verification failed: ${error.message}`);
        }
    }
    async savePayment(dto) {
        try {
            const paymentData = {
                paymentIntentId: dto.paymentIntentId,
                amount: dto.amount,
                currency: dto.currency,
                paymentMethod: dto.paymentMethod,
                status: dto.status || payment_schema_1.PaymentStatus.PENDING,
            };
            if (dto.userId) {
                paymentData.userId = new mongoose_2.Types.ObjectId(dto.userId);
            }
            if (dto.bookingId) {
                paymentData.bookingId = new mongoose_2.Types.ObjectId(dto.bookingId);
            }
            if (dto.customerEmail) {
                paymentData.customerEmail = dto.customerEmail;
            }
            if (dto.customerName) {
                paymentData.customerName = dto.customerName;
            }
            if (dto.customerPhone) {
                paymentData.customerPhone = dto.customerPhone;
            }
            if (dto.stripeCustomerId) {
                paymentData.stripeCustomerId = dto.stripeCustomerId;
            }
            if (dto.metadata) {
                paymentData.metadata = dto.metadata;
            }
            const payment = new this.paymentModel(paymentData);
            return payment.save();
        }
        catch (error) {
            console.error('Error saving payment:', error);
            throw new common_1.BadRequestException(`Failed to save payment: ${error.message}`);
        }
    }
    async updatePaymentStatus(paymentIntentId, status, additionalData) {
        const payment = await this.paymentModel.findOne({ paymentIntentId });
        if (!payment) {
            throw new common_1.NotFoundException(`Payment with paymentIntentId ${paymentIntentId} not found`);
        }
        payment.status = status;
        if (additionalData?.paidAt) {
            payment.paidAt = additionalData.paidAt;
        }
        if (additionalData?.refundedAt) {
            payment.refundedAt = additionalData.refundedAt;
        }
        if (additionalData?.refundId) {
            payment.refundId = additionalData.refundId;
        }
        if (additionalData?.failureReason) {
            payment.failureReason = additionalData.failureReason;
        }
        return payment.save();
    }
    async getPaymentByIntentId(paymentIntentId) {
        return this.paymentModel.findOne({ paymentIntentId }).exec();
    }
    async getPaymentsByUserId(userId) {
        return this.paymentModel
            .find({ userId: new mongoose_2.Types.ObjectId(userId) })
            .populate('bookingId')
            .sort({ createdAt: -1 })
            .exec();
    }
    async getPaymentsByBookingId(bookingId) {
        return this.paymentModel
            .find({ bookingId: new mongoose_2.Types.ObjectId(bookingId) })
            .sort({ createdAt: -1 })
            .exec();
    }
    async updatePaymentWithBooking(paymentIntentId, bookingId) {
        const payment = await this.paymentModel.findOne({ paymentIntentId });
        if (!payment) {
            throw new common_1.NotFoundException(`Payment with paymentIntentId ${paymentIntentId} not found`);
        }
        payment.bookingId = new mongoose_2.Types.ObjectId(bookingId);
        return payment.save();
    }
    async getAllPayments() {
        return this.paymentModel
            .find()
            .populate('userId', 'firstName lastName email')
            .populate('bookingId', 'bookingId bookingDate bookingTime')
            .sort({ createdAt: -1 })
            .exec();
    }
};
exports.PaymentService = PaymentService;
exports.PaymentService = PaymentService = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, mongoose_1.InjectModel)(payment_schema_1.Payment.name)),
    __metadata("design:paramtypes", [config_1.ConfigService,
        mongoose_2.Model])
], PaymentService);
//# sourceMappingURL=payment.service.js.map
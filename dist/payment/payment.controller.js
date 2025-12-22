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
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentController = void 0;
const common_1 = require("@nestjs/common");
const payment_service_1 = require("./payment.service");
const create_payment_intent_dto_1 = require("./dto/create-payment-intent.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const payment_schema_1 = require("./schemas/payment.schema");
let PaymentController = class PaymentController {
    constructor(paymentService) {
        this.paymentService = paymentService;
    }
    async createPaymentIntent(dto, req) {
        try {
            const user = req.user;
            console.log('Creating payment intent:', {
                amount: dto.amount,
                currency: dto.currency,
                userId: user?._id || user?.id,
            });
            const metadata = {};
            if (dto.bookingId) {
                metadata.bookingId = dto.bookingId;
            }
            if (user?._id || user?.id) {
                metadata.userId = (user._id || user.id).toString();
            }
            if (dto.customerEmail) {
                metadata.customerEmail = dto.customerEmail;
            }
            if (dto.customerName) {
                metadata.customerName = dto.customerName;
            }
            const paymentIntent = await this.paymentService.createPaymentIntent(dto.amount, dto.currency || 'eur', metadata);
            console.log('Payment intent created:', paymentIntent.id);
            const userId = user?._id || user?.id;
            await this.paymentService.savePayment({
                paymentIntentId: paymentIntent.id,
                amount: dto.amount,
                currency: dto.currency || 'eur',
                paymentMethod: payment_schema_1.PaymentMethod.STRIPE,
                status: payment_schema_1.PaymentStatus.PENDING,
                userId: userId ? userId.toString() : undefined,
                bookingId: dto.bookingId,
                customerEmail: dto.customerEmail,
                customerName: dto.customerName,
                metadata: metadata,
            });
            console.log('Payment record saved to database');
            return {
                clientSecret: paymentIntent.client_secret,
                paymentIntentId: paymentIntent.id,
            };
        }
        catch (error) {
            console.error('Error in createPaymentIntent controller:', error);
            throw error;
        }
    }
    async verifyPayment(body) {
        const paymentIntent = await this.paymentService.retrievePaymentIntent(body.paymentIntentId);
        let paymentStatus = payment_schema_1.PaymentStatus.PENDING;
        if (paymentIntent.status === 'succeeded') {
            paymentStatus = payment_schema_1.PaymentStatus.SUCCEEDED;
        }
        else if (paymentIntent.status === 'processing') {
            paymentStatus = payment_schema_1.PaymentStatus.PROCESSING;
        }
        else if (paymentIntent.status === 'canceled') {
            paymentStatus = payment_schema_1.PaymentStatus.CANCELLED;
        }
        else if (paymentIntent.status === 'requires_payment_method' ||
            paymentIntent.status === 'requires_action') {
            paymentStatus = payment_schema_1.PaymentStatus.FAILED;
        }
        await this.paymentService.updatePaymentStatus(body.paymentIntentId, paymentStatus, paymentStatus === payment_schema_1.PaymentStatus.SUCCEEDED ? { paidAt: new Date() } : undefined);
        return {
            status: paymentIntent.status,
            paymentIntentId: paymentIntent.id,
            amount: paymentIntent.amount / 100,
            currency: paymentIntent.currency,
            paymentStatus,
        };
    }
    async getMyPayments(req) {
        const user = req.user;
        if (!user || (!user._id && !user.id)) {
            throw new Error('User not authenticated');
        }
        const userId = (user._id || user.id).toString();
        return this.paymentService.getPaymentsByUserId(userId);
    }
    async getPaymentsByBooking(bookingId) {
        return this.paymentService.getPaymentsByBookingId(bookingId);
    }
    async getAllPayments(req) {
        const user = req.user;
        const isAdmin = user?.role?.toLowerCase() === 'admin';
        if (!isAdmin) {
            throw new Error('Only admins can access all payments');
        }
        return this.paymentService.getAllPayments();
    }
    async getPayment(paymentIntentId) {
        const payment = await this.paymentService.getPaymentByIntentId(paymentIntentId);
        if (!payment) {
            throw new Error('Payment not found');
        }
        return payment;
    }
};
exports.PaymentController = PaymentController;
__decorate([
    (0, common_1.Post)('create-intent'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_payment_intent_dto_1.CreatePaymentIntentDto, Object]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "createPaymentIntent", null);
__decorate([
    (0, common_1.Post)('verify'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "verifyPayment", null);
__decorate([
    (0, common_1.Get)('my-payments'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "getMyPayments", null);
__decorate([
    (0, common_1.Get)('booking/:bookingId'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('bookingId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "getPaymentsByBooking", null);
__decorate([
    (0, common_1.Get)('all'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "getAllPayments", null);
__decorate([
    (0, common_1.Get)(':paymentIntentId'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('paymentIntentId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PaymentController.prototype, "getPayment", null);
exports.PaymentController = PaymentController = __decorate([
    (0, common_1.Controller)('payment'),
    __metadata("design:paramtypes", [payment_service_1.PaymentService])
], PaymentController);
//# sourceMappingURL=payment.controller.js.map
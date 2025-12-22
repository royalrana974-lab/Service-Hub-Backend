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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SavePaymentDto = void 0;
const class_validator_1 = require("class-validator");
const payment_schema_1 = require("../schemas/payment.schema");
class SavePaymentDto {
}
exports.SavePaymentDto = SavePaymentDto;
__decorate([
    (0, class_validator_1.IsString)({ message: 'paymentIntentId must be a string' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'paymentIntentId is required' }),
    __metadata("design:type", String)
], SavePaymentDto.prototype, "paymentIntentId", void 0);
__decorate([
    (0, class_validator_1.IsNumber)({}, { message: 'amount must be a number' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'amount is required' }),
    __metadata("design:type", Number)
], SavePaymentDto.prototype, "amount", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'currency must be a string' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'currency is required' }),
    __metadata("design:type", String)
], SavePaymentDto.prototype, "currency", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(payment_schema_1.PaymentMethod, { message: 'paymentMethod must be a valid PaymentMethod' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'paymentMethod is required' }),
    __metadata("design:type", String)
], SavePaymentDto.prototype, "paymentMethod", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(payment_schema_1.PaymentStatus, { message: 'status must be a valid PaymentStatus' }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], SavePaymentDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'userId must be a string' }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], SavePaymentDto.prototype, "userId", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'bookingId must be a string' }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], SavePaymentDto.prototype, "bookingId", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'customerEmail must be a string' }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], SavePaymentDto.prototype, "customerEmail", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'customerName must be a string' }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], SavePaymentDto.prototype, "customerName", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'customerPhone must be a string' }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], SavePaymentDto.prototype, "customerPhone", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'stripeCustomerId must be a string' }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], SavePaymentDto.prototype, "stripeCustomerId", void 0);
__decorate([
    (0, class_validator_1.IsObject)({ message: 'metadata must be an object' }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Object)
], SavePaymentDto.prototype, "metadata", void 0);
//# sourceMappingURL=save-payment.dto.js.map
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
exports.CreateBookingDto = void 0;
const class_validator_1 = require("class-validator");
class CreateBookingDto {
}
exports.CreateBookingDto = CreateBookingDto;
__decorate([
    (0, class_validator_1.IsMongoId)({ message: 'serviceId must be a valid MongoDB ObjectId' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'serviceId is required' }),
    __metadata("design:type", String)
], CreateBookingDto.prototype, "serviceId", void 0);
__decorate([
    (0, class_validator_1.IsMongoId)({ message: 'providerId must be a valid MongoDB ObjectId' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'providerId is required' }),
    __metadata("design:type", String)
], CreateBookingDto.prototype, "providerId", void 0);
__decorate([
    (0, class_validator_1.IsDateString)({}, { message: 'bookingDate must be a valid date' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'bookingDate is required' }),
    __metadata("design:type", String)
], CreateBookingDto.prototype, "bookingDate", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'bookingTime must be a string' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'bookingTime is required' }),
    __metadata("design:type", String)
], CreateBookingDto.prototype, "bookingTime", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'customerName must be a string' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'customerName is required' }),
    __metadata("design:type", String)
], CreateBookingDto.prototype, "customerName", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'customerPhone must be a string' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'customerPhone is required' }),
    (0, class_validator_1.Matches)(/^[0-9]+$/, { message: 'customerPhone must contain only numbers' }),
    __metadata("design:type", String)
], CreateBookingDto.prototype, "customerPhone", void 0);
__decorate([
    (0, class_validator_1.IsEmail)({}, { message: 'customerEmail must be a valid email' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'customerEmail is required' }),
    __metadata("design:type", String)
], CreateBookingDto.prototype, "customerEmail", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'customerAddress must be a string' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'customerAddress is required' }),
    __metadata("design:type", String)
], CreateBookingDto.prototype, "customerAddress", void 0);
__decorate([
    (0, class_validator_1.IsNumber)({}, { message: 'amount must be a number' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'amount is required' }),
    __metadata("design:type", Number)
], CreateBookingDto.prototype, "amount", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'paymentIntentId must be a string' }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateBookingDto.prototype, "paymentIntentId", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'paymentMethod must be a string' }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateBookingDto.prototype, "paymentMethod", void 0);
//# sourceMappingURL=create-booking.dto.js.map
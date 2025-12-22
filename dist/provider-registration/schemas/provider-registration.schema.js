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
exports.ProviderRegistrationSchema = exports.ProviderRegistration = exports.ProviderStatus = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
var ProviderStatus;
(function (ProviderStatus) {
    ProviderStatus["INCOMPLETE"] = "INCOMPLETE";
    ProviderStatus["PENDING"] = "PENDING";
    ProviderStatus["APPROVED"] = "APPROVED";
    ProviderStatus["REJECTED"] = "REJECTED";
})(ProviderStatus || (exports.ProviderStatus = ProviderStatus = {}));
let ProviderRegistration = class ProviderRegistration {
};
exports.ProviderRegistration = ProviderRegistration;
__decorate([
    (0, mongoose_1.Prop)({ required: true, type: mongoose_2.Types.ObjectId, ref: 'User', unique: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], ProviderRegistration.prototype, "userId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: false }),
    __metadata("design:type", String)
], ProviderRegistration.prototype, "email", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: false }),
    __metadata("design:type", String)
], ProviderRegistration.prototype, "phoneNumber", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: false }),
    __metadata("design:type", String)
], ProviderRegistration.prototype, "firstName", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: false }),
    __metadata("design:type", String)
], ProviderRegistration.prototype, "lastName", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: false }),
    __metadata("design:type", String)
], ProviderRegistration.prototype, "businessName", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: false }),
    __metadata("design:type", String)
], ProviderRegistration.prototype, "address", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: false }),
    __metadata("design:type", String)
], ProviderRegistration.prototype, "yearsOfExperience", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: false, type: [mongoose_2.Types.ObjectId], ref: 'Category' }),
    __metadata("design:type", Array)
], ProviderRegistration.prototype, "selectedServices", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: {
            idProof: { type: String, required: false },
            businessLicense: { type: String, required: false },
            taxId: { type: String, required: false },
            otherDocuments: { type: [String], required: false },
        },
        required: false,
    }),
    __metadata("design:type", Object)
], ProviderRegistration.prototype, "documents", void 0);
__decorate([
    (0, mongoose_1.Prop)({ enum: ProviderStatus, default: ProviderStatus.INCOMPLETE }),
    __metadata("design:type", String)
], ProviderRegistration.prototype, "status", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: false, default: 1 }),
    __metadata("design:type", Number)
], ProviderRegistration.prototype, "currentStep", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: false }),
    __metadata("design:type", String)
], ProviderRegistration.prototype, "rejectionReason", void 0);
exports.ProviderRegistration = ProviderRegistration = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], ProviderRegistration);
exports.ProviderRegistrationSchema = mongoose_1.SchemaFactory.createForClass(ProviderRegistration);
exports.ProviderRegistrationSchema.index({ userId: 1 });
exports.ProviderRegistrationSchema.index({ status: 1 });
//# sourceMappingURL=provider-registration.schema.js.map
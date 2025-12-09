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
exports.OtpService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const otp_schema_1 = require("./schemas/otp.schema");
let OtpService = class OtpService {
    constructor(otpModel) {
        this.otpModel = otpModel;
    }
    generateOtpCode() {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }
    async createOtp(identifier) {
        const code = this.generateOtpCode();
        const expiresAt = new Date();
        expiresAt.setMinutes(expiresAt.getMinutes() + 10);
        const otp = new this.otpModel({
            identifier,
            code,
            expiresAt,
            isUsed: false,
        });
        await otp.save();
        return code;
    }
    async verifyOtp(identifier, code) {
        const otp = await this.otpModel
            .findOne({
            identifier,
            code,
            isUsed: false,
        })
            .exec();
        if (!otp) {
            return false;
        }
        if (new Date() > otp.expiresAt) {
            return false;
        }
        otp.isUsed = true;
        await otp.save();
        return true;
    }
    async getLatestOtp(identifier) {
        const otp = await this.otpModel
            .findOne({
            identifier,
            isUsed: false,
            expiresAt: { $gt: new Date() },
        })
            .sort({ createdAt: -1 })
            .exec();
        return otp?.code || null;
    }
    async cleanupExpiredOtps() {
        await this.otpModel
            .deleteMany({
            expiresAt: { $lt: new Date() },
        })
            .exec();
    }
};
exports.OtpService = OtpService;
exports.OtpService = OtpService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(otp_schema_1.Otp.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], OtpService);
//# sourceMappingURL=otp.service.js.map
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
exports.ProviderRegistrationController = void 0;
const common_1 = require("@nestjs/common");
const provider_registration_service_1 = require("./provider-registration.service");
const step1_provider_info_dto_1 = require("./dto/step1-provider-info.dto");
const step2_business_info_dto_1 = require("./dto/step2-business-info.dto");
const step3_documents_dto_1 = require("./dto/step3-documents.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const step1_provider_login_dto_1 = require("./dto/step1-provider-login.dto");
let ProviderRegistrationController = class ProviderRegistrationController {
    constructor(providerRegistrationService) {
        this.providerRegistrationService = providerRegistrationService;
    }
    async step1ProviderInfo(dto) {
        return this.providerRegistrationService.step1ProviderInfo(dto);
    }
    async login(dto) {
        return this.providerRegistrationService.loginProvider(dto.email, dto.password);
    }
    async step2BusinessInfo(dto, req) {
        const user = req.user;
        if (!user) {
            throw new common_1.UnauthorizedException('User not authenticated');
        }
        const userId = user._id ? (user._id.toString ? user._id.toString() : String(user._id)) :
            (user.id ? (user.id.toString ? user.id.toString() : String(user.id)) : null);
        if (!userId) {
            console.error('Step2: User ID not found in request. User object:', JSON.stringify(user, null, 2));
            throw new common_1.UnauthorizedException('User ID not found in token');
        }
        console.log(`Step2: Processing business info for userId: ${userId}`);
        return this.providerRegistrationService.step2BusinessInfo(userId, dto);
    }
    async step3Documents(dto, req) {
        const user = req.user;
        if (!user) {
            throw new common_1.UnauthorizedException('User not authenticated');
        }
        const userId = user._id ? (user._id.toString ? user._id.toString() : String(user._id)) :
            (user.id ? (user.id.toString ? user.id.toString() : String(user.id)) : null);
        if (!userId) {
            console.error('Step3: User ID not found in request. User object:', JSON.stringify(user, null, 2));
            throw new common_1.UnauthorizedException('User ID not found in token');
        }
        console.log(`Step3: Processing documents for userId: ${userId}`);
        return this.providerRegistrationService.step3Documents(userId, dto);
    }
    async getCurrentProvider(req) {
        const user = req.user;
        if (!user) {
            throw new common_1.UnauthorizedException('User not authenticated');
        }
        const userId = user._id ? (user._id.toString ? user._id.toString() : String(user._id)) :
            (user.id ? (user.id.toString ? user.id.toString() : String(user.id)) : null);
        if (!userId) {
            console.error('GetMe: User ID not found in request. User object:', JSON.stringify(user, null, 2));
            throw new common_1.UnauthorizedException('User ID not found in token');
        }
        return this.providerRegistrationService.getProviderRegistrationByUserId(userId);
    }
    async getProvidersByCategory(categoryId) {
        return this.providerRegistrationService.getProvidersByCategory(categoryId);
    }
    async getAllProviders() {
        return this.providerRegistrationService.getAllProviders();
    }
    async updateProviderStatus(providerId, body) {
        return this.providerRegistrationService.updateProviderStatus(providerId, body.status, body.rejectionReason);
    }
    async updateProvider(providerId, updateData) {
        return this.providerRegistrationService.updateProvider(providerId, updateData);
    }
};
exports.ProviderRegistrationController = ProviderRegistrationController;
__decorate([
    (0, common_1.Post)('step1'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [step1_provider_info_dto_1.Step1ProviderInfoDto]),
    __metadata("design:returntype", Promise)
], ProviderRegistrationController.prototype, "step1ProviderInfo", null);
__decorate([
    (0, common_1.Post)('login'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [step1_provider_login_dto_1.Step1ProviderLoginDto]),
    __metadata("design:returntype", Promise)
], ProviderRegistrationController.prototype, "login", null);
__decorate([
    (0, common_1.Put)('step2'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [step2_business_info_dto_1.Step2BusinessInfoDto, Object]),
    __metadata("design:returntype", Promise)
], ProviderRegistrationController.prototype, "step2BusinessInfo", null);
__decorate([
    (0, common_1.Put)('step3'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [step3_documents_dto_1.Step3DocumentsDto, Object]),
    __metadata("design:returntype", Promise)
], ProviderRegistrationController.prototype, "step3Documents", null);
__decorate([
    (0, common_1.Get)('me'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProviderRegistrationController.prototype, "getCurrentProvider", null);
__decorate([
    (0, common_1.Get)('category/:categoryId'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('categoryId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ProviderRegistrationController.prototype, "getProvidersByCategory", null);
__decorate([
    (0, common_1.Get)('all'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ProviderRegistrationController.prototype, "getAllProviders", null);
__decorate([
    (0, common_1.Put)(':providerId/status'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('providerId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ProviderRegistrationController.prototype, "updateProviderStatus", null);
__decorate([
    (0, common_1.Put)(':providerId'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('providerId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ProviderRegistrationController.prototype, "updateProvider", null);
exports.ProviderRegistrationController = ProviderRegistrationController = __decorate([
    (0, common_1.Controller)('provider-registration'),
    __metadata("design:paramtypes", [provider_registration_service_1.ProviderRegistrationService])
], ProviderRegistrationController);
//# sourceMappingURL=provider-registration.controller.js.map
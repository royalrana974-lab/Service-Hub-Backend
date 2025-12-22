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
exports.ServiceReviewsController = void 0;
const common_1 = require("@nestjs/common");
const service_reviews_service_1 = require("./service-reviews.service");
const create_service_review_dto_1 = require("./dto/create-service-review.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
let ServiceReviewsController = class ServiceReviewsController {
    constructor(serviceReviewsService) {
        this.serviceReviewsService = serviceReviewsService;
    }
    async create(dto, req) {
        const user = req.user;
        if (!user || (!user._id && !user.id)) {
            throw new common_1.UnauthorizedException('User not authenticated');
        }
        const userId = (user._id || user.id).toString();
        return this.serviceReviewsService.create(dto, userId);
    }
    async getByService(serviceId) {
        return this.serviceReviewsService.findByServiceId(serviceId);
    }
    async getByUser(userId) {
        return this.serviceReviewsService.findByUserId(userId);
    }
    async getById(id) {
        return this.serviceReviewsService.findById(id);
    }
};
exports.ServiceReviewsController = ServiceReviewsController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_service_review_dto_1.CreateServiceReviewDto, Object]),
    __metadata("design:returntype", Promise)
], ServiceReviewsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)('service/:serviceId'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('serviceId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ServiceReviewsController.prototype, "getByService", null);
__decorate([
    (0, common_1.Get)('user/:userId'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ServiceReviewsController.prototype, "getByUser", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ServiceReviewsController.prototype, "getById", null);
exports.ServiceReviewsController = ServiceReviewsController = __decorate([
    (0, common_1.Controller)('service-reviews'),
    __metadata("design:paramtypes", [service_reviews_service_1.ServiceReviewsService])
], ServiceReviewsController);
//# sourceMappingURL=service-reviews.controller.js.map
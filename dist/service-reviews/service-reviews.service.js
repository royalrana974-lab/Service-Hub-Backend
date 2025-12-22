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
exports.ServiceReviewsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const service_review_schema_1 = require("./schemas/service-review.schema");
const service_schema_1 = require("../services/schemas/service.schema");
const user_schema_1 = require("../user/schemas/user.schema");
let ServiceReviewsService = class ServiceReviewsService {
    constructor(reviewModel, serviceModel, userModel) {
        this.reviewModel = reviewModel;
        this.serviceModel = serviceModel;
        this.userModel = userModel;
    }
    async create(dto, userId) {
        if (!mongoose_2.Types.ObjectId.isValid(dto.serviceId)) {
            throw new common_1.BadRequestException('Invalid serviceId format');
        }
        if (!userId) {
            throw new common_1.BadRequestException('userId is required');
        }
        if (!mongoose_2.Types.ObjectId.isValid(userId)) {
            throw new common_1.BadRequestException('Invalid userId format');
        }
        const [service, user] = await Promise.all([
            this.serviceModel.findById(dto.serviceId).exec(),
            this.userModel.findById(userId).exec(),
        ]);
        if (!service) {
            throw new common_1.NotFoundException(`Service with ID ${dto.serviceId} not found`);
        }
        if (!user) {
            throw new common_1.NotFoundException(`User with ID ${userId} not found`);
        }
        const existing = await this.reviewModel.findOne({
            serviceId: new mongoose_2.Types.ObjectId(dto.serviceId),
            userId: new mongoose_2.Types.ObjectId(userId),
        });
        if (existing) {
            throw new common_1.BadRequestException('You have already reviewed this service');
        }
        const review = new this.reviewModel({
            serviceId: new mongoose_2.Types.ObjectId(dto.serviceId),
            userId: new mongoose_2.Types.ObjectId(userId),
            rating: dto.rating,
            review: dto.review,
        });
        const saved = await review.save();
        await this.recalculateAggregates(dto.serviceId);
        return saved;
    }
    async findByServiceId(serviceId) {
        if (!mongoose_2.Types.ObjectId.isValid(serviceId)) {
            throw new common_1.BadRequestException('Invalid serviceId format');
        }
        return this.reviewModel
            .find({ serviceId: new mongoose_2.Types.ObjectId(serviceId) })
            .populate('userId', 'firstName lastName email')
            .sort({ createdAt: -1 })
            .lean()
            .exec();
    }
    async findByUserId(userId) {
        if (!mongoose_2.Types.ObjectId.isValid(userId)) {
            throw new common_1.BadRequestException('Invalid userId format');
        }
        return this.reviewModel
            .find({ userId: new mongoose_2.Types.ObjectId(userId) })
            .populate('serviceId', 'name categoryId')
            .sort({ createdAt: -1 })
            .lean()
            .exec();
    }
    async findById(id) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid review ID format');
        }
        const review = await this.reviewModel
            .findById(id)
            .populate('serviceId', 'name categoryId')
            .populate('userId', 'firstName lastName email')
            .lean()
            .exec();
        if (!review) {
            throw new common_1.NotFoundException(`Review with ID ${id} not found`);
        }
        return review;
    }
    async recalculateAggregates(serviceId) {
        const reviews = await this.reviewModel
            .find({ serviceId: new mongoose_2.Types.ObjectId(serviceId) })
            .lean()
            .exec();
        const total = reviews.reduce((sum, r) => sum + (r.rating || 0), 0);
        const count = reviews.length;
        const average = count === 0 ? 0 : Number((total / count).toFixed(2));
        await this.serviceModel.findByIdAndUpdate(serviceId, {
            rating: average,
            reviewsCount: count,
        });
    }
};
exports.ServiceReviewsService = ServiceReviewsService;
exports.ServiceReviewsService = ServiceReviewsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(service_review_schema_1.ServiceReview.name)),
    __param(1, (0, mongoose_1.InjectModel)(service_schema_1.Service.name)),
    __param(2, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], ServiceReviewsService);
//# sourceMappingURL=service-reviews.service.js.map
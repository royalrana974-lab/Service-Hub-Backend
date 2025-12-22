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
exports.ServicesService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const service_schema_1 = require("./schemas/service.schema");
const category_schema_1 = require("../categories/schemas/category.schema");
const user_schema_1 = require("../user/schemas/user.schema");
const provider_registration_schema_1 = require("../provider-registration/schemas/provider-registration.schema");
const booking_schema_1 = require("../bookings/schemas/booking.schema");
let ServicesService = class ServicesService {
    constructor(serviceModel, categoryModel, userModel, providerRegistrationModel, bookingModel) {
        this.serviceModel = serviceModel;
        this.categoryModel = categoryModel;
        this.userModel = userModel;
        this.providerRegistrationModel = providerRegistrationModel;
        this.bookingModel = bookingModel;
    }
    async create(dto) {
        const category = await this.categoryModel.findById(dto.categoryId).exec();
        if (!category) {
            throw new common_1.NotFoundException(`Category with ID ${dto.categoryId} not found`);
        }
        if (!mongoose_2.Types.ObjectId.isValid(dto.categoryId)) {
            throw new common_1.BadRequestException('Invalid categoryId format');
        }
        const service = new this.serviceModel({
            ...dto,
            categoryId: new mongoose_2.Types.ObjectId(dto.categoryId),
        });
        return service.save();
    }
    async findAll() {
        return this.serviceModel
            .find()
            .populate('categoryId', 'name refId icon')
            .sort({ createdAt: -1 })
            .lean()
            .exec();
    }
    async findById(id) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid service ID format');
        }
        const service = await this.serviceModel
            .findById(id)
            .populate('categoryId', 'name refId icon')
            .lean()
            .exec();
        if (!service) {
            throw new common_1.NotFoundException(`Service with ID ${id} not found`);
        }
        return service;
    }
    async findByCategoryId(categoryId) {
        if (!mongoose_2.Types.ObjectId.isValid(categoryId)) {
            throw new common_1.BadRequestException('Invalid category ID format');
        }
        const category = await this.categoryModel.findById(categoryId).exec();
        if (!category) {
            throw new common_1.NotFoundException(`Category with ID ${categoryId} not found`);
        }
        return this.serviceModel
            .find({ categoryId: new mongoose_2.Types.ObjectId(categoryId) })
            .populate('categoryId', 'name refId icon')
            .sort({ createdAt: -1 })
            .lean()
            .exec();
    }
    async update(id, dto) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid service ID format');
        }
        if (dto.categoryId) {
            if (!mongoose_2.Types.ObjectId.isValid(dto.categoryId)) {
                throw new common_1.BadRequestException('Invalid categoryId format');
            }
            const category = await this.categoryModel.findById(dto.categoryId).exec();
            if (!category) {
                throw new common_1.NotFoundException(`Category with ID ${dto.categoryId} not found`);
            }
            dto.categoryId = new mongoose_2.Types.ObjectId(dto.categoryId);
        }
        const service = await this.serviceModel
            .findByIdAndUpdate(id, dto, { new: true })
            .populate('categoryId', 'name refId icon')
            .lean()
            .exec();
        if (!service) {
            throw new common_1.NotFoundException(`Service with ID ${id} not found`);
        }
        return service;
    }
    async delete(id) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid service ID format');
        }
        const result = await this.serviceModel.findByIdAndDelete(id).exec();
        if (!result) {
            throw new common_1.NotFoundException(`Service with ID ${id} not found`);
        }
    }
    async getPublicStats() {
        const totalCustomers = await this.userModel.countDocuments({ role: user_schema_1.UserRole.CUSTOMER });
        const totalProviders = await this.providerRegistrationModel.countDocuments({
            status: provider_registration_schema_1.ProviderStatus.APPROVED,
        });
        const totalServices = await this.serviceModel.countDocuments();
        const services = await this.serviceModel
            .find({ rating: { $exists: true, $ne: null } })
            .lean()
            .exec();
        const totalRating = services.reduce((sum, s) => sum + (s.rating || 0), 0);
        const servicesWithRating = services.filter((s) => s.rating && s.rating > 0).length;
        const averageRating = servicesWithRating > 0 ? Number((totalRating / servicesWithRating).toFixed(1)) : 4.8;
        return {
            totalCustomers,
            totalProviders,
            totalServices,
            averageRating,
        };
    }
    async getPartnerStats() {
        const activePartners = await this.providerRegistrationModel.countDocuments({
            status: provider_registration_schema_1.ProviderStatus.APPROVED,
        });
        const completedBookings = await this.bookingModel
            .find({ status: booking_schema_1.BookingStatus.COMPLETED })
            .lean()
            .exec();
        const totalEarnings = completedBookings.reduce((sum, booking) => sum + (booking.amount || 0), 0);
        const jobsCompleted = await this.bookingModel.countDocuments({
            status: booking_schema_1.BookingStatus.COMPLETED,
        });
        const services = await this.serviceModel
            .find({ rating: { $exists: true, $ne: null } })
            .lean()
            .exec();
        const totalRating = services.reduce((sum, s) => sum + (s.rating || 0), 0);
        const servicesWithRating = services.filter((s) => s.rating && s.rating > 0).length;
        const averageRating = servicesWithRating > 0 ? Number((totalRating / servicesWithRating).toFixed(1)) : 4.8;
        return {
            activePartners,
            totalEarnings,
            jobsCompleted,
            averageRating,
        };
    }
};
exports.ServicesService = ServicesService;
exports.ServicesService = ServicesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(service_schema_1.Service.name)),
    __param(1, (0, mongoose_1.InjectModel)(category_schema_1.Category.name)),
    __param(2, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __param(3, (0, mongoose_1.InjectModel)(provider_registration_schema_1.ProviderRegistration.name)),
    __param(4, (0, mongoose_1.InjectModel)(booking_schema_1.Booking.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], ServicesService);
//# sourceMappingURL=services.service.js.map
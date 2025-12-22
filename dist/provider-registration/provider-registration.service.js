"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProviderRegistrationService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const bcrypt = __importStar(require("bcrypt"));
const jwt_1 = require("@nestjs/jwt");
const user_schema_1 = require("../user/schemas/user.schema");
const category_schema_1 = require("../categories/schemas/category.schema");
const provider_registration_schema_1 = require("./schemas/provider-registration.schema");
const booking_schema_1 = require("../bookings/schemas/booking.schema");
const service_schema_1 = require("../services/schemas/service.schema");
const email_service_1 = require("../email/email.service");
let ProviderRegistrationService = class ProviderRegistrationService {
    constructor(providerRegistrationModel, userModel, categoryModel, bookingModel, serviceModel, jwtService, emailService) {
        this.providerRegistrationModel = providerRegistrationModel;
        this.userModel = userModel;
        this.categoryModel = categoryModel;
        this.bookingModel = bookingModel;
        this.serviceModel = serviceModel;
        this.jwtService = jwtService;
        this.emailService = emailService;
    }
    async step1ProviderInfo(dto) {
        const existingUser = await this.userModel.findOne({ email: dto.email }).exec();
        if (existingUser) {
            throw new common_1.ConflictException('User with this email already exists');
        }
        const hashedPassword = await bcrypt.hash(dto.password, 10);
        const user = new this.userModel({
            email: dto.email,
            password: hashedPassword,
            firstName: dto.firstName,
            lastName: dto.lastName,
            phoneNumber: dto.phoneNumber,
            role: user_schema_1.UserRole.PROVIDER,
            isEmailVerified: false,
        });
        await user.save();
        const providerRegistration = new this.providerRegistrationModel({
            userId: user._id,
            email: user.email,
            phoneNumber: user.phoneNumber,
            firstName: user.firstName,
            lastName: user.lastName,
            status: provider_registration_schema_1.ProviderStatus.INCOMPLETE,
            currentStep: 1,
        });
        await providerRegistration.save();
        const token = this.jwtService.sign({
            sub: user._id.toString(),
            email: user.email,
            role: user.role,
        });
        try {
            console.log(`[EMAIL] Attempting to send registration email to ${user.email}`);
            await this.emailService.sendProviderRegistrationEmail(user.email, dto.firstName || 'Provider');
            console.log(`[EMAIL] ✅ Provider registration email sent successfully to ${user.email}`);
        }
        catch (error) {
            console.error(`[EMAIL] ❌ Failed to send provider registration email to ${user.email}:`, error);
            if (error instanceof Error) {
                console.error(`[EMAIL] Error message: ${error.message}`);
                console.error(`[EMAIL] Error stack: ${error.stack}`);
            }
        }
        return {
            user: {
                _id: user._id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                phoneNumber: user.phoneNumber,
                role: user.role,
            },
            provider: {
                _id: providerRegistration._id,
                currentStep: providerRegistration.currentStep,
            },
            token,
        };
    }
    async loginProvider(email, password) {
        const user = await this.userModel.findOne({ email }).exec();
        if (!user) {
            throw new common_1.NotFoundException('Invalid email or password');
        }
        if (user.role !== user_schema_1.UserRole.PROVIDER) {
            throw new common_1.BadRequestException('This account is not a provider');
        }
        const isPasswordValid = await bcrypt.compare(password, user.password || '');
        if (!isPasswordValid) {
            throw new common_1.NotFoundException('Invalid email or password');
        }
        let provider = await this.providerRegistrationModel.findOne({ userId: user._id }).exec();
        if (!provider) {
            provider = new this.providerRegistrationModel({
                userId: user._id,
                email: user.email,
                phoneNumber: user.phoneNumber,
                firstName: user.firstName,
                lastName: user.lastName,
                status: provider_registration_schema_1.ProviderStatus.INCOMPLETE,
                currentStep: 1,
            });
            await provider.save();
        }
        const token = this.jwtService.sign({
            sub: user._id.toString(),
            email: user.email,
            role: user.role,
        });
        return {
            user: {
                _id: user._id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                phoneNumber: user.phoneNumber,
                role: user.role,
            },
            provider: {
                _id: provider._id,
                currentStep: provider.currentStep,
                status: provider.status,
            },
            token,
        };
    }
    async step2BusinessInfo(userId, dto) {
        console.log(`Step2Service: Looking for provider registration with userId: ${userId}`);
        let provider = await this.providerRegistrationModel
            .findOne({ userId: new mongoose_2.Types.ObjectId(userId) })
            .exec();
        if (!provider) {
            console.log(`Step2Service: Not found with ObjectId, trying string format...`);
            provider = await this.providerRegistrationModel
                .findOne({ userId: userId })
                .exec();
        }
        if (!provider) {
            console.log(`Step2Service: Not found with string, trying $or query...`);
            provider = await this.providerRegistrationModel
                .findOne({
                $or: [
                    { userId: new mongoose_2.Types.ObjectId(userId) },
                    { userId: userId },
                ],
            })
                .exec();
        }
        if (!provider) {
            console.error(`Step2Service: Provider registration not found for userId: ${userId}`);
            const user = await this.userModel.findById(userId).exec();
            if (!user) {
                throw new common_1.NotFoundException('User not found. Please complete step 1 first.');
            }
            console.log(`Step2Service: User exists but provider registration missing. Creating it...`);
            provider = new this.providerRegistrationModel({
                userId: user._id,
                email: user.email,
                phoneNumber: user.phoneNumber,
                firstName: user.firstName,
                lastName: user.lastName,
                status: provider_registration_schema_1.ProviderStatus.INCOMPLETE,
                currentStep: 1,
            });
            await provider.save();
            console.log(`Step2Service: Created provider registration: ${provider._id}`);
        }
        else {
            console.log(`Step2Service: Found provider registration: ${provider._id}`);
        }
        for (const categoryId of dto.selectedServices) {
            const category = await this.categoryModel.findById(categoryId).exec();
            if (!category) {
                throw new common_1.BadRequestException(`Category with ID ${categoryId} not found`);
            }
        }
        provider.businessName = dto.businessName;
        provider.address = dto.address;
        provider.yearsOfExperience = dto.yearsOfExperience;
        provider.selectedServices = dto.selectedServices.map((id) => new mongoose_2.Types.ObjectId(id));
        provider.currentStep = 2;
        provider.status = provider_registration_schema_1.ProviderStatus.INCOMPLETE;
        await provider.save();
        await provider.populate('selectedServices', 'name refId icon description');
        await provider.populate('userId', 'firstName lastName email');
        try {
            const user = provider.userId;
            const email = provider.email || user?.email;
            const firstName = user?.firstName || provider.firstName || 'Provider';
            const businessName = provider.businessName || 'Your Business';
            if (email) {
                console.log(`[EMAIL] Attempting to send business details confirmation email to ${email}`);
                await this.emailService.sendProviderBusinessDetailsEmail(email, firstName, businessName);
                console.log(`[EMAIL] ✅ Business details confirmation email sent successfully to ${email}`);
            }
            else {
                console.error(`[EMAIL] ❌ No email address found for provider ${provider._id}. Cannot send business details email.`);
            }
        }
        catch (error) {
            console.error(`[EMAIL] ❌ Failed to send business details confirmation email:`, error);
            if (error instanceof Error) {
                console.error(`[EMAIL] Error message: ${error.message}`);
                console.error(`[EMAIL] Error stack: ${error.stack}`);
            }
        }
        return provider;
    }
    async step3Documents(userId, dto) {
        console.log(`Step3Service: Looking for provider registration with userId: ${userId}`);
        let provider = await this.providerRegistrationModel
            .findOne({ userId: new mongoose_2.Types.ObjectId(userId) })
            .exec();
        if (!provider) {
            console.log(`Step3Service: Not found with ObjectId, trying string format...`);
            provider = await this.providerRegistrationModel
                .findOne({ userId: userId })
                .exec();
        }
        if (!provider) {
            console.log(`Step3Service: Not found with string, trying $or query...`);
            provider = await this.providerRegistrationModel
                .findOne({
                $or: [
                    { userId: new mongoose_2.Types.ObjectId(userId) },
                    { userId: userId },
                ],
            })
                .exec();
        }
        if (!provider) {
            console.error(`Step3Service: Provider registration not found for userId: ${userId}`);
            const user = await this.userModel.findById(userId).exec();
            if (!user) {
                throw new common_1.NotFoundException('User not found. Please complete step 1 first.');
            }
            console.log(`Step3Service: User exists but provider registration missing. Creating it...`);
            provider = new this.providerRegistrationModel({
                userId: user._id,
                email: user.email,
                phoneNumber: user.phoneNumber,
                firstName: user.firstName,
                lastName: user.lastName,
                status: provider_registration_schema_1.ProviderStatus.INCOMPLETE,
                currentStep: 1,
            });
            await provider.save();
            console.log(`Step3Service: Created provider registration: ${provider._id}`);
        }
        else {
            console.log(`Step3Service: Found provider registration: ${provider._id}`);
        }
        if (!provider.businessName || !provider.address || !provider.selectedServices?.length) {
            throw new common_1.BadRequestException('Please complete step 2 (Business Information) first');
        }
        provider.documents = {
            idProof: dto.idProof,
            businessLicense: dto.businessLicense,
            taxId: dto.taxId,
            otherDocuments: dto.otherDocuments || [],
        };
        provider.currentStep = 3;
        provider.status = provider_registration_schema_1.ProviderStatus.PENDING;
        await provider.save();
        await provider.populate('userId', 'firstName lastName email');
        try {
            const user = provider.userId;
            const email = provider.email || user?.email;
            const firstName = user?.firstName || provider.firstName || 'Provider';
            const businessName = provider.businessName || 'Your Business';
            if (email) {
                console.log(`[EMAIL] Attempting to send registration complete email to ${email}`);
                await this.emailService.sendProviderRegistrationCompleteEmail(email, firstName, businessName);
                console.log(`[EMAIL] ✅ Registration complete email sent successfully to ${email}`);
            }
            else {
                console.error(`[EMAIL] ❌ No email address found for provider ${provider._id}. Cannot send registration complete email.`);
            }
        }
        catch (error) {
            console.error(`[EMAIL] ❌ Failed to send registration complete email:`, error);
            if (error instanceof Error) {
                console.error(`[EMAIL] Error message: ${error.message}`);
                console.error(`[EMAIL] Error stack: ${error.stack}`);
            }
        }
        return provider;
    }
    async getProviderRegistrationByUserId(userId) {
        console.log(`GetProviderByUserId: Looking for provider registration with userId: ${userId}`);
        let provider = await this.providerRegistrationModel
            .findOne({ userId: new mongoose_2.Types.ObjectId(userId) })
            .populate('userId', 'email firstName lastName phoneNumber')
            .populate('selectedServices', 'name refId icon')
            .lean()
            .exec();
        if (!provider) {
            console.log(`GetProviderByUserId: Not found with ObjectId, trying string format...`);
            provider = await this.providerRegistrationModel
                .findOne({ userId: userId })
                .populate('userId', 'email firstName lastName phoneNumber')
                .populate('selectedServices', 'name refId icon')
                .lean()
                .exec();
        }
        if (!provider) {
            console.log(`GetProviderByUserId: Not found with string, trying $or query...`);
            provider = await this.providerRegistrationModel
                .findOne({
                $or: [
                    { userId: new mongoose_2.Types.ObjectId(userId) },
                    { userId: userId },
                ],
            })
                .populate('userId', 'email firstName lastName phoneNumber')
                .populate('selectedServices', 'name refId icon')
                .lean()
                .exec();
        }
        if (!provider) {
            console.log(`GetProviderByUserId: Provider registration not found for userId: ${userId} (this is normal for first-time registration)`);
            throw new common_1.NotFoundException('Provider registration not found');
        }
        console.log(`GetProviderByUserId: Found provider registration: ${provider._id}`);
        return provider;
    }
    async getProvidersByCategory(categoryId) {
        if (!mongoose_2.Types.ObjectId.isValid(categoryId)) {
            throw new common_1.BadRequestException('Invalid category ID format');
        }
        const providers = await this.providerRegistrationModel
            .find({
            status: provider_registration_schema_1.ProviderStatus.APPROVED,
            selectedServices: new mongoose_2.Types.ObjectId(categoryId),
        })
            .populate('userId', 'firstName lastName email phoneNumber')
            .populate('selectedServices', 'name refId icon')
            .lean()
            .exec();
        const providersWithStats = await Promise.all(providers.map(async (provider) => {
            const providerObjectId = new mongoose_2.Types.ObjectId(provider._id);
            const jobsDone = await this.bookingModel.countDocuments({
                providerId: { $in: [providerObjectId, provider._id.toString()] },
                status: booking_schema_1.BookingStatus.COMPLETED,
            });
            const completedBookings = await this.bookingModel
                .find({
                providerId: { $in: [providerObjectId, provider._id.toString()] },
                status: booking_schema_1.BookingStatus.COMPLETED,
            })
                .select('serviceId')
                .lean()
                .exec();
            const serviceIds = [
                ...new Set(completedBookings
                    .map((booking) => {
                    const serviceId = typeof booking.serviceId === 'object'
                        ? booking.serviceId?._id || booking.serviceId
                        : booking.serviceId;
                    return serviceId?.toString();
                })
                    .filter(Boolean)),
            ].map((id) => new mongoose_2.Types.ObjectId(id));
            let averageRating = 4.8;
            if (serviceIds.length > 0) {
                const services = await this.serviceModel
                    .find({ _id: { $in: serviceIds }, rating: { $exists: true, $ne: null } })
                    .select('rating')
                    .lean()
                    .exec();
                if (services.length > 0) {
                    const totalRating = services.reduce((sum, s) => sum + (s.rating || 0), 0);
                    averageRating = Number((totalRating / services.length).toFixed(1));
                }
            }
            console.log(`Provider ${provider._id} (${provider.businessName || 'N/A'}): ${jobsDone} completed jobs, rating: ${averageRating}`);
            return {
                _id: provider._id,
                userId: provider.userId,
                businessName: provider.businessName,
                address: provider.address,
                yearsOfExperience: provider.yearsOfExperience,
                email: provider.email,
                phoneNumber: provider.phoneNumber,
                firstName: provider.firstName,
                lastName: provider.lastName,
                selectedServices: provider.selectedServices,
                rating: averageRating,
                jobsDone: jobsDone,
                distance: null,
            };
        }));
        return providersWithStats;
    }
    async getAllProviders() {
        const providers = await this.providerRegistrationModel
            .find({})
            .populate('userId', 'firstName lastName email phoneNumber')
            .populate('selectedServices', 'name refId icon')
            .sort({ createdAt: -1 })
            .lean()
            .exec();
        const providersWithStats = await Promise.all(providers.map(async (provider) => {
            const providerObjectId = new mongoose_2.Types.ObjectId(provider._id);
            const jobsDone = await this.bookingModel.countDocuments({
                providerId: { $in: [providerObjectId, provider._id.toString()] },
                status: booking_schema_1.BookingStatus.COMPLETED,
            });
            const completedBookings = await this.bookingModel
                .find({
                providerId: { $in: [providerObjectId, provider._id.toString()] },
                status: booking_schema_1.BookingStatus.COMPLETED,
            })
                .select('serviceId')
                .lean()
                .exec();
            const serviceIds = [
                ...new Set(completedBookings
                    .map((booking) => {
                    const serviceId = typeof booking.serviceId === 'object'
                        ? booking.serviceId?._id || booking.serviceId
                        : booking.serviceId;
                    return serviceId?.toString();
                })
                    .filter(Boolean)),
            ].map((id) => new mongoose_2.Types.ObjectId(id));
            let averageRating = 4.8;
            if (serviceIds.length > 0) {
                const services = await this.serviceModel
                    .find({ _id: { $in: serviceIds }, rating: { $exists: true, $ne: null } })
                    .select('rating')
                    .lean()
                    .exec();
                if (services.length > 0) {
                    const totalRating = services.reduce((sum, s) => sum + (s.rating || 0), 0);
                    averageRating = Number((totalRating / services.length).toFixed(1));
                }
            }
            return {
                _id: provider._id,
                userId: provider.userId,
                businessName: provider.businessName,
                address: provider.address,
                yearsOfExperience: provider.yearsOfExperience,
                email: provider.email,
                phoneNumber: provider.phoneNumber,
                firstName: provider.firstName,
                lastName: provider.lastName,
                selectedServices: provider.selectedServices,
                status: provider.status,
                rating: averageRating,
                jobsDone: jobsDone,
                createdAt: provider.createdAt,
                updatedAt: provider.updatedAt,
                rejectionReason: provider.rejectionReason,
            };
        }));
        return providersWithStats;
    }
    async updateProviderStatus(providerId, status, rejectionReason) {
        if (!mongoose_2.Types.ObjectId.isValid(providerId)) {
            throw new common_1.BadRequestException('Invalid provider ID format');
        }
        const updateData = { status };
        if (status === provider_registration_schema_1.ProviderStatus.REJECTED) {
            updateData.rejectionReason = rejectionReason || 'Your application did not meet our requirements.';
        }
        const provider = await this.providerRegistrationModel
            .findByIdAndUpdate(providerId, updateData, { new: true })
            .populate('userId', 'firstName lastName email phoneNumber')
            .populate('selectedServices', 'name refId icon')
            .lean()
            .exec();
        if (!provider) {
            throw new common_1.NotFoundException(`Provider with ID ${providerId} not found`);
        }
        try {
            const user = provider.userId;
            const email = provider.email || user?.email;
            const firstName = user?.firstName || provider.firstName || 'Provider';
            const businessName = provider.businessName || 'Your Business';
            if (!email) {
                console.error(`[EMAIL] ❌ No email address found for provider ${providerId}. Cannot send email.`);
                console.error(`[EMAIL] Provider data:`, JSON.stringify(provider, null, 2));
            }
            else {
                if (status === provider_registration_schema_1.ProviderStatus.APPROVED) {
                    console.log(`[EMAIL] Attempting to send approval email to ${email}`);
                    await this.emailService.sendProviderApprovalEmail(email, firstName, businessName);
                    console.log(`[EMAIL] ✅ Provider approval email sent successfully to ${email}`);
                }
                else if (status === provider_registration_schema_1.ProviderStatus.REJECTED) {
                    console.log(`[EMAIL] Attempting to send rejection email to ${email}`);
                    console.log(`[EMAIL] Rejection reason: ${rejectionReason || 'Not provided'}`);
                    await this.emailService.sendProviderRejectionEmail(email, firstName, businessName, rejectionReason || 'Your application did not meet our requirements.');
                    console.log(`[EMAIL] ✅ Provider rejection email sent successfully to ${email}`);
                }
            }
        }
        catch (error) {
            console.error(`[EMAIL] ❌ Failed to send status update email:`, error);
            if (error instanceof Error) {
                console.error(`[EMAIL] Error message: ${error.message}`);
                console.error(`[EMAIL] Error stack: ${error.stack}`);
            }
        }
        return provider;
    }
    async updateProvider(providerId, updateData) {
        if (!mongoose_2.Types.ObjectId.isValid(providerId)) {
            throw new common_1.BadRequestException('Invalid provider ID format');
        }
        const provider = await this.providerRegistrationModel
            .findByIdAndUpdate(providerId, updateData, { new: true })
            .populate('userId', 'firstName lastName email phoneNumber')
            .populate('selectedServices', 'name refId icon')
            .lean()
            .exec();
        if (!provider) {
            throw new common_1.NotFoundException(`Provider with ID ${providerId} not found`);
        }
        return provider;
    }
};
exports.ProviderRegistrationService = ProviderRegistrationService;
exports.ProviderRegistrationService = ProviderRegistrationService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(provider_registration_schema_1.ProviderRegistration.name)),
    __param(1, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __param(2, (0, mongoose_1.InjectModel)(category_schema_1.Category.name)),
    __param(3, (0, mongoose_1.InjectModel)(booking_schema_1.Booking.name)),
    __param(4, (0, mongoose_1.InjectModel)(service_schema_1.Service.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        jwt_1.JwtService,
        email_service_1.EmailService])
], ProviderRegistrationService);
//# sourceMappingURL=provider-registration.service.js.map
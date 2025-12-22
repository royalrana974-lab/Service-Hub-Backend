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
exports.BookingsController = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("mongoose");
const bookings_service_1 = require("./bookings.service");
const create_booking_dto_1 = require("./dto/create-booking.dto");
const update_booking_status_dto_1 = require("./dto/update-booking-status.dto");
const check_slot_availability_dto_1 = require("./dto/check-slot-availability.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const payment_service_1 = require("../payment/payment.service");
let BookingsController = class BookingsController {
    constructor(bookingsService, paymentService) {
        this.bookingsService = bookingsService;
        this.paymentService = paymentService;
    }
    async create(dto, req) {
        const user = req.user;
        if (!user || (!user._id && !user.id)) {
            throw new Error('User not authenticated');
        }
        const userId = (user._id || user.id).toString();
        const booking = await this.bookingsService.create(dto, userId);
        if (dto.paymentIntentId) {
            try {
                await this.paymentService.updatePaymentWithBooking(dto.paymentIntentId, booking._id.toString());
            }
            catch (error) {
                console.error('Error updating payment record with bookingId:', error);
            }
        }
        return booking;
    }
    async findAll(req) {
        try {
            const user = req.user;
            const isAdmin = user?.role?.toLowerCase() === 'admin';
            console.log(`GET /bookings - User: ${user?._id || user?.id}, Role: ${user?.role}, IsAdmin: ${isAdmin}`);
            if (isAdmin) {
                const bookings = await this.bookingsService.findAll();
                console.log(`Admin request: Returning ${bookings.length} bookings`);
                return bookings;
            }
            else {
                const userId = (user._id || user.id).toString();
                const bookings = await this.bookingsService.findByUserId(userId);
                console.log(`User request: Returning ${bookings.length} bookings for user ${userId}`);
                return bookings;
            }
        }
        catch (error) {
            console.error('Error in findAll controller:', error);
            throw error;
        }
    }
    async getStats(req) {
        const user = req.user;
        const isAdmin = user?.role?.toLowerCase() === 'admin';
        if (!isAdmin) {
            throw new Error('Only admins can access booking statistics');
        }
        return this.bookingsService.getStats();
    }
    async getMyBookings(req) {
        try {
            const user = req.user;
            if (!user || (!user._id && !user.id)) {
                throw new common_1.BadRequestException('User not authenticated');
            }
            const userId = (user._id || user.id).toString();
            console.log(`GET /bookings/my-bookings - User: ${userId}`);
            const bookings = await this.bookingsService.findByUserId(userId);
            console.log(`Found ${bookings.length} bookings for user ${userId}`);
            return bookings;
        }
        catch (error) {
            console.error('Error in getMyBookings:', error);
            throw error;
        }
    }
    async getMyProviderBookings(req) {
        const user = req.user;
        if (!user || (!user._id && !user.id)) {
            throw new Error('User not authenticated');
        }
        const userId = (user._id || user.id).toString();
        console.log('Getting bookings for provider userId:', userId);
        const bookings = await this.bookingsService.findByProviderUserId(userId);
        console.log('Found bookings:', bookings.length);
        return bookings;
    }
    async getProviderBookings(providerId) {
        return this.bookingsService.findByProviderId(providerId);
    }
    async findOne(id) {
        return this.bookingsService.findById(id);
    }
    async updateStatus(id, dto, req) {
        try {
            const user = req.user;
            if (!user || (!user._id && !user.id)) {
                throw new Error('User not authenticated');
            }
            const userId = (user._id || user.id).toString();
            const userRole = user.role?.toLowerCase();
            console.log(`Update status request for booking ${id} with status ${dto.status} from user ${userId} (role: ${userRole})`);
            const providerUserId = userRole === 'provider' ? userId : undefined;
            const booking = await this.bookingsService.updateStatus(id, dto, providerUserId);
            return booking;
        }
        catch (error) {
            console.error(`Error in updateStatus controller for booking ${id}:`, error);
            throw error;
        }
    }
    async checkSlotAvailability(dto) {
        return this.bookingsService.checkSlotAvailability(dto.providerId, dto.bookingDate, dto.bookingTime);
    }
    async cancel(id, req) {
        try {
            const user = req.user;
            if (!user || (!user._id && !user.id)) {
                throw new common_1.BadRequestException('User not authenticated');
            }
            const userId = (user._id || user.id).toString();
            const booking = await this.bookingsService.findById(id);
            if (!booking) {
                throw new common_1.NotFoundException('Booking not found');
            }
            const bookingUserId = booking.userId instanceof mongoose_1.Types.ObjectId
                ? booking.userId.toString()
                : String(booking.userId);
            if (bookingUserId !== userId) {
                throw new common_1.BadRequestException('You do not have permission to cancel this booking');
            }
            const cancelledBooking = await this.bookingsService.cancel(id);
            console.log(`Booking ${id} cancelled successfully by user ${userId}`);
            return cancelledBooking;
        }
        catch (error) {
            console.error(`Error cancelling booking ${id}:`, error);
            throw error;
        }
    }
};
exports.BookingsController = BookingsController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_booking_dto_1.CreateBookingDto, Object]),
    __metadata("design:returntype", Promise)
], BookingsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BookingsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('stats'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BookingsController.prototype, "getStats", null);
__decorate([
    (0, common_1.Get)('my-bookings'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BookingsController.prototype, "getMyBookings", null);
__decorate([
    (0, common_1.Get)('provider/my-bookings'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BookingsController.prototype, "getMyProviderBookings", null);
__decorate([
    (0, common_1.Get)('provider/:providerId'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('providerId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], BookingsController.prototype, "getProviderBookings", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], BookingsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':id/status'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_booking_status_dto_1.UpdateBookingStatusDto, Object]),
    __metadata("design:returntype", Promise)
], BookingsController.prototype, "updateStatus", null);
__decorate([
    (0, common_1.Post)('check-slot'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [check_slot_availability_dto_1.CheckSlotAvailabilityDto]),
    __metadata("design:returntype", Promise)
], BookingsController.prototype, "checkSlotAvailability", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], BookingsController.prototype, "cancel", null);
exports.BookingsController = BookingsController = __decorate([
    (0, common_1.Controller)('bookings'),
    __metadata("design:paramtypes", [bookings_service_1.BookingsService,
        payment_service_1.PaymentService])
], BookingsController);
//# sourceMappingURL=bookings.controller.js.map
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
exports.BookingsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const booking_schema_1 = require("./schemas/booking.schema");
const service_schema_1 = require("../services/schemas/service.schema");
const user_schema_1 = require("../user/schemas/user.schema");
const provider_registration_schema_1 = require("../provider-registration/schemas/provider-registration.schema");
const payment_service_1 = require("../payment/payment.service");
const payment_schema_1 = require("../payment/schemas/payment.schema");
const email_service_1 = require("../email/email.service");
let BookingsService = class BookingsService {
    constructor(bookingModel, serviceModel, userModel, providerRegistrationModel, paymentService, emailService) {
        this.bookingModel = bookingModel;
        this.serviceModel = serviceModel;
        this.userModel = userModel;
        this.providerRegistrationModel = providerRegistrationModel;
        this.paymentService = paymentService;
        this.emailService = emailService;
    }
    async create(dto, userId) {
        const service = await this.serviceModel.findById(dto.serviceId);
        if (!service) {
            throw new common_1.NotFoundException('Service not found');
        }
        const user = await this.userModel.findById(userId);
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const bookingDate = new Date(dto.bookingDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        bookingDate.setHours(0, 0, 0, 0);
        if (bookingDate < today) {
            throw new common_1.BadRequestException('Cannot book services for past dates. Please select today or a future date.');
        }
        const now = new Date();
        if (bookingDate.getTime() === today.getTime()) {
            const bookingTime = this.parseTimeString(dto.bookingTime);
            const currentTime = now.getHours() * 60 + now.getMinutes();
            if (bookingTime <= currentTime) {
                throw new common_1.BadRequestException('Cannot book services for past time slots. Please select a future time.');
            }
        }
        const existingBooking = await this.bookingModel.findOne({
            providerId: dto.providerId,
            bookingDate: new Date(dto.bookingDate),
            bookingTime: dto.bookingTime,
            status: { $nin: [booking_schema_1.BookingStatus.CANCELLED, booking_schema_1.BookingStatus.COMPLETED] },
        });
        if (existingBooking) {
            throw new common_1.BadRequestException('This time slot is already booked with this provider. Please choose another time or wait until the existing job is completed.');
        }
        const bookingId = await this.generateBookingId();
        const paymentMethod = dto.paymentIntentId ? booking_schema_1.PaymentMethod.STRIPE : booking_schema_1.PaymentMethod.CASH;
        const paymentStatus = dto.paymentIntentId ? booking_schema_1.PaymentStatus.PAID : booking_schema_1.PaymentStatus.PENDING;
        const booking = new this.bookingModel({
            ...dto,
            userId,
            bookingId,
            status: booking_schema_1.BookingStatus.PENDING,
            paymentMethod,
            paymentStatus,
            paymentIntentId: dto.paymentIntentId || undefined,
        });
        const savedBooking = await booking.save();
        try {
            const bookingDateFormatted = new Date(dto.bookingDate).toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
            });
            let providerName = 'Service Provider';
            try {
                const provider = await this.providerRegistrationModel.findById(dto.providerId);
                if (provider) {
                    providerName =
                        provider.businessName ||
                            `${provider.firstName} ${provider.lastName}`.trim() ||
                            'Service Provider';
                }
            }
            catch (err) {
                console.error('Error fetching provider name for email:', err);
            }
            console.log(`[EMAIL] Sending booking confirmation email to ${dto.customerEmail}`);
            await this.emailService.sendBookingConfirmationEmail(dto.customerEmail, {
                bookingId: savedBooking.bookingId,
                serviceName: service.name,
                bookingDate: bookingDateFormatted,
                bookingTime: dto.bookingTime,
                customerName: dto.customerName,
                amount: dto.amount,
                address: dto.customerAddress,
                providerName,
            });
            console.log(`[EMAIL] ✅ Booking confirmation email sent successfully to ${dto.customerEmail}`);
        }
        catch (error) {
            console.error(`[EMAIL] ❌ Failed to send booking confirmation email to ${dto.customerEmail}:`, error);
            console.error(`[EMAIL] Error details:`, error instanceof Error ? error.message : error);
        }
        return savedBooking;
    }
    async findAll() {
        try {
            const bookings = await this.bookingModel
                .find()
                .populate('userId', 'firstName lastName email')
                .populate('serviceId', 'name')
                .populate('providerId', 'businessName')
                .sort({ createdAt: -1 })
                .exec();
            console.log(`findAll: Found ${bookings.length} bookings`);
            return bookings;
        }
        catch (error) {
            console.error('Error in findAll:', error);
            throw error;
        }
    }
    async findByUserId(userId) {
        try {
            let userIdObjectId;
            try {
                userIdObjectId = new mongoose_2.Types.ObjectId(userId);
            }
            catch (error) {
                console.error(`Invalid userId format: ${userId}`);
                return [];
            }
            const bookings = await this.bookingModel
                .find({
                $or: [
                    { userId: userIdObjectId },
                    { userId: userId },
                    { userId: userIdObjectId.toString() },
                ],
            })
                .populate('serviceId', 'name icon')
                .populate('providerId', 'businessName firstName lastName')
                .sort({ createdAt: -1 })
                .exec();
            console.log(`findByUserId: Found ${bookings.length} bookings for userId ${userId} (ObjectId: ${userIdObjectId})`);
            if (bookings.length === 0) {
                const totalBookings = await this.bookingModel.countDocuments({});
                console.log(`Total bookings in database: ${totalBookings}`);
                if (totalBookings > 0) {
                    const sampleBooking = await this.bookingModel.findOne({}).lean();
                    if (sampleBooking) {
                        const sampleUserId = sampleBooking.userId instanceof mongoose_2.Types.ObjectId
                            ? sampleBooking.userId.toString()
                            : String(sampleBooking.userId);
                        console.log(`Sample booking userId: ${sampleUserId}, requested userId: ${userId}, match: ${sampleUserId === userId}`);
                    }
                }
            }
            return bookings;
        }
        catch (error) {
            console.error('Error in findByUserId:', error);
            throw error;
        }
    }
    async findByProviderId(providerId) {
        return this.bookingModel
            .find({ providerId })
            .populate('userId', 'firstName lastName email')
            .populate('serviceId', 'name')
            .sort({ createdAt: -1 })
            .exec();
    }
    async findByProviderUserId(userId) {
        try {
            console.log('Finding provider registration for userId:', userId);
            const provider = await this.providerRegistrationModel
                .findOne({ userId: new mongoose_2.Types.ObjectId(userId) })
                .exec();
            if (!provider) {
                console.log('Provider registration not found for userId:', userId);
                return [];
            }
            const providerObjectId = provider._id instanceof mongoose_2.Types.ObjectId
                ? provider._id
                : new mongoose_2.Types.ObjectId(String(provider._id));
            let bookings = await this.bookingModel
                .find({ providerId: providerObjectId })
                .populate({ path: 'userId', select: 'firstName lastName email' })
                .populate({ path: 'serviceId', select: 'name', model: 'Service' })
                .sort({ createdAt: -1 })
                .exec();
            console.log('Query used providerId:', providerObjectId.toString());
            console.log('Found bookings count:', bookings.length);
            if (bookings.length === 0) {
                const allBookings = await this.bookingModel.find({}).limit(10).exec();
                console.log('Total bookings in DB:', allBookings.length);
                console.log('Searching for providerId:', providerObjectId.toString());
                console.log('Sample providerIds from bookings:', allBookings.map((b) => ({
                    bookingId: b.bookingId,
                    providerId: b.providerId?.toString(),
                    providerIdType: b.providerId?.constructor?.name,
                    matches: b.providerId?.toString() === providerObjectId.toString(),
                })));
                const stringQuery = await this.bookingModel
                    .find({ providerId: providerObjectId.toString() })
                    .populate({ path: 'userId', select: 'firstName lastName email' })
                    .populate({ path: 'serviceId', select: 'name', model: 'Service' })
                    .sort({ createdAt: -1 })
                    .exec();
                console.log('String query result count:', stringQuery.length);
                if (stringQuery.length > 0) {
                    bookings = stringQuery;
                }
            }
            return bookings;
        }
        catch (error) {
            console.error('Error in findByProviderUserId:', error);
            throw error;
        }
    }
    async findById(id) {
        const booking = await this.bookingModel
            .findById(id)
            .populate('userId', 'firstName lastName email')
            .populate('serviceId', 'name')
            .populate('providerId', 'businessName')
            .exec();
        if (!booking) {
            throw new common_1.NotFoundException('Booking not found');
        }
        return booking;
    }
    async updateStatus(id, dto, providerUserId) {
        try {
            const booking = await this.bookingModel.findById(id);
            if (!booking) {
                throw new common_1.NotFoundException(`Booking with ID ${id} not found`);
            }
            if (providerUserId) {
                const provider = await this.providerRegistrationModel.findOne({
                    userId: new mongoose_2.Types.ObjectId(providerUserId),
                });
                if (!provider) {
                    throw new common_1.BadRequestException('Provider registration not found');
                }
                const providerId = provider._id.toString();
                const bookingProviderId = booking.providerId instanceof mongoose_2.Types.ObjectId
                    ? booking.providerId.toString()
                    : String(booking.providerId);
                if (providerId !== bookingProviderId) {
                    throw new common_1.BadRequestException('You do not have permission to update this booking');
                }
            }
            console.log(`Updating booking ${id} status from ${booking.status} to ${dto.status}`);
            const previousStatus = booking.status;
            booking.status = dto.status;
            const updatedBooking = await booking.save();
            if (dto.status !== booking_schema_1.BookingStatus.PENDING && booking.customerEmail) {
                console.log(`[EMAIL] Attempting to send status update email for booking ${id}, status: ${dto.status}, email: ${booking.customerEmail}`);
                try {
                    let serviceName = 'Service';
                    if (booking.serviceId &&
                        typeof booking.serviceId === 'object' &&
                        'name' in booking.serviceId) {
                        serviceName = booking.serviceId.name;
                    }
                    else {
                        const service = await this.serviceModel.findById(booking.serviceId);
                        if (service) {
                            serviceName = service.name;
                        }
                    }
                    console.log(`[EMAIL] Service name: ${serviceName}`);
                    let providerName = 'Service Provider';
                    try {
                        let providerIdToQuery;
                        if (booking.providerId instanceof mongoose_2.Types.ObjectId) {
                            providerIdToQuery = booking.providerId;
                        }
                        else {
                            providerIdToQuery = new mongoose_2.Types.ObjectId(String(booking.providerId));
                        }
                        const provider = await this.providerRegistrationModel.findById(providerIdToQuery);
                        if (provider) {
                            providerName =
                                provider.businessName ||
                                    `${provider.firstName || ''} ${provider.lastName || ''}`.trim() ||
                                    'Service Provider';
                        }
                        console.log(`[EMAIL] Provider name: ${providerName}`);
                    }
                    catch (providerErr) {
                        console.error(`[EMAIL] Error fetching provider:`, providerErr);
                    }
                    const bookingDateFormatted = booking.bookingDate
                        ? new Date(booking.bookingDate).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                        })
                        : undefined;
                    console.log(`[EMAIL] Sending status update email with details:`, {
                        bookingId: booking.bookingId,
                        serviceName,
                        status: dto.status,
                        customerName: booking.customerName,
                        bookingDate: bookingDateFormatted,
                        bookingTime: booking.bookingTime,
                        address: booking.customerAddress,
                        amount: booking.amount,
                        providerName,
                    });
                    await this.emailService.sendBookingStatusUpdateEmail(booking.customerEmail, {
                        bookingId: booking.bookingId || 'N/A',
                        serviceName,
                        status: dto.status,
                        customerName: booking.customerName,
                        bookingDate: bookingDateFormatted,
                        bookingTime: booking.bookingTime,
                        address: booking.customerAddress,
                        amount: booking.amount,
                        providerName,
                    });
                    console.log(`[EMAIL] ✅ Booking status update email sent successfully to ${booking.customerEmail} for status: ${dto.status}`);
                }
                catch (error) {
                    console.error(`[EMAIL] ❌ Failed to send booking status update email to ${booking.customerEmail}:`, error);
                    console.error(`[EMAIL] Error details:`, error instanceof Error ? error.message : error);
                    console.error(`[EMAIL] Error stack:`, error instanceof Error ? error.stack : 'No stack trace');
                }
            }
            else {
                console.log(`[EMAIL] Skipping email - Status: ${dto.status}, Email: ${booking.customerEmail}`);
            }
            if (dto.status === booking_schema_1.BookingStatus.COMPLETED && booking.paymentMethod === booking_schema_1.PaymentMethod.CASH) {
                try {
                    const existingPayments = await this.paymentService.getPaymentsByBookingId(id);
                    if (existingPayments.length === 0) {
                        const cashPaymentIntentId = `cash_${booking.bookingId || id}_${Date.now()}`;
                        await this.paymentService.savePayment({
                            paymentIntentId: cashPaymentIntentId,
                            amount: booking.amount,
                            currency: 'eur',
                            paymentMethod: payment_schema_1.PaymentMethod.CASH,
                            status: payment_schema_1.PaymentStatus.SUCCEEDED,
                            userId: booking.userId.toString(),
                            bookingId: id,
                            customerEmail: booking.customerEmail,
                            customerName: booking.customerName,
                            customerPhone: booking.customerPhone,
                            metadata: {
                                bookingId: booking.bookingId,
                                paymentType: 'cash_on_delivery',
                                completedAt: new Date().toISOString(),
                            },
                        });
                        updatedBooking.paymentStatus = booking_schema_1.PaymentStatus.PAID;
                        await updatedBooking.save();
                        console.log(`Payment record created for cash on delivery booking ${id}`);
                    }
                    else {
                        console.log(`Payment record already exists for booking ${id}`);
                    }
                }
                catch (error) {
                    console.error(`Error creating payment record for cash booking ${id}:`, error);
                }
            }
            console.log(`Booking ${id} status updated successfully to ${updatedBooking.status}`);
            return updatedBooking;
        }
        catch (error) {
            console.error(`Error updating booking status for ID ${id}:`, error);
            if (error instanceof common_1.NotFoundException || error instanceof common_1.BadRequestException) {
                throw error;
            }
            throw new common_1.BadRequestException(`Failed to update booking status: ${error.message}`);
        }
    }
    async cancel(id) {
        const booking = await this.bookingModel.findById(id);
        if (!booking) {
            throw new common_1.NotFoundException('Booking not found');
        }
        booking.status = booking_schema_1.BookingStatus.CANCELLED;
        return booking.save();
    }
    async getStats() {
        const total = await this.bookingModel.countDocuments();
        const completed = await this.bookingModel.countDocuments({ status: booking_schema_1.BookingStatus.COMPLETED });
        const pending = await this.bookingModel.countDocuments({ status: booking_schema_1.BookingStatus.PENDING });
        const inProgress = await this.bookingModel.countDocuments({
            status: booking_schema_1.BookingStatus.IN_PROGRESS,
        });
        const accepted = await this.bookingModel.countDocuments({ status: booking_schema_1.BookingStatus.ACCEPTED });
        return {
            total,
            completed,
            pending,
            inProgress,
            accepted,
        };
    }
    async checkSlotAvailability(providerId, bookingDate, bookingTime) {
        try {
            const bookingDateObj = new Date(bookingDate);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            bookingDateObj.setHours(0, 0, 0, 0);
            if (bookingDateObj < today) {
                return {
                    available: false,
                    message: 'Cannot book services for past dates. Please select today or a future date.',
                };
            }
            const now = new Date();
            if (bookingDateObj.getTime() === today.getTime()) {
                const bookingTimeMinutes = this.parseTimeString(bookingTime);
                const currentTimeMinutes = now.getHours() * 60 + now.getMinutes();
                if (bookingTimeMinutes <= currentTimeMinutes) {
                    return {
                        available: false,
                        message: 'Cannot book services for past time slots. Please select a future time.',
                    };
                }
            }
            const existingBooking = await this.bookingModel.findOne({
                providerId: new mongoose_2.Types.ObjectId(providerId),
                bookingDate: bookingDateObj,
                bookingTime: bookingTime,
                status: { $nin: [booking_schema_1.BookingStatus.CANCELLED, booking_schema_1.BookingStatus.COMPLETED] },
            });
            if (existingBooking) {
                return {
                    available: false,
                    message: 'This time slot is already booked. Please choose another time or wait until the existing job is completed.',
                };
            }
            return { available: true };
        }
        catch (error) {
            console.error('Error checking slot availability:', error);
            return { available: false, message: 'Error checking slot availability' };
        }
    }
    parseTimeString(timeString) {
        const timeRegex = /(\d+):(\d+)\s*(AM|PM)/i;
        const match = timeString.match(timeRegex);
        if (!match) {
            return 0;
        }
        let hours = parseInt(match[1], 10);
        const minutes = parseInt(match[2], 10);
        const period = match[3].toUpperCase();
        if (period === 'PM' && hours !== 12) {
            hours += 12;
        }
        else if (period === 'AM' && hours === 12) {
            hours = 0;
        }
        return hours * 60 + minutes;
    }
    async generateBookingId() {
        const latestBooking = await this.bookingModel.findOne().sort({ createdAt: -1 }).exec();
        if (!latestBooking || !latestBooking.bookingId) {
            return 'B001';
        }
        const match = latestBooking.bookingId.match(/B(\d+)/);
        if (!match) {
            return 'B001';
        }
        const nextNumber = parseInt(match[1], 10) + 1;
        return `B${nextNumber.toString().padStart(3, '0')}`;
    }
};
exports.BookingsService = BookingsService;
exports.BookingsService = BookingsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(booking_schema_1.Booking.name)),
    __param(1, (0, mongoose_1.InjectModel)(service_schema_1.Service.name)),
    __param(2, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __param(3, (0, mongoose_1.InjectModel)(provider_registration_schema_1.ProviderRegistration.name)),
    __param(4, (0, common_1.Inject)((0, common_1.forwardRef)(() => payment_service_1.PaymentService))),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        payment_service_1.PaymentService,
        email_service_1.EmailService])
], BookingsService);
//# sourceMappingURL=bookings.service.js.map
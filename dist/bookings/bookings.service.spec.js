"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const bookings_service_1 = require("./bookings.service");
const bookings_service_test_setup_1 = require("./bookings.service.test-setup");
const booking_schema_1 = require("./schemas/booking.schema");
const mongoose_1 = require("mongoose");
describe('BookingsService', () => {
    let service;
    beforeEach(async () => {
        const module = await (0, bookings_service_test_setup_1.createBookingsTestModule)();
        service = module.get(bookings_service_1.BookingsService);
        (0, bookings_service_test_setup_1.resetBookingMocks)();
    });
    afterEach(() => {
        jest.clearAllMocks();
    });
    describe('create', () => {
        const futureDate = new Date();
        futureDate.setDate(futureDate.getDate() + 7);
        const dto = {
            serviceId: '507f1f77bcf86cd799439021',
            providerId: '507f1f77bcf86cd799439022',
            bookingDate: futureDate.toISOString().split('T')[0],
            bookingTime: '10:00 AM',
            customerName: 'John Doe',
            customerPhone: '1234567890',
            customerEmail: 'john@example.com',
            customerAddress: '123 Main St',
            amount: 100,
        };
        const userId = '507f1f77bcf86cd799439020';
        it('should create a booking successfully', async () => {
            bookings_service_test_setup_1.mockServiceModel.findById.mockResolvedValue(bookings_service_test_setup_1.mockService);
            bookings_service_test_setup_1.mockUserModel.findById.mockResolvedValue(bookings_service_test_setup_1.mockUser);
            bookings_service_test_setup_1.mockBookingModel.findOne.mockResolvedValue(null);
            bookings_service_test_setup_1.mockBookingModel.findOne.mockReturnValueOnce(null).mockReturnValueOnce({
                sort: jest.fn().mockReturnValue({
                    exec: jest.fn().mockResolvedValue(null),
                }),
            });
            const mockSave = jest.fn().mockResolvedValue(bookings_service_test_setup_1.mockBooking);
            bookings_service_test_setup_1.mockBookingModel.mockReturnValue({
                ...bookings_service_test_setup_1.mockBooking,
                save: mockSave,
            });
            bookings_service_test_setup_1.mockProviderRegistrationModel.findById.mockResolvedValue(bookings_service_test_setup_1.mockProvider);
            const result = await service.create(dto, userId);
            expect(result).toBeDefined();
            expect(bookings_service_test_setup_1.mockServiceModel.findById).toHaveBeenCalledWith(dto.serviceId);
            expect(bookings_service_test_setup_1.mockUserModel.findById).toHaveBeenCalledWith(userId);
            expect(mockSave).toHaveBeenCalled();
        });
        it('should throw NotFoundException if service not found', async () => {
            bookings_service_test_setup_1.mockServiceModel.findById.mockResolvedValue(null);
            await expect(service.create(dto, userId)).rejects.toThrow(common_1.NotFoundException);
        });
        it('should throw NotFoundException if user not found', async () => {
            bookings_service_test_setup_1.mockServiceModel.findById.mockResolvedValue(bookings_service_test_setup_1.mockService);
            bookings_service_test_setup_1.mockUserModel.findById.mockResolvedValue(null);
            await expect(service.create(dto, userId)).rejects.toThrow(common_1.NotFoundException);
        });
        it('should throw BadRequestException for past booking date', async () => {
            const pastDate = new Date('2020-01-01');
            const pastDto = { ...dto, bookingDate: pastDate.toISOString() };
            bookings_service_test_setup_1.mockServiceModel.findById.mockResolvedValue(bookings_service_test_setup_1.mockService);
            bookings_service_test_setup_1.mockUserModel.findById.mockResolvedValue(bookings_service_test_setup_1.mockUser);
            await expect(service.create(pastDto, userId)).rejects.toThrow(common_1.BadRequestException);
        });
        it('should throw BadRequestException if time slot already booked', async () => {
            bookings_service_test_setup_1.mockServiceModel.findById.mockResolvedValue(bookings_service_test_setup_1.mockService);
            bookings_service_test_setup_1.mockUserModel.findById.mockResolvedValue(bookings_service_test_setup_1.mockUser);
            bookings_service_test_setup_1.mockBookingModel.findOne.mockResolvedValue(bookings_service_test_setup_1.mockBooking);
            await expect(service.create(dto, userId)).rejects.toThrow(common_1.BadRequestException);
        });
    });
    describe('findAll', () => {
        it('should return all bookings', async () => {
            const mockQuery = {
                populate: jest.fn().mockReturnThis(),
                sort: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue([bookings_service_test_setup_1.mockBooking]),
            };
            bookings_service_test_setup_1.mockBookingModel.find.mockReturnValue(mockQuery);
            const result = await service.findAll();
            expect(result).toEqual([bookings_service_test_setup_1.mockBooking]);
            expect(bookings_service_test_setup_1.mockBookingModel.find).toHaveBeenCalled();
        });
    });
    describe('findByUserId', () => {
        it('should return bookings for a user', async () => {
            const userId = '507f1f77bcf86cd799439020';
            const mockQuery = {
                populate: jest.fn().mockReturnThis(),
                sort: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue([bookings_service_test_setup_1.mockBooking]),
            };
            bookings_service_test_setup_1.mockBookingModel.find.mockReturnValue(mockQuery);
            const result = await service.findByUserId(userId);
            expect(result).toEqual([bookings_service_test_setup_1.mockBooking]);
            expect(bookings_service_test_setup_1.mockBookingModel.find).toHaveBeenCalled();
        });
        it('should return empty array for invalid userId format', async () => {
            const invalidUserId = 'invalid';
            const result = await service.findByUserId(invalidUserId);
            expect(result).toEqual([]);
        });
    });
    describe('findByProviderId', () => {
        it('should return bookings for a provider', async () => {
            const providerId = '507f1f77bcf86cd799439022';
            const mockQuery = {
                populate: jest.fn().mockReturnThis(),
                sort: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue([bookings_service_test_setup_1.mockBooking]),
            };
            bookings_service_test_setup_1.mockBookingModel.find.mockReturnValue(mockQuery);
            const result = await service.findByProviderId(providerId);
            expect(result).toEqual([bookings_service_test_setup_1.mockBooking]);
            expect(bookings_service_test_setup_1.mockBookingModel.find).toHaveBeenCalledWith({ providerId });
        });
    });
    describe('findByProviderUserId', () => {
        it('should return bookings for a provider by userId', async () => {
            const userId = '507f1f77bcf86cd799439020';
            bookings_service_test_setup_1.mockProviderRegistrationModel.findOne.mockReturnValue({
                exec: jest.fn().mockResolvedValue(bookings_service_test_setup_1.mockProvider),
            });
            const mockQuery = {
                populate: jest.fn().mockReturnThis(),
                sort: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue([bookings_service_test_setup_1.mockBooking]),
            };
            bookings_service_test_setup_1.mockBookingModel.find.mockReturnValue(mockQuery);
            const result = await service.findByProviderUserId(userId);
            expect(result).toEqual([bookings_service_test_setup_1.mockBooking]);
            expect(bookings_service_test_setup_1.mockProviderRegistrationModel.findOne).toHaveBeenCalled();
        });
        it('should return empty array if provider not found', async () => {
            const userId = '507f1f77bcf86cd799439020';
            bookings_service_test_setup_1.mockProviderRegistrationModel.findOne.mockReturnValue({
                exec: jest.fn().mockResolvedValue(null),
            });
            const result = await service.findByProviderUserId(userId);
            expect(result).toEqual([]);
        });
    });
    describe('findById', () => {
        it('should return a booking by id', async () => {
            const id = '507f1f77bcf86cd799439011';
            const mockQuery = {
                populate: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue(bookings_service_test_setup_1.mockBooking),
            };
            bookings_service_test_setup_1.mockBookingModel.findById.mockReturnValue(mockQuery);
            const result = await service.findById(id);
            expect(result).toEqual(bookings_service_test_setup_1.mockBooking);
            expect(bookings_service_test_setup_1.mockBookingModel.findById).toHaveBeenCalledWith(id);
        });
        it('should throw NotFoundException if booking not found', async () => {
            const id = '507f1f77bcf86cd799439011';
            const mockQuery = {
                populate: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue(null),
            };
            bookings_service_test_setup_1.mockBookingModel.findById.mockReturnValue(mockQuery);
            await expect(service.findById(id)).rejects.toThrow(common_1.NotFoundException);
        });
    });
    describe('updateStatus', () => {
        const id = '507f1f77bcf86cd799439011';
        const dto = { status: booking_schema_1.BookingStatus.ACCEPTED };
        it('should update booking status successfully', async () => {
            const bookingWithSave = {
                ...bookings_service_test_setup_1.mockBooking,
                status: booking_schema_1.BookingStatus.PENDING,
                customerEmail: 'customer@example.com',
                customerName: 'John Doe',
                save: jest.fn().mockResolvedValue({ ...bookings_service_test_setup_1.mockBooking, status: booking_schema_1.BookingStatus.ACCEPTED }),
            };
            bookings_service_test_setup_1.mockBookingModel.findById.mockResolvedValue(bookingWithSave);
            bookings_service_test_setup_1.mockServiceModel.findById.mockResolvedValue(bookings_service_test_setup_1.mockService);
            bookings_service_test_setup_1.mockProviderRegistrationModel.findById.mockResolvedValue(bookings_service_test_setup_1.mockProvider);
            const result = await service.updateStatus(id, dto);
            expect(result.status).toBe(booking_schema_1.BookingStatus.ACCEPTED);
            expect(bookingWithSave.save).toHaveBeenCalled();
        });
        it('should throw NotFoundException if booking not found', async () => {
            bookings_service_test_setup_1.mockBookingModel.findById.mockResolvedValue(null);
            await expect(service.updateStatus(id, dto)).rejects.toThrow(common_1.NotFoundException);
        });
        it('should verify provider permission when providerUserId provided', async () => {
            const providerUserId = '507f1f77bcf86cd799439020';
            const savedBooking = {
                ...bookings_service_test_setup_1.mockBooking,
                userId: new mongoose_1.Types.ObjectId('507f1f77bcf86cd799439020'),
                providerId: new mongoose_1.Types.ObjectId('507f1f77bcf86cd799439022'),
                serviceId: new mongoose_1.Types.ObjectId(bookings_service_test_setup_1.mockService._id),
                customerEmail: 'customer@example.com',
                customerName: 'John Doe',
                customerPhone: '1234567890',
                customerAddress: '123 Main St',
                bookingDate: new Date(),
                bookingTime: '10:00 AM',
                amount: 100,
                status: booking_schema_1.BookingStatus.ACCEPTED,
            };
            const bookingWithSave = {
                ...bookings_service_test_setup_1.mockBooking,
                userId: new mongoose_1.Types.ObjectId('507f1f77bcf86cd799439020'),
                providerId: new mongoose_1.Types.ObjectId('507f1f77bcf86cd799439022'),
                serviceId: new mongoose_1.Types.ObjectId(bookings_service_test_setup_1.mockService._id),
                customerEmail: 'customer@example.com',
                customerName: 'John Doe',
                customerPhone: '1234567890',
                customerAddress: '123 Main St',
                bookingDate: new Date(),
                bookingTime: '10:00 AM',
                amount: 100,
                save: jest.fn().mockResolvedValue(savedBooking),
            };
            bookings_service_test_setup_1.mockBookingModel.findById.mockResolvedValue(bookingWithSave);
            const providerIdObj = new mongoose_1.Types.ObjectId('507f1f77bcf86cd799439022');
            const providerWithMatchingId = {
                _id: providerIdObj,
                userId: new mongoose_1.Types.ObjectId('507f1f77bcf86cd799439020'),
                businessName: 'Clean Pro',
                firstName: 'Jane',
                lastName: 'Smith',
            };
            bookings_service_test_setup_1.mockProviderRegistrationModel.findOne.mockResolvedValue(providerWithMatchingId);
            bookings_service_test_setup_1.mockServiceModel.findById.mockResolvedValue(bookings_service_test_setup_1.mockService);
            bookings_service_test_setup_1.mockProviderRegistrationModel.findById.mockResolvedValue(providerWithMatchingId);
            const result = await service.updateStatus(id, dto, providerUserId);
            expect(result).toBeDefined();
            expect(bookings_service_test_setup_1.mockProviderRegistrationModel.findOne).toHaveBeenCalled();
        });
        it('should throw BadRequestException if provider does not own booking', async () => {
            const providerUserId = '507f1f77bcf86cd799439020';
            const bookingWithSave = {
                ...bookings_service_test_setup_1.mockBooking,
                providerId: new mongoose_1.Types.ObjectId('507f1f77bcf86cd799439999'),
                save: jest.fn().mockResolvedValue(bookings_service_test_setup_1.mockBooking),
            };
            bookings_service_test_setup_1.mockBookingModel.findById.mockResolvedValue(bookingWithSave);
            bookings_service_test_setup_1.mockProviderRegistrationModel.findOne.mockReturnValue({
                exec: jest.fn().mockResolvedValue({
                    ...bookings_service_test_setup_1.mockProvider,
                    _id: '507f1f77bcf86cd799439022',
                }),
            });
            await expect(service.updateStatus(id, dto, providerUserId)).rejects.toThrow(common_1.BadRequestException);
        });
        it('should create payment record when status is COMPLETED and payment method is CASH', async () => {
            const completedDto = { status: booking_schema_1.BookingStatus.COMPLETED };
            const bookingWithSave = {
                ...bookings_service_test_setup_1.mockBooking,
                userId: new mongoose_1.Types.ObjectId('507f1f77bcf86cd799439020'),
                status: booking_schema_1.BookingStatus.IN_PROGRESS,
                paymentMethod: booking_schema_1.PaymentMethod.CASH,
                paymentStatus: booking_schema_1.PaymentStatus.PENDING,
                customerEmail: 'customer@example.com',
                customerName: 'John Doe',
                customerPhone: '1234567890',
                save: jest.fn().mockResolvedValue({
                    ...bookings_service_test_setup_1.mockBooking,
                    status: booking_schema_1.BookingStatus.COMPLETED,
                    paymentStatus: booking_schema_1.PaymentStatus.PAID,
                }),
            };
            bookings_service_test_setup_1.mockBookingModel.findById.mockResolvedValue(bookingWithSave);
            bookings_service_test_setup_1.mockPaymentService.getPaymentsByBookingId.mockResolvedValue([]);
            bookings_service_test_setup_1.mockPaymentService.savePayment.mockResolvedValue({});
            bookings_service_test_setup_1.mockServiceModel.findById.mockResolvedValue(bookings_service_test_setup_1.mockService);
            bookings_service_test_setup_1.mockProviderRegistrationModel.findById.mockResolvedValue(bookings_service_test_setup_1.mockProvider);
            const result = await service.updateStatus(id, completedDto);
            expect(result.status).toBe(booking_schema_1.BookingStatus.COMPLETED);
            expect(bookings_service_test_setup_1.mockPaymentService.getPaymentsByBookingId).toHaveBeenCalledWith(id);
            expect(bookings_service_test_setup_1.mockPaymentService.savePayment).toHaveBeenCalled();
        });
    });
    describe('cancel', () => {
        it('should cancel a booking', async () => {
            const id = '507f1f77bcf86cd799439011';
            const bookingWithSave = {
                ...bookings_service_test_setup_1.mockBooking,
                status: booking_schema_1.BookingStatus.PENDING,
                save: jest.fn().mockResolvedValue({ ...bookings_service_test_setup_1.mockBooking, status: booking_schema_1.BookingStatus.CANCELLED }),
            };
            bookings_service_test_setup_1.mockBookingModel.findById.mockResolvedValue(bookingWithSave);
            const result = await service.cancel(id);
            expect(result.status).toBe(booking_schema_1.BookingStatus.CANCELLED);
            expect(bookingWithSave.save).toHaveBeenCalled();
        });
        it('should throw NotFoundException if booking not found', async () => {
            const id = '507f1f77bcf86cd799439011';
            bookings_service_test_setup_1.mockBookingModel.findById.mockResolvedValue(null);
            await expect(service.cancel(id)).rejects.toThrow(common_1.NotFoundException);
        });
    });
    describe('getStats', () => {
        it('should return booking statistics', async () => {
            bookings_service_test_setup_1.mockBookingModel.countDocuments
                .mockResolvedValueOnce(100)
                .mockResolvedValueOnce(50)
                .mockResolvedValueOnce(20)
                .mockResolvedValueOnce(20)
                .mockResolvedValueOnce(10);
            const result = await service.getStats();
            expect(result).toEqual({
                total: 100,
                completed: 50,
                pending: 20,
                inProgress: 20,
                accepted: 10,
            });
            expect(bookings_service_test_setup_1.mockBookingModel.countDocuments).toHaveBeenCalledTimes(5);
        });
    });
    describe('checkSlotAvailability', () => {
        it('should return available: true for available slot', async () => {
            const providerId = '507f1f77bcf86cd799439022';
            const bookingDate = new Date();
            bookingDate.setDate(bookingDate.getDate() + 1);
            const bookingTime = '10:00 AM';
            bookings_service_test_setup_1.mockBookingModel.findOne.mockResolvedValue(null);
            const result = await service.checkSlotAvailability(providerId, bookingDate.toISOString(), bookingTime);
            expect(result.available).toBe(true);
            expect(bookings_service_test_setup_1.mockBookingModel.findOne).toHaveBeenCalled();
        });
        it('should return available: false for past date', async () => {
            const providerId = '507f1f77bcf86cd799439022';
            const pastDate = new Date();
            pastDate.setDate(pastDate.getDate() - 1);
            const bookingTime = '10:00 AM';
            const result = await service.checkSlotAvailability(providerId, pastDate.toISOString(), bookingTime);
            expect(result.available).toBe(false);
            expect(result.message).toContain('past dates');
        });
        it('should return available: false if slot already booked', async () => {
            const providerId = '507f1f77bcf86cd799439022';
            const bookingDate = new Date();
            bookingDate.setDate(bookingDate.getDate() + 1);
            const bookingTime = '10:00 AM';
            bookings_service_test_setup_1.mockBookingModel.findOne.mockResolvedValue(bookings_service_test_setup_1.mockBooking);
            const result = await service.checkSlotAvailability(providerId, bookingDate.toISOString(), bookingTime);
            expect(result.available).toBe(false);
            expect(result.message).toContain('already booked');
        });
    });
});
//# sourceMappingURL=bookings.service.spec.js.map
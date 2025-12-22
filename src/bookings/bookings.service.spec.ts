import { NotFoundException, BadRequestException } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import {
  createBookingsTestModule,
  resetBookingMocks,
  mockBooking,
  mockService,
  mockUser,
  mockProvider,
  mockBookingModel,
  mockServiceModel,
  mockUserModel,
  mockProviderRegistrationModel,
  mockPaymentService,
  mockEmailService,
} from './bookings.service.test-setup';
import { BookingStatus, PaymentStatus, PaymentMethod } from './schemas/booking.schema';
import { Types } from 'mongoose';

describe('BookingsService', () => {
  let service: BookingsService;

  beforeEach(async () => {
    const module = await createBookingsTestModule();
    service = module.get<BookingsService>(BookingsService);
    resetBookingMocks();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    // Use a future date to avoid past date validation issues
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
      mockServiceModel.findById.mockResolvedValue(mockService);
      mockUserModel.findById.mockResolvedValue(mockUser);
      // Mock findOne for double booking check
      mockBookingModel.findOne.mockResolvedValue(null);
      // Mock findOne for generateBookingId
      mockBookingModel.findOne.mockReturnValueOnce(null).mockReturnValueOnce({
        sort: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue(null),
        }),
      });
      const mockSave = jest.fn().mockResolvedValue(mockBooking);
      mockBookingModel.mockReturnValue({
        ...mockBooking,
        save: mockSave,
      });
      mockProviderRegistrationModel.findById.mockResolvedValue(mockProvider);

      const result = await service.create(dto, userId);

      expect(result).toBeDefined();
      expect(mockServiceModel.findById).toHaveBeenCalledWith(dto.serviceId);
      expect(mockUserModel.findById).toHaveBeenCalledWith(userId);
      expect(mockSave).toHaveBeenCalled();
    });

    it('should throw NotFoundException if service not found', async () => {
      mockServiceModel.findById.mockResolvedValue(null);

      await expect(service.create(dto, userId)).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException if user not found', async () => {
      mockServiceModel.findById.mockResolvedValue(mockService);
      mockUserModel.findById.mockResolvedValue(null);

      await expect(service.create(dto, userId)).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException for past booking date', async () => {
      // Use a date that's definitely in the past
      const pastDate = new Date('2020-01-01');
      const pastDto = { ...dto, bookingDate: pastDate.toISOString() };

      mockServiceModel.findById.mockResolvedValue(mockService);
      mockUserModel.findById.mockResolvedValue(mockUser);

      await expect(service.create(pastDto, userId)).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException if time slot already booked', async () => {
      mockServiceModel.findById.mockResolvedValue(mockService);
      mockUserModel.findById.mockResolvedValue(mockUser);
      mockBookingModel.findOne.mockResolvedValue(mockBooking);

      await expect(service.create(dto, userId)).rejects.toThrow(BadRequestException);
    });
  });

  describe('findAll', () => {
    it('should return all bookings', async () => {
      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue([mockBooking]),
      };
      mockBookingModel.find.mockReturnValue(mockQuery);

      const result = await service.findAll();

      expect(result).toEqual([mockBooking]);
      expect(mockBookingModel.find).toHaveBeenCalled();
    });
  });

  describe('findByUserId', () => {
    it('should return bookings for a user', async () => {
      const userId = '507f1f77bcf86cd799439020';
      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue([mockBooking]),
      };
      mockBookingModel.find.mockReturnValue(mockQuery);

      const result = await service.findByUserId(userId);

      expect(result).toEqual([mockBooking]);
      expect(mockBookingModel.find).toHaveBeenCalled();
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
        exec: jest.fn().mockResolvedValue([mockBooking]),
      };
      mockBookingModel.find.mockReturnValue(mockQuery);

      const result = await service.findByProviderId(providerId);

      expect(result).toEqual([mockBooking]);
      expect(mockBookingModel.find).toHaveBeenCalledWith({ providerId });
    });
  });

  describe('findByProviderUserId', () => {
    it('should return bookings for a provider by userId', async () => {
      const userId = '507f1f77bcf86cd799439020';
      mockProviderRegistrationModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockProvider),
      });
      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue([mockBooking]),
      };
      mockBookingModel.find.mockReturnValue(mockQuery);

      const result = await service.findByProviderUserId(userId);

      expect(result).toEqual([mockBooking]);
      expect(mockProviderRegistrationModel.findOne).toHaveBeenCalled();
    });

    it('should return empty array if provider not found', async () => {
      const userId = '507f1f77bcf86cd799439020';
      mockProviderRegistrationModel.findOne.mockReturnValue({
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
        exec: jest.fn().mockResolvedValue(mockBooking),
      };
      mockBookingModel.findById.mockReturnValue(mockQuery);

      const result = await service.findById(id);

      expect(result).toEqual(mockBooking);
      expect(mockBookingModel.findById).toHaveBeenCalledWith(id);
    });

    it('should throw NotFoundException if booking not found', async () => {
      const id = '507f1f77bcf86cd799439011';
      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(null),
      };
      mockBookingModel.findById.mockReturnValue(mockQuery);

      await expect(service.findById(id)).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateStatus', () => {
    const id = '507f1f77bcf86cd799439011';
    const dto = { status: BookingStatus.ACCEPTED };

    it('should update booking status successfully', async () => {
      const bookingWithSave = {
        ...mockBooking,
        status: BookingStatus.PENDING,
        customerEmail: 'customer@example.com',
        customerName: 'John Doe',
        save: jest.fn().mockResolvedValue({ ...mockBooking, status: BookingStatus.ACCEPTED }),
      };
      mockBookingModel.findById.mockResolvedValue(bookingWithSave);
      mockServiceModel.findById.mockResolvedValue(mockService);
      mockProviderRegistrationModel.findById.mockResolvedValue(mockProvider);

      const result = await service.updateStatus(id, dto);

      expect(result.status).toBe(BookingStatus.ACCEPTED);
      expect(bookingWithSave.save).toHaveBeenCalled();
    });

    it('should throw NotFoundException if booking not found', async () => {
      mockBookingModel.findById.mockResolvedValue(null);

      await expect(service.updateStatus(id, dto)).rejects.toThrow(NotFoundException);
    });

    it('should verify provider permission when providerUserId provided', async () => {
      const providerUserId = '507f1f77bcf86cd799439020';
      const savedBooking = {
        ...mockBooking,
        userId: new Types.ObjectId('507f1f77bcf86cd799439020'),
        providerId: new Types.ObjectId('507f1f77bcf86cd799439022'),
        serviceId: new Types.ObjectId(mockService._id),
        customerEmail: 'customer@example.com',
        customerName: 'John Doe',
        customerPhone: '1234567890',
        customerAddress: '123 Main St',
        bookingDate: new Date(),
        bookingTime: '10:00 AM',
        amount: 100,
        status: BookingStatus.ACCEPTED,
      };
      const bookingWithSave = {
        ...mockBooking,
        userId: new Types.ObjectId('507f1f77bcf86cd799439020'),
        providerId: new Types.ObjectId('507f1f77bcf86cd799439022'),
        serviceId: new Types.ObjectId(mockService._id),
        customerEmail: 'customer@example.com',
        customerName: 'John Doe',
        customerPhone: '1234567890',
        customerAddress: '123 Main St',
        bookingDate: new Date(),
        bookingTime: '10:00 AM',
        amount: 100,
        save: jest.fn().mockResolvedValue(savedBooking),
      };
      mockBookingModel.findById.mockResolvedValue(bookingWithSave);
      // Mock provider lookup - the _id needs to match the providerId in the booking
      // The provider._id.toString() is called on line 349, so _id must be defined
      // IMPORTANT: The provider must have _id as a Types.ObjectId, not a string
      const providerIdObj = new Types.ObjectId('507f1f77bcf86cd799439022');
      const providerWithMatchingId = {
        _id: providerIdObj, // Must be ObjectId, must match booking.providerId
        userId: new Types.ObjectId('507f1f77bcf86cd799439020'),
        businessName: 'Clean Pro',
        firstName: 'Jane',
        lastName: 'Smith',
      };
      // The findOne method in the service is awaited directly (line 341-343)
      // So we need to mock it to return a promise that resolves to the provider
      mockProviderRegistrationModel.findOne.mockResolvedValue(providerWithMatchingId);
      // Mock service lookup - it's called when serviceId is not populated
      mockServiceModel.findById.mockResolvedValue(mockService);
      // Mock provider lookup for email - needs _id as ObjectId
      mockProviderRegistrationModel.findById.mockResolvedValue(providerWithMatchingId);

      const result = await service.updateStatus(id, dto, providerUserId);

      expect(result).toBeDefined();
      expect(mockProviderRegistrationModel.findOne).toHaveBeenCalled();
    });

    it('should throw BadRequestException if provider does not own booking', async () => {
      const providerUserId = '507f1f77bcf86cd799439020';
      const bookingWithSave = {
        ...mockBooking,
        providerId: new Types.ObjectId('507f1f77bcf86cd799439999'), // Different provider
        save: jest.fn().mockResolvedValue(mockBooking),
      };
      mockBookingModel.findById.mockResolvedValue(bookingWithSave);
      mockProviderRegistrationModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue({
          ...mockProvider,
          _id: '507f1f77bcf86cd799439022',
        }),
      });

      await expect(service.updateStatus(id, dto, providerUserId)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should create payment record when status is COMPLETED and payment method is CASH', async () => {
      const completedDto = { status: BookingStatus.COMPLETED };
      const bookingWithSave = {
        ...mockBooking,
        userId: new Types.ObjectId('507f1f77bcf86cd799439020'),
        status: BookingStatus.IN_PROGRESS,
        paymentMethod: PaymentMethod.CASH,
        paymentStatus: PaymentStatus.PENDING,
        customerEmail: 'customer@example.com',
        customerName: 'John Doe',
        customerPhone: '1234567890',
        save: jest.fn().mockResolvedValue({
          ...mockBooking,
          status: BookingStatus.COMPLETED,
          paymentStatus: PaymentStatus.PAID,
        }),
      };
      mockBookingModel.findById.mockResolvedValue(bookingWithSave);
      mockPaymentService.getPaymentsByBookingId.mockResolvedValue([]);
      mockPaymentService.savePayment.mockResolvedValue({});
      mockServiceModel.findById.mockResolvedValue(mockService);
      mockProviderRegistrationModel.findById.mockResolvedValue(mockProvider);

      const result = await service.updateStatus(id, completedDto);

      expect(result.status).toBe(BookingStatus.COMPLETED);
      expect(mockPaymentService.getPaymentsByBookingId).toHaveBeenCalledWith(id);
      expect(mockPaymentService.savePayment).toHaveBeenCalled();
    });
  });

  describe('cancel', () => {
    it('should cancel a booking', async () => {
      const id = '507f1f77bcf86cd799439011';
      const bookingWithSave = {
        ...mockBooking,
        status: BookingStatus.PENDING,
        save: jest.fn().mockResolvedValue({ ...mockBooking, status: BookingStatus.CANCELLED }),
      };
      mockBookingModel.findById.mockResolvedValue(bookingWithSave);

      const result = await service.cancel(id);

      expect(result.status).toBe(BookingStatus.CANCELLED);
      expect(bookingWithSave.save).toHaveBeenCalled();
    });

    it('should throw NotFoundException if booking not found', async () => {
      const id = '507f1f77bcf86cd799439011';
      mockBookingModel.findById.mockResolvedValue(null);

      await expect(service.cancel(id)).rejects.toThrow(NotFoundException);
    });
  });

  describe('getStats', () => {
    it('should return booking statistics', async () => {
      mockBookingModel.countDocuments
        .mockResolvedValueOnce(100) // total
        .mockResolvedValueOnce(50) // completed
        .mockResolvedValueOnce(20) // pending
        .mockResolvedValueOnce(20) // inProgress
        .mockResolvedValueOnce(10); // accepted

      const result = await service.getStats();

      expect(result).toEqual({
        total: 100,
        completed: 50,
        pending: 20,
        inProgress: 20,
        accepted: 10,
      });
      expect(mockBookingModel.countDocuments).toHaveBeenCalledTimes(5);
    });
  });

  describe('checkSlotAvailability', () => {
    it('should return available: true for available slot', async () => {
      const providerId = '507f1f77bcf86cd799439022';
      const bookingDate = new Date();
      bookingDate.setDate(bookingDate.getDate() + 1);
      const bookingTime = '10:00 AM';

      mockBookingModel.findOne.mockResolvedValue(null);

      const result = await service.checkSlotAvailability(
        providerId,
        bookingDate.toISOString(),
        bookingTime,
      );

      expect(result.available).toBe(true);
      expect(mockBookingModel.findOne).toHaveBeenCalled();
    });

    it('should return available: false for past date', async () => {
      const providerId = '507f1f77bcf86cd799439022';
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 1);
      const bookingTime = '10:00 AM';

      const result = await service.checkSlotAvailability(
        providerId,
        pastDate.toISOString(),
        bookingTime,
      );

      expect(result.available).toBe(false);
      expect(result.message).toContain('past dates');
    });

    it('should return available: false if slot already booked', async () => {
      const providerId = '507f1f77bcf86cd799439022';
      const bookingDate = new Date();
      bookingDate.setDate(bookingDate.getDate() + 1);
      const bookingTime = '10:00 AM';

      mockBookingModel.findOne.mockResolvedValue(mockBooking);

      const result = await service.checkSlotAvailability(
        providerId,
        bookingDate.toISOString(),
        bookingTime,
      );

      expect(result.available).toBe(false);
      expect(result.message).toContain('already booked');
    });
  });
});


import { Test, TestingModule } from '@nestjs/testing';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';
import { PaymentService } from '../payment/payment.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingStatusDto } from './dto/update-booking-status.dto';
import { BookingStatus } from './schemas/booking.schema';
import { Types } from 'mongoose';

describe('BookingsController', () => {
  let controller: BookingsController;
  let bookingsService: BookingsService;
  let paymentService: PaymentService;

  const mockBookingsService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findByUserId: jest.fn(),
    findByProviderId: jest.fn(),
    findByProviderUserId: jest.fn(),
    findById: jest.fn(),
    updateStatus: jest.fn(),
    cancel: jest.fn(),
    getStats: jest.fn(),
    checkSlotAvailability: jest.fn(),
  };

  const mockPaymentService = {
    updatePaymentWithBooking: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BookingsController],
      providers: [
        {
          provide: BookingsService,
          useValue: mockBookingsService,
        },
        {
          provide: PaymentService,
          useValue: mockPaymentService,
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .compile();

    controller = module.get<BookingsController>(BookingsController);
    bookingsService = module.get<BookingsService>(BookingsService);
    paymentService = module.get<PaymentService>(PaymentService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a booking', async () => {
      const dto: CreateBookingDto = {
        serviceId: '507f1f77bcf86cd799439021',
        providerId: '507f1f77bcf86cd799439022',
        bookingDate: '2024-12-25',
        bookingTime: '10:00 AM',
        customerName: 'John Doe',
        customerPhone: '1234567890',
        customerEmail: 'john@example.com',
        customerAddress: '123 Main St',
        amount: 100,
      };
      const mockUser = {
        _id: '507f1f77bcf86cd799439020',
        id: '507f1f77bcf86cd799439020',
      };
      const req = { user: mockUser };
      const expectedBooking = {
        _id: '507f1f77bcf86cd799439011',
        ...dto,
        userId: mockUser._id,
      };

      mockBookingsService.create.mockResolvedValue(expectedBooking);

      const result = await controller.create(dto, req);

      expect(result).toEqual(expectedBooking);
      expect(mockBookingsService.create).toHaveBeenCalledWith(dto, mockUser._id);
    });

    it('should update payment with bookingId if paymentIntentId provided', async () => {
      const dto: CreateBookingDto = {
        serviceId: '507f1f77bcf86cd799439021',
        providerId: '507f1f77bcf86cd799439022',
        bookingDate: '2024-12-25',
        bookingTime: '10:00 AM',
        customerName: 'John Doe',
        customerPhone: '1234567890',
        customerEmail: 'john@example.com',
        customerAddress: '123 Main St',
        amount: 100,
        paymentIntentId: 'pi_test_123',
      };
      const mockUser = { _id: '507f1f77bcf86cd799439020' };
      const req = { user: mockUser };
      const expectedBooking = {
        _id: '507f1f77bcf86cd799439011',
        ...dto,
      };

      mockBookingsService.create.mockResolvedValue(expectedBooking);
      mockPaymentService.updatePaymentWithBooking.mockResolvedValue(undefined);

      await controller.create(dto, req);

      expect(mockPaymentService.updatePaymentWithBooking).toHaveBeenCalledWith(
        dto.paymentIntentId,
        expectedBooking._id.toString(),
      );
    });
  });

  describe('findAll', () => {
    it('should return all bookings for admin', async () => {
      const mockUser = {
        _id: '507f1f77bcf86cd799439020',
        role: 'admin',
      };
      const req = { user: mockUser };
      const expectedBookings = [
        {
          _id: '507f1f77bcf86cd799439011',
          bookingId: 'B001',
        },
      ];

      mockBookingsService.findAll.mockResolvedValue(expectedBookings);

      const result = await controller.findAll(req);

      expect(result).toEqual(expectedBookings);
      expect(mockBookingsService.findAll).toHaveBeenCalled();
    });

    it('should return user bookings for regular user', async () => {
      const mockUser = {
        _id: '507f1f77bcf86cd799439020',
        role: 'customer',
      };
      const req = { user: mockUser };
      const expectedBookings = [
        {
          _id: '507f1f77bcf86cd799439011',
          bookingId: 'B001',
        },
      ];

      mockBookingsService.findByUserId.mockResolvedValue(expectedBookings);

      const result = await controller.findAll(req);

      expect(result).toEqual(expectedBookings);
      expect(mockBookingsService.findByUserId).toHaveBeenCalledWith(mockUser._id);
    });
  });

  describe('getStats', () => {
    it('should return stats for admin', async () => {
      const mockUser = {
        _id: '507f1f77bcf86cd799439020',
        role: 'admin',
      };
      const req = { user: mockUser };
      const expectedStats = {
        total: 100,
        completed: 50,
        pending: 20,
      };

      mockBookingsService.getStats.mockResolvedValue(expectedStats);

      const result = await controller.getStats(req);

      expect(result).toEqual(expectedStats);
      expect(mockBookingsService.getStats).toHaveBeenCalled();
    });
  });

  describe('getMyBookings', () => {
    it('should return user bookings', async () => {
      const mockUser = {
        _id: '507f1f77bcf86cd799439020',
      };
      const req = { user: mockUser };
      const expectedBookings = [
        {
          _id: '507f1f77bcf86cd799439011',
          bookingId: 'B001',
        },
      ];

      mockBookingsService.findByUserId.mockResolvedValue(expectedBookings);

      const result = await controller.getMyBookings(req);

      expect(result).toEqual(expectedBookings);
      expect(mockBookingsService.findByUserId).toHaveBeenCalledWith(mockUser._id);
    });
  });

  describe('getMyProviderBookings', () => {
    it('should return provider bookings', async () => {
      const mockUser = {
        _id: '507f1f77bcf86cd799439020',
      };
      const req = { user: mockUser };
      const expectedBookings = [
        {
          _id: '507f1f77bcf86cd799439011',
          bookingId: 'B001',
        },
      ];

      mockBookingsService.findByProviderUserId.mockResolvedValue(expectedBookings);

      const result = await controller.getMyProviderBookings(req);

      expect(result).toEqual(expectedBookings);
      expect(mockBookingsService.findByProviderUserId).toHaveBeenCalledWith(mockUser._id);
    });
  });

  describe('getProviderBookings', () => {
    it('should return bookings for a provider', async () => {
      const providerId = '507f1f77bcf86cd799439022';
      const expectedBookings = [
        {
          _id: '507f1f77bcf86cd799439011',
          bookingId: 'B001',
        },
      ];

      mockBookingsService.findByProviderId.mockResolvedValue(expectedBookings);

      const result = await controller.getProviderBookings(providerId);

      expect(result).toEqual(expectedBookings);
      expect(mockBookingsService.findByProviderId).toHaveBeenCalledWith(providerId);
    });
  });

  describe('findOne', () => {
    it('should return a booking by id', async () => {
      const id = '507f1f77bcf86cd799439011';
      const expectedBooking = {
        _id: id,
        bookingId: 'B001',
      };

      mockBookingsService.findById.mockResolvedValue(expectedBooking);

      const result = await controller.findOne(id);

      expect(result).toEqual(expectedBooking);
      expect(mockBookingsService.findById).toHaveBeenCalledWith(id);
    });
  });

  describe('updateStatus', () => {
    it('should update booking status for provider', async () => {
      const id = '507f1f77bcf86cd799439011';
      const dto: UpdateBookingStatusDto = {
        status: BookingStatus.ACCEPTED,
      };
      const mockUser = {
        _id: '507f1f77bcf86cd799439020',
        role: 'provider',
      };
      const req = { user: mockUser };
      const expectedBooking = {
        _id: id,
        status: BookingStatus.ACCEPTED,
      };

      mockBookingsService.updateStatus.mockResolvedValue(expectedBooking);

      const result = await controller.updateStatus(id, dto, req);

      expect(result).toEqual(expectedBooking);
      expect(mockBookingsService.updateStatus).toHaveBeenCalledWith(id, dto, mockUser._id);
    });

    it('should update booking status for non-provider', async () => {
      const id = '507f1f77bcf86cd799439011';
      const dto: UpdateBookingStatusDto = {
        status: BookingStatus.ACCEPTED,
      };
      const mockUser = {
        _id: '507f1f77bcf86cd799439020',
        role: 'customer',
      };
      const req = { user: mockUser };
      const expectedBooking = {
        _id: id,
        status: BookingStatus.ACCEPTED,
      };

      mockBookingsService.updateStatus.mockResolvedValue(expectedBooking);

      const result = await controller.updateStatus(id, dto, req);

      expect(result).toEqual(expectedBooking);
      expect(mockBookingsService.updateStatus).toHaveBeenCalledWith(id, dto, undefined);
    });
  });

  describe('checkSlotAvailability', () => {
    it('should check slot availability', async () => {
      const dto = {
        providerId: '507f1f77bcf86cd799439022',
        bookingDate: '2024-12-25',
        bookingTime: '10:00 AM',
      };
      const expectedResult = {
        available: true,
      };

      mockBookingsService.checkSlotAvailability.mockResolvedValue(expectedResult);

      const result = await controller.checkSlotAvailability(dto);

      expect(result).toEqual(expectedResult);
      expect(mockBookingsService.checkSlotAvailability).toHaveBeenCalledWith(
        dto.providerId,
        dto.bookingDate,
        dto.bookingTime,
      );
    });
  });

  describe('cancel', () => {
    it('should cancel a booking', async () => {
      const id = '507f1f77bcf86cd799439011';
      const mockUser = {
        _id: '507f1f77bcf86cd799439020',
      };
      const req = { user: mockUser };
      const booking = {
        _id: id,
        userId: new Types.ObjectId(mockUser._id),
        status: BookingStatus.PENDING,
      };
      const cancelledBooking = {
        ...booking,
        status: BookingStatus.CANCELLED,
      };

      mockBookingsService.findById.mockResolvedValue(booking);
      mockBookingsService.cancel.mockResolvedValue(cancelledBooking);

      const result = await controller.cancel(id, req);

      expect(result).toEqual(cancelledBooking);
      expect(mockBookingsService.cancel).toHaveBeenCalledWith(id);
    });

    it('should throw NotFoundException if booking not found', async () => {
      const id = '507f1f77bcf86cd799439011';
      const mockUser = {
        _id: '507f1f77bcf86cd799439020',
      };
      const req = { user: mockUser };

      mockBookingsService.findById.mockResolvedValue(null);

      await expect(controller.cancel(id, req)).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if user does not own booking', async () => {
      const id = '507f1f77bcf86cd799439011';
      const mockUser = {
        _id: '507f1f77bcf86cd799439020',
      };
      const req = { user: mockUser };
      const booking = {
        _id: id,
        userId: new Types.ObjectId('507f1f77bcf86cd799439999'), // Different user
        status: BookingStatus.PENDING,
      };

      mockBookingsService.findById.mockResolvedValue(booking);

      await expect(controller.cancel(id, req)).rejects.toThrow(BadRequestException);
    });
  });
});

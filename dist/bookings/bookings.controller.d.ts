import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingStatusDto } from './dto/update-booking-status.dto';
import { CheckSlotAvailabilityDto } from './dto/check-slot-availability.dto';
import { PaymentService } from '../payment/payment.service';
export declare class BookingsController {
    private readonly bookingsService;
    private readonly paymentService;
    constructor(bookingsService: BookingsService, paymentService: PaymentService);
    create(dto: CreateBookingDto, req: any): Promise<import("./schemas/booking.schema").BookingDocument>;
    findAll(req: any): Promise<import("./schemas/booking.schema").BookingDocument[]>;
    getStats(req: any): Promise<{
        total: number;
        completed: number;
        pending: number;
        inProgress: number;
        accepted: number;
    }>;
    getMyBookings(req: any): Promise<import("./schemas/booking.schema").BookingDocument[]>;
    getMyProviderBookings(req: any): Promise<import("./schemas/booking.schema").BookingDocument[]>;
    getProviderBookings(providerId: string): Promise<import("./schemas/booking.schema").BookingDocument[]>;
    findOne(id: string): Promise<import("./schemas/booking.schema").BookingDocument>;
    updateStatus(id: string, dto: UpdateBookingStatusDto, req: any): Promise<import("./schemas/booking.schema").BookingDocument>;
    checkSlotAvailability(dto: CheckSlotAvailabilityDto): Promise<{
        available: boolean;
        message?: string;
    }>;
    cancel(id: string, req: any): Promise<import("./schemas/booking.schema").BookingDocument>;
}

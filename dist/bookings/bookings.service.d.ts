import { Model } from 'mongoose';
import { BookingDocument } from './schemas/booking.schema';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingStatusDto } from './dto/update-booking-status.dto';
import { Service } from '../services/schemas/service.schema';
import { User } from '../user/schemas/user.schema';
import { ProviderRegistration } from '../provider-registration/schemas/provider-registration.schema';
import { PaymentService } from '../payment/payment.service';
import { EmailService } from '../email/email.service';
export declare class BookingsService {
    private bookingModel;
    private serviceModel;
    private userModel;
    private providerRegistrationModel;
    private paymentService;
    private emailService;
    constructor(bookingModel: Model<BookingDocument>, serviceModel: Model<Service>, userModel: Model<User>, providerRegistrationModel: Model<ProviderRegistration>, paymentService: PaymentService, emailService: EmailService);
    create(dto: CreateBookingDto, userId: string): Promise<BookingDocument>;
    findAll(): Promise<BookingDocument[]>;
    findByUserId(userId: string): Promise<BookingDocument[]>;
    findByProviderId(providerId: string): Promise<BookingDocument[]>;
    findByProviderUserId(userId: string): Promise<BookingDocument[]>;
    findById(id: string): Promise<BookingDocument>;
    updateStatus(id: string, dto: UpdateBookingStatusDto, providerUserId?: string): Promise<BookingDocument>;
    cancel(id: string): Promise<BookingDocument>;
    getStats(): Promise<{
        total: number;
        completed: number;
        pending: number;
        inProgress: number;
        accepted: number;
    }>;
    checkSlotAvailability(providerId: string, bookingDate: string, bookingTime: string): Promise<{
        available: boolean;
        message?: string;
    }>;
    private parseTimeString;
    private generateBookingId;
}

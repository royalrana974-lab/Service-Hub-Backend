import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Booking,
  BookingDocument,
  BookingStatus,
  PaymentStatus,
  PaymentMethod,
} from './schemas/booking.schema';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingStatusDto } from './dto/update-booking-status.dto';
import { Service } from '../services/schemas/service.schema';
import { User } from '../user/schemas/user.schema';
import { ProviderRegistration } from '../provider-registration/schemas/provider-registration.schema';
import { PaymentService } from '../payment/payment.service';
import {
  PaymentStatus as PaymentStatusEnum,
  PaymentMethod as PaymentMethodEnum,
} from '../payment/schemas/payment.schema';
import { EmailService } from '../email/email.service';

@Injectable()
export class BookingsService {
  constructor(
    @InjectModel(Booking.name) private bookingModel: Model<BookingDocument>,
    @InjectModel(Service.name) private serviceModel: Model<Service>,
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(ProviderRegistration.name)
    private providerRegistrationModel: Model<ProviderRegistration>,
    @Inject(forwardRef(() => PaymentService)) private paymentService: PaymentService,
    private emailService: EmailService,
  ) {}

  async create(dto: CreateBookingDto, userId: string): Promise<BookingDocument> {
    // Validate service exists
    const service = await this.serviceModel.findById(dto.serviceId);
    if (!service) {
      throw new NotFoundException('Service not found');
    }

    // Validate user exists
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Validate booking date is not in the past
    const bookingDate = new Date(dto.bookingDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    bookingDate.setHours(0, 0, 0, 0);

    if (bookingDate < today) {
      throw new BadRequestException(
        'Cannot book services for past dates. Please select today or a future date.',
      );
    }

    // If booking is for today, validate time is not in the past
    const now = new Date();
    if (bookingDate.getTime() === today.getTime()) {
      const bookingTime = this.parseTimeString(dto.bookingTime);
      const currentTime = now.getHours() * 60 + now.getMinutes();

      if (bookingTime <= currentTime) {
        throw new BadRequestException(
          'Cannot book services for past time slots. Please select a future time.',
        );
      }
    }

    // Prevent double booking for the same provider, date, and time if not completed/cancelled
    const existingBooking = await this.bookingModel.findOne({
      providerId: dto.providerId,
      bookingDate: new Date(dto.bookingDate),
      bookingTime: dto.bookingTime,
      status: { $nin: [BookingStatus.CANCELLED, BookingStatus.COMPLETED] },
    });
    if (existingBooking) {
      throw new BadRequestException(
        'This time slot is already booked with this provider. Please choose another time or wait until the existing job is completed.',
      );
    }

    // Generate booking ID (B001, B002, etc.)
    const bookingId = await this.generateBookingId();

    // Determine payment status and method
    const paymentMethod = dto.paymentIntentId ? PaymentMethod.STRIPE : PaymentMethod.CASH;
    const paymentStatus = dto.paymentIntentId ? PaymentStatus.PAID : PaymentStatus.PENDING;

    // Create booking
    const booking = new this.bookingModel({
      ...dto,
      userId,
      bookingId,
      status: BookingStatus.PENDING,
      paymentMethod,
      paymentStatus,
      paymentIntentId: dto.paymentIntentId || undefined,
    });

    const savedBooking = await booking.save();

    // Send booking confirmation email with complete details
    try {
      const bookingDateFormatted = new Date(dto.bookingDate).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });

      // Get provider name
      let providerName = 'Service Provider';
      try {
        const provider = await this.providerRegistrationModel.findById(dto.providerId);
        if (provider) {
          providerName =
            provider.businessName ||
            `${provider.firstName} ${provider.lastName}`.trim() ||
            'Service Provider';
        }
      } catch (err) {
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
      console.log(
        `[EMAIL] ✅ Booking confirmation email sent successfully to ${dto.customerEmail}`,
      );
    } catch (error) {
      console.error(
        `[EMAIL] ❌ Failed to send booking confirmation email to ${dto.customerEmail}:`,
        error,
      );
      console.error(`[EMAIL] Error details:`, error instanceof Error ? error.message : error);
    }

    return savedBooking;
  }

  async findAll(): Promise<BookingDocument[]> {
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
    } catch (error) {
      console.error('Error in findAll:', error);
      throw error;
    }
  }

  async findByUserId(userId: string): Promise<BookingDocument[]> {
    try {
      // Try both ObjectId and string formats for userId
      let userIdObjectId: Types.ObjectId;
      try {
        userIdObjectId = new Types.ObjectId(userId);
      } catch (error) {
        console.error(`Invalid userId format: ${userId}`);
        return [];
      }

      // Query with both formats to handle any data inconsistencies
      // MongoDB can store userId as ObjectId or string, so we check both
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

      console.log(
        `findByUserId: Found ${bookings.length} bookings for userId ${userId} (ObjectId: ${userIdObjectId})`,
      );

      // Debug: Check if there are any bookings at all
      if (bookings.length === 0) {
        const totalBookings = await this.bookingModel.countDocuments({});
        console.log(`Total bookings in database: ${totalBookings}`);
        if (totalBookings > 0) {
          const sampleBooking = await this.bookingModel.findOne({}).lean();
          if (sampleBooking) {
            const sampleUserId =
              sampleBooking.userId instanceof Types.ObjectId
                ? sampleBooking.userId.toString()
                : String(sampleBooking.userId);
            console.log(
              `Sample booking userId: ${sampleUserId}, requested userId: ${userId}, match: ${sampleUserId === userId}`,
            );
          }
        }
      }

      return bookings;
    } catch (error) {
      console.error('Error in findByUserId:', error);
      throw error;
    }
  }

  async findByProviderId(providerId: string): Promise<BookingDocument[]> {
    return this.bookingModel
      .find({ providerId })
      .populate('userId', 'firstName lastName email')
      .populate('serviceId', 'name')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findByProviderUserId(userId: string): Promise<BookingDocument[]> {
    try {
      // First, find the provider registration by userId
      console.log('Finding provider registration for userId:', userId);
      const provider = await this.providerRegistrationModel
        .findOne({ userId: new Types.ObjectId(userId) })
        .exec();

      if (!provider) {
        console.log('Provider registration not found for userId:', userId);
        // Return empty array instead of throwing error - provider might not have registration yet
        return [];
      }

      const providerObjectId =
        provider._id instanceof Types.ObjectId
          ? provider._id
          : new Types.ObjectId(String(provider._id));

      // Find bookings by providerId
      let bookings = await this.bookingModel
        .find({ providerId: providerObjectId })
        .populate({ path: 'userId', select: 'firstName lastName email' })
        .populate({ path: 'serviceId', select: 'name', model: 'Service' })
        .sort({ createdAt: -1 })
        .exec();

      console.log('Query used providerId:', providerObjectId.toString());
      console.log('Found bookings count:', bookings.length);

      // Debug: Check if there are any bookings with this providerId
      if (bookings.length === 0) {
        const allBookings = await this.bookingModel.find({}).limit(10).exec();
        console.log('Total bookings in DB:', allBookings.length);
        console.log('Searching for providerId:', providerObjectId.toString());
        console.log(
          'Sample providerIds from bookings:',
          allBookings.map((b) => ({
            bookingId: b.bookingId,
            providerId: b.providerId?.toString(),
            providerIdType: b.providerId?.constructor?.name,
            matches: b.providerId?.toString() === providerObjectId.toString(),
          })),
        );

        // Try a direct query with string comparison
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
    } catch (error) {
      console.error('Error in findByProviderUserId:', error);
      throw error;
    }
  }

  async findById(id: string): Promise<BookingDocument> {
    const booking = await this.bookingModel
      .findById(id)
      .populate('userId', 'firstName lastName email')
      .populate('serviceId', 'name')
      .populate('providerId', 'businessName')
      .exec();

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    return booking;
  }

  async updateStatus(
    id: string,
    dto: UpdateBookingStatusDto,
    providerUserId?: string,
  ): Promise<BookingDocument> {
    try {
      const booking = await this.bookingModel.findById(id);
      if (!booking) {
        throw new NotFoundException(`Booking with ID ${id} not found`);
      }

      // If providerUserId is provided, verify that the booking belongs to this provider
      if (providerUserId) {
        const provider = await this.providerRegistrationModel.findOne({
          userId: new Types.ObjectId(providerUserId),
        });

        if (!provider) {
          throw new BadRequestException('Provider registration not found');
        }

        const providerId = provider._id.toString();
        const bookingProviderId =
          booking.providerId instanceof Types.ObjectId
            ? booking.providerId.toString()
            : String(booking.providerId);

        if (providerId !== bookingProviderId) {
          throw new BadRequestException('You do not have permission to update this booking');
        }
      }

      console.log(`Updating booking ${id} status from ${booking.status} to ${dto.status}`);

      const previousStatus = booking.status;
      booking.status = dto.status;
      const updatedBooking = await booking.save();

      // Send email notification for ALL status updates (including ACCEPTED, IN_PROGRESS, COMPLETED, CANCELLED)
      if (dto.status !== BookingStatus.PENDING && booking.customerEmail) {
        console.log(
          `[EMAIL] Attempting to send status update email for booking ${id}, status: ${dto.status}, email: ${booking.customerEmail}`,
        );
        try {
          // Get service name
          let serviceName = 'Service';
          if (
            booking.serviceId &&
            typeof booking.serviceId === 'object' &&
            'name' in booking.serviceId
          ) {
            serviceName = (booking.serviceId as any).name;
          } else {
            const service = await this.serviceModel.findById(booking.serviceId);
            if (service) {
              serviceName = service.name;
            }
          }
          console.log(`[EMAIL] Service name: ${serviceName}`);

          // Get provider name
          let providerName = 'Service Provider';
          try {
            let providerIdToQuery: Types.ObjectId;
            if (booking.providerId instanceof Types.ObjectId) {
              providerIdToQuery = booking.providerId;
            } else {
              providerIdToQuery = new Types.ObjectId(String(booking.providerId));
            }

            const provider = await this.providerRegistrationModel.findById(providerIdToQuery);
            if (provider) {
              providerName =
                provider.businessName ||
                `${provider.firstName || ''} ${provider.lastName || ''}`.trim() ||
                'Service Provider';
            }
            console.log(`[EMAIL] Provider name: ${providerName}`);
          } catch (providerErr) {
            console.error(`[EMAIL] Error fetching provider:`, providerErr);
          }

          // Format booking date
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

          // Send email with complete booking details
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
          console.log(
            `[EMAIL] ✅ Booking status update email sent successfully to ${booking.customerEmail} for status: ${dto.status}`,
          );
        } catch (error) {
          console.error(
            `[EMAIL] ❌ Failed to send booking status update email to ${booking.customerEmail}:`,
            error,
          );
          console.error(`[EMAIL] Error details:`, error instanceof Error ? error.message : error);
          console.error(
            `[EMAIL] Error stack:`,
            error instanceof Error ? error.stack : 'No stack trace',
          );
          // Don't throw error - status is still updated
        }
      } else {
        console.log(
          `[EMAIL] Skipping email - Status: ${dto.status}, Email: ${booking.customerEmail}`,
        );
      }

      // If booking is marked as COMPLETED and payment method is CASH, create payment record
      if (dto.status === BookingStatus.COMPLETED && booking.paymentMethod === PaymentMethod.CASH) {
        try {
          // Check if payment record already exists for this booking
          const existingPayments = await this.paymentService.getPaymentsByBookingId(id);

          if (existingPayments.length === 0) {
            // Generate a unique payment intent ID for cash payments (using booking ID)
            const cashPaymentIntentId = `cash_${booking.bookingId || id}_${Date.now()}`;

            // Create payment record for cash on delivery
            await this.paymentService.savePayment({
              paymentIntentId: cashPaymentIntentId,
              amount: booking.amount,
              currency: 'eur',
              paymentMethod: PaymentMethodEnum.CASH,
              status: PaymentStatusEnum.SUCCEEDED,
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

            // Update booking payment status to PAID
            updatedBooking.paymentStatus = PaymentStatus.PAID;
            await updatedBooking.save();

            console.log(`Payment record created for cash on delivery booking ${id}`);
          } else {
            console.log(`Payment record already exists for booking ${id}`);
          }
        } catch (error) {
          console.error(`Error creating payment record for cash booking ${id}:`, error);
          // Don't fail the booking status update if payment record creation fails
        }
      }

      console.log(`Booking ${id} status updated successfully to ${updatedBooking.status}`);
      return updatedBooking;
    } catch (error) {
      console.error(`Error updating booking status for ID ${id}:`, error);
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Failed to update booking status: ${error.message}`);
    }
  }

  async cancel(id: string): Promise<BookingDocument> {
    const booking = await this.bookingModel.findById(id);
    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    booking.status = BookingStatus.CANCELLED;
    return booking.save();
  }

  async getStats() {
    const total = await this.bookingModel.countDocuments();
    const completed = await this.bookingModel.countDocuments({ status: BookingStatus.COMPLETED });
    const pending = await this.bookingModel.countDocuments({ status: BookingStatus.PENDING });
    const inProgress = await this.bookingModel.countDocuments({
      status: BookingStatus.IN_PROGRESS,
    });
    const accepted = await this.bookingModel.countDocuments({ status: BookingStatus.ACCEPTED });

    return {
      total,
      completed,
      pending,
      inProgress,
      accepted,
    };
  }

  // Check if a time slot is available for a provider
  async checkSlotAvailability(
    providerId: string,
    bookingDate: string,
    bookingTime: string,
  ): Promise<{ available: boolean; message?: string }> {
    try {
      // Validate booking date is not in the past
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

      // If booking is for today, validate time is not in the past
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

      // Check if slot is already booked
      const existingBooking = await this.bookingModel.findOne({
        providerId: new Types.ObjectId(providerId),
        bookingDate: bookingDateObj,
        bookingTime: bookingTime,
        status: { $nin: [BookingStatus.CANCELLED, BookingStatus.COMPLETED] },
      });

      if (existingBooking) {
        return {
          available: false,
          message:
            'This time slot is already booked. Please choose another time or wait until the existing job is completed.',
        };
      }

      return { available: true };
    } catch (error) {
      console.error('Error checking slot availability:', error);
      return { available: false, message: 'Error checking slot availability' };
    }
  }

  // Parse time string (e.g., "9:00 AM") to minutes since midnight
  private parseTimeString(timeString: string): number {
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
    } else if (period === 'AM' && hours === 12) {
      hours = 0;
    }

    return hours * 60 + minutes;
  }

  private async generateBookingId(): Promise<string> {
    // Get the latest booking to determine the next ID
    const latestBooking = await this.bookingModel.findOne().sort({ createdAt: -1 }).exec();

    if (!latestBooking || !latestBooking.bookingId) {
      return 'B001';
    }

    // Extract number from bookingId (e.g., "B001" -> 1)
    const match = latestBooking.bookingId.match(/B(\d+)/);
    if (!match) {
      return 'B001';
    }

    const nextNumber = parseInt(match[1], 10) + 1;
    return `B${nextNumber.toString().padStart(3, '0')}`;
  }
}

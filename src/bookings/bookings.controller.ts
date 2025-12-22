import {
  BadRequestException,
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Request,
  UseGuards,
  HttpCode,
  HttpStatus,
  NotFoundException,
} from '@nestjs/common';
import { Types } from 'mongoose';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingStatusDto } from './dto/update-booking-status.dto';
import { CheckSlotAvailabilityDto } from './dto/check-slot-availability.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PaymentService } from '../payment/payment.service';

@Controller('bookings')
export class BookingsController {
  constructor(
    private readonly bookingsService: BookingsService,
    private readonly paymentService: PaymentService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateBookingDto, @Request() req: any) {
    const user = req.user;
    if (!user || (!user._id && !user.id)) {
      throw new Error('User not authenticated');
    }
    const userId = (user._id || user.id).toString();
    const booking = await this.bookingsService.create(dto, userId);

    // If paymentIntentId is provided, update the payment record with bookingId
    if (dto.paymentIntentId) {
      try {
        await this.paymentService.updatePaymentWithBooking(
          dto.paymentIntentId,
          booking._id.toString(),
        );
      } catch (error) {
        console.error('Error updating payment record with bookingId:', error);
        // Don't fail the booking creation if payment update fails
      }
    }

    return booking;
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  async findAll(@Request() req: any) {
    try {
      // Check if user is admin
      const user = req.user;
      const isAdmin = user?.role?.toLowerCase() === 'admin';

      console.log(
        `GET /bookings - User: ${user?._id || user?.id}, Role: ${user?.role}, IsAdmin: ${isAdmin}`,
      );

      if (isAdmin) {
        // Admin can see all bookings
        const bookings = await this.bookingsService.findAll();
        console.log(`Admin request: Returning ${bookings.length} bookings`);
        return bookings;
      } else {
        // Regular users see only their bookings
        const userId = (user._id || user.id).toString();
        const bookings = await this.bookingsService.findByUserId(userId);
        console.log(`User request: Returning ${bookings.length} bookings for user ${userId}`);
        return bookings;
      }
    } catch (error) {
      console.error('Error in findAll controller:', error);
      throw error;
    }
  }

  @Get('stats')
  @UseGuards(JwtAuthGuard)
  async getStats(@Request() req: any) {
    const user = req.user;
    const isAdmin = user?.role?.toLowerCase() === 'admin';

    if (!isAdmin) {
      throw new Error('Only admins can access booking statistics');
    }

    return this.bookingsService.getStats();
  }

  @Get('my-bookings')
  @UseGuards(JwtAuthGuard)
  async getMyBookings(@Request() req: any) {
    try {
      const user = req.user;
      if (!user || (!user._id && !user.id)) {
        throw new BadRequestException('User not authenticated');
      }
      const userId = (user._id || user.id).toString();
      console.log(`GET /bookings/my-bookings - User: ${userId}`);
      const bookings = await this.bookingsService.findByUserId(userId);
      console.log(`Found ${bookings.length} bookings for user ${userId}`);
      return bookings;
    } catch (error) {
      console.error('Error in getMyBookings:', error);
      throw error;
    }
  }

  @Get('provider/my-bookings')
  @UseGuards(JwtAuthGuard)
  async getMyProviderBookings(@Request() req: any) {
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

  @Get('provider/:providerId')
  @UseGuards(JwtAuthGuard)
  async getProviderBookings(@Param('providerId') providerId: string) {
    return this.bookingsService.findByProviderId(providerId);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async findOne(@Param('id') id: string) {
    return this.bookingsService.findById(id);
  }

  @Put(':id/status')
  @UseGuards(JwtAuthGuard)
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateBookingStatusDto,
    @Request() req: any,
  ) {
    try {
      const user = req.user;
      if (!user || (!user._id && !user.id)) {
        throw new Error('User not authenticated');
      }
      const userId = (user._id || user.id).toString();
      const userRole = user.role?.toLowerCase();

      console.log(
        `Update status request for booking ${id} with status ${dto.status} from user ${userId} (role: ${userRole})`,
      );

      // For providers, pass userId to verify ownership
      const providerUserId = userRole === 'provider' ? userId : undefined;
      const booking = await this.bookingsService.updateStatus(id, dto, providerUserId);
      return booking;
    } catch (error) {
      console.error(`Error in updateStatus controller for booking ${id}:`, error);
      throw error;
    }
  }

  @Post('check-slot')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async checkSlotAvailability(@Body() dto: CheckSlotAvailabilityDto) {
    return this.bookingsService.checkSlotAvailability(
      dto.providerId,
      dto.bookingDate,
      dto.bookingTime,
    );
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async cancel(@Param('id') id: string, @Request() req: any) {
    try {
      const user = req.user;
      if (!user || (!user._id && !user.id)) {
        throw new BadRequestException('User not authenticated');
      }
      const userId = (user._id || user.id).toString();

      // Verify the booking belongs to this user
      const booking = await this.bookingsService.findById(id);
      if (!booking) {
        throw new NotFoundException('Booking not found');
      }

      const bookingUserId =
        booking.userId instanceof Types.ObjectId
          ? booking.userId.toString()
          : String(booking.userId);

      if (bookingUserId !== userId) {
        throw new BadRequestException('You do not have permission to cancel this booking');
      }

      // Cancel the booking (updates status to CANCELLED, does not delete)
      const cancelledBooking = await this.bookingsService.cancel(id);
      console.log(`Booking ${id} cancelled successfully by user ${userId}`);
      return cancelledBooking;
    } catch (error) {
      console.error(`Error cancelling booking ${id}:`, error);
      throw error;
    }
  }
}

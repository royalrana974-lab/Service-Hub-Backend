import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
  Param,
} from '@nestjs/common';
import { PaymentService } from './payment.service';
import { CreatePaymentIntentDto } from './dto/create-payment-intent.dto';
import { SavePaymentDto } from './dto/save-payment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PaymentStatus, PaymentMethod } from './schemas/payment.schema';

@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('create-intent')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async createPaymentIntent(@Body() dto: CreatePaymentIntentDto, @Request() req: any) {
    try {
      const user = req.user;
      console.log('Creating payment intent:', {
        amount: dto.amount,
        currency: dto.currency,
        userId: user?._id || user?.id,
      });

      // Build metadata for the payment intent
      const metadata: Record<string, string> = {};
      if (dto.bookingId) {
        metadata.bookingId = dto.bookingId;
      }
      if (user?._id || user?.id) {
        metadata.userId = (user._id || user.id).toString();
      }
      if (dto.customerEmail) {
        metadata.customerEmail = dto.customerEmail;
      }
      if (dto.customerName) {
        metadata.customerName = dto.customerName;
      }

      const paymentIntent = await this.paymentService.createPaymentIntent(
        dto.amount,
        dto.currency || 'eur',
        metadata,
      );

      console.log('Payment intent created:', paymentIntent.id);

      // Save payment record to database
      // Note: Save the original amount (not in cents) - cents conversion is only for Stripe API
      const userId = user?._id || user?.id;

      await this.paymentService.savePayment({
        paymentIntentId: paymentIntent.id,
        amount: dto.amount, // Save original amount, not in cents
        currency: dto.currency || 'eur',
        paymentMethod: PaymentMethod.STRIPE,
        status: PaymentStatus.PENDING,
        userId: userId ? userId.toString() : undefined,
        bookingId: dto.bookingId,
        customerEmail: dto.customerEmail,
        customerName: dto.customerName,
        metadata: metadata,
      });

      console.log('Payment record saved to database');

      return {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
      };
    } catch (error) {
      console.error('Error in createPaymentIntent controller:', error);
      throw error;
    }
  }

  @Post('verify')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async verifyPayment(@Body() body: { paymentIntentId: string }) {
    const paymentIntent = await this.paymentService.retrievePaymentIntent(body.paymentIntentId);

    // Update payment status in database based on Stripe status
    let paymentStatus: PaymentStatus = PaymentStatus.PENDING;
    if (paymentIntent.status === 'succeeded') {
      paymentStatus = PaymentStatus.SUCCEEDED;
    } else if (paymentIntent.status === 'processing') {
      paymentStatus = PaymentStatus.PROCESSING;
    } else if (paymentIntent.status === 'canceled') {
      paymentStatus = PaymentStatus.CANCELLED;
    } else if (
      paymentIntent.status === 'requires_payment_method' ||
      paymentIntent.status === 'requires_action'
    ) {
      paymentStatus = PaymentStatus.FAILED;
    }

    // Update payment record
    await this.paymentService.updatePaymentStatus(
      body.paymentIntentId,
      paymentStatus,
      paymentStatus === PaymentStatus.SUCCEEDED ? { paidAt: new Date() } : undefined,
    );

    return {
      status: paymentIntent.status,
      paymentIntentId: paymentIntent.id,
      amount: paymentIntent.amount / 100, // Convert from cents
      currency: paymentIntent.currency,
      paymentStatus,
    };
  }

  @Get('my-payments')
  @UseGuards(JwtAuthGuard)
  async getMyPayments(@Request() req: any) {
    const user = req.user;
    if (!user || (!user._id && !user.id)) {
      throw new Error('User not authenticated');
    }
    const userId = (user._id || user.id).toString();
    return this.paymentService.getPaymentsByUserId(userId);
  }

  @Get('booking/:bookingId')
  @UseGuards(JwtAuthGuard)
  async getPaymentsByBooking(@Param('bookingId') bookingId: string) {
    return this.paymentService.getPaymentsByBookingId(bookingId);
  }

  @Get('all')
  @UseGuards(JwtAuthGuard)
  async getAllPayments(@Request() req: any) {
    const user = req.user;
    const isAdmin = user?.role?.toLowerCase() === 'admin';
    if (!isAdmin) {
      throw new Error('Only admins can access all payments');
    }
    return this.paymentService.getAllPayments();
  }

  @Get(':paymentIntentId')
  @UseGuards(JwtAuthGuard)
  async getPayment(@Param('paymentIntentId') paymentIntentId: string) {
    const payment = await this.paymentService.getPaymentByIntentId(paymentIntentId);
    if (!payment) {
      throw new Error('Payment not found');
    }
    return payment;
  }
}

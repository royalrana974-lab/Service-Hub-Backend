import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { Payment, PaymentDocument, PaymentStatus, PaymentMethod } from './schemas/payment.schema';
import { SavePaymentDto } from './dto/save-payment.dto';

@Injectable()
export class PaymentService {
  private stripe: Stripe;

  constructor(
    private configService: ConfigService,
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
  ) {
    const stripeSecretKey = this.configService.get<string>('STRIPE_SECRET_KEY');
    if (stripeSecretKey) {
      this.stripe = new Stripe(stripeSecretKey, {
        apiVersion: '2025-11-17.clover',
      });
    }
  }

  private ensureStripeInitialized(): void {
    if (!this.stripe) {
      throw new BadRequestException(
        'STRIPE_SECRET_KEY is not configured. Please add it to your .env file.',
      );
    }
  }

  async createPaymentIntent(
    amount: number,
    currency: string = 'eur',
    metadata?: Record<string, string>,
  ): Promise<Stripe.PaymentIntent> {
    this.ensureStripeInitialized();
    try {
      // Validate amount
      if (!amount || amount <= 0) {
        throw new BadRequestException('Amount must be greater than 0');
      }

      // Convert amount to cents (Stripe uses smallest currency unit)
      const amountInCents = Math.round(amount * 100);
      console.log(`Creating payment intent: ${amount} ${currency} = ${amountInCents} cents`);

      const paymentIntent = await this.stripe.paymentIntents.create({
        amount: amountInCents,
        currency: currency.toLowerCase(),
        metadata: metadata || {},
        automatic_payment_methods: {
          enabled: true,
        },
      });

      console.log('Stripe payment intent created successfully:', paymentIntent.id);
      return paymentIntent;
    } catch (error) {
      console.error('Error creating payment intent:', error);
      if (error instanceof BadRequestException) {
        throw error;
      }
      const errorMessage = error?.message || 'Unknown error';
      throw new BadRequestException(`Failed to create payment intent: ${errorMessage}`);
    }
  }

  async retrievePaymentIntent(paymentIntentId: string): Promise<Stripe.PaymentIntent> {
    this.ensureStripeInitialized();
    try {
      return await this.stripe.paymentIntents.retrieve(paymentIntentId);
    } catch (error) {
      console.error('Error retrieving payment intent:', error);
      throw new BadRequestException(`Failed to retrieve payment intent: ${error.message}`);
    }
  }

  async confirmPaymentIntent(paymentIntentId: string): Promise<Stripe.PaymentIntent> {
    this.ensureStripeInitialized();
    try {
      return await this.stripe.paymentIntents.confirm(paymentIntentId);
    } catch (error) {
      console.error('Error confirming payment intent:', error);
      throw new BadRequestException(`Failed to confirm payment intent: ${error.message}`);
    }
  }

  async createCustomer(
    email: string,
    name?: string,
    metadata?: Record<string, string>,
  ): Promise<Stripe.Customer> {
    this.ensureStripeInitialized();
    try {
      return await this.stripe.customers.create({
        email,
        name,
        metadata: metadata || {},
      });
    } catch (error) {
      console.error('Error creating customer:', error);
      throw new BadRequestException(`Failed to create customer: ${error.message}`);
    }
  }

  async handleWebhook(payload: string, signature: string): Promise<Stripe.Event> {
    this.ensureStripeInitialized();
    const webhookSecret = this.configService.get<string>('STRIPE_WEBHOOK_SECRET');
    if (!webhookSecret) {
      throw new BadRequestException('STRIPE_WEBHOOK_SECRET is not configured');
    }

    try {
      const event = this.stripe.webhooks.constructEvent(payload, signature, webhookSecret);
      return event;
    } catch (error) {
      console.error('Webhook signature verification failed:', error);
      throw new BadRequestException(`Webhook signature verification failed: ${error.message}`);
    }
  }

  // Save payment record to database
  async savePayment(dto: SavePaymentDto): Promise<PaymentDocument> {
    try {
      const paymentData: any = {
        paymentIntentId: dto.paymentIntentId,
        amount: dto.amount,
        currency: dto.currency,
        paymentMethod: dto.paymentMethod,
        status: dto.status || PaymentStatus.PENDING,
      };

      if (dto.userId) {
        paymentData.userId = new Types.ObjectId(dto.userId);
      }

      if (dto.bookingId) {
        paymentData.bookingId = new Types.ObjectId(dto.bookingId);
      }

      if (dto.customerEmail) {
        paymentData.customerEmail = dto.customerEmail;
      }

      if (dto.customerName) {
        paymentData.customerName = dto.customerName;
      }

      if (dto.customerPhone) {
        paymentData.customerPhone = dto.customerPhone;
      }

      if (dto.stripeCustomerId) {
        paymentData.stripeCustomerId = dto.stripeCustomerId;
      }

      if (dto.metadata) {
        paymentData.metadata = dto.metadata;
      }

      const payment = new this.paymentModel(paymentData);
      return payment.save();
    } catch (error) {
      console.error('Error saving payment:', error);
      throw new BadRequestException(`Failed to save payment: ${error.message}`);
    }
  }

  // Update payment status
  async updatePaymentStatus(
    paymentIntentId: string,
    status: PaymentStatus,
    additionalData?: {
      paidAt?: Date;
      refundedAt?: Date;
      refundId?: string;
      failureReason?: string;
    },
  ): Promise<PaymentDocument> {
    const payment = await this.paymentModel.findOne({ paymentIntentId });
    if (!payment) {
      throw new NotFoundException(`Payment with paymentIntentId ${paymentIntentId} not found`);
    }

    payment.status = status;

    if (additionalData?.paidAt) {
      payment.paidAt = additionalData.paidAt;
    }

    if (additionalData?.refundedAt) {
      payment.refundedAt = additionalData.refundedAt;
    }

    if (additionalData?.refundId) {
      payment.refundId = additionalData.refundId;
    }

    if (additionalData?.failureReason) {
      payment.failureReason = additionalData.failureReason;
    }

    return payment.save();
  }

  // Get payment by paymentIntentId
  async getPaymentByIntentId(paymentIntentId: string): Promise<PaymentDocument | null> {
    return this.paymentModel.findOne({ paymentIntentId }).exec();
  }

  // Get payments by userId
  async getPaymentsByUserId(userId: string): Promise<PaymentDocument[]> {
    return this.paymentModel
      .find({ userId: new Types.ObjectId(userId) })
      .populate('bookingId')
      .sort({ createdAt: -1 })
      .exec();
  }

  // Get payments by bookingId
  async getPaymentsByBookingId(bookingId: string): Promise<PaymentDocument[]> {
    return this.paymentModel
      .find({ bookingId: new Types.ObjectId(bookingId) })
      .sort({ createdAt: -1 })
      .exec();
  }

  // Update payment with bookingId
  async updatePaymentWithBooking(
    paymentIntentId: string,
    bookingId: string,
  ): Promise<PaymentDocument> {
    const payment = await this.paymentModel.findOne({ paymentIntentId });
    if (!payment) {
      throw new NotFoundException(`Payment with paymentIntentId ${paymentIntentId} not found`);
    }

    payment.bookingId = new Types.ObjectId(bookingId);
    return payment.save();
  }

  // Get all payments (for admin)
  async getAllPayments(): Promise<PaymentDocument[]> {
    return this.paymentModel
      .find()
      .populate('userId', 'firstName lastName email')
      .populate('bookingId', 'bookingId bookingDate bookingTime')
      .sort({ createdAt: -1 })
      .exec();
  }
}

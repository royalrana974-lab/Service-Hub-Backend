import { Model } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { PaymentDocument, PaymentStatus } from './schemas/payment.schema';
import { SavePaymentDto } from './dto/save-payment.dto';
export declare class PaymentService {
    private configService;
    private paymentModel;
    private stripe;
    constructor(configService: ConfigService, paymentModel: Model<PaymentDocument>);
    private ensureStripeInitialized;
    createPaymentIntent(amount: number, currency?: string, metadata?: Record<string, string>): Promise<Stripe.PaymentIntent>;
    retrievePaymentIntent(paymentIntentId: string): Promise<Stripe.PaymentIntent>;
    confirmPaymentIntent(paymentIntentId: string): Promise<Stripe.PaymentIntent>;
    createCustomer(email: string, name?: string, metadata?: Record<string, string>): Promise<Stripe.Customer>;
    handleWebhook(payload: string, signature: string): Promise<Stripe.Event>;
    savePayment(dto: SavePaymentDto): Promise<PaymentDocument>;
    updatePaymentStatus(paymentIntentId: string, status: PaymentStatus, additionalData?: {
        paidAt?: Date;
        refundedAt?: Date;
        refundId?: string;
        failureReason?: string;
    }): Promise<PaymentDocument>;
    getPaymentByIntentId(paymentIntentId: string): Promise<PaymentDocument | null>;
    getPaymentsByUserId(userId: string): Promise<PaymentDocument[]>;
    getPaymentsByBookingId(bookingId: string): Promise<PaymentDocument[]>;
    updatePaymentWithBooking(paymentIntentId: string, bookingId: string): Promise<PaymentDocument>;
    getAllPayments(): Promise<PaymentDocument[]>;
}

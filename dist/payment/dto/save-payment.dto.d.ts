import { PaymentStatus, PaymentMethod } from '../schemas/payment.schema';
export declare class SavePaymentDto {
    paymentIntentId: string;
    amount: number;
    currency: string;
    paymentMethod: PaymentMethod;
    status?: PaymentStatus;
    userId?: string;
    bookingId?: string;
    customerEmail?: string;
    customerName?: string;
    customerPhone?: string;
    stripeCustomerId?: string;
    metadata?: Record<string, any>;
}

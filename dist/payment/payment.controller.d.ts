import { PaymentService } from './payment.service';
import { CreatePaymentIntentDto } from './dto/create-payment-intent.dto';
import { PaymentStatus } from './schemas/payment.schema';
export declare class PaymentController {
    private readonly paymentService;
    constructor(paymentService: PaymentService);
    createPaymentIntent(dto: CreatePaymentIntentDto, req: any): Promise<{
        clientSecret: string;
        paymentIntentId: string;
    }>;
    verifyPayment(body: {
        paymentIntentId: string;
    }): Promise<{
        status: import("stripe").Stripe.PaymentIntent.Status;
        paymentIntentId: string;
        amount: number;
        currency: string;
        paymentStatus: PaymentStatus.PENDING | PaymentStatus.PROCESSING | PaymentStatus.SUCCEEDED | PaymentStatus.FAILED | PaymentStatus.CANCELLED;
    }>;
    getMyPayments(req: any): Promise<import("./schemas/payment.schema").PaymentDocument[]>;
    getPaymentsByBooking(bookingId: string): Promise<import("./schemas/payment.schema").PaymentDocument[]>;
    getAllPayments(req: any): Promise<import("./schemas/payment.schema").PaymentDocument[]>;
    getPayment(paymentIntentId: string): Promise<import("./schemas/payment.schema").PaymentDocument>;
}

import { Document, Types } from 'mongoose';
export type PaymentDocument = Payment & Document;
export declare enum PaymentStatus {
    PENDING = "PENDING",
    PROCESSING = "PROCESSING",
    SUCCEEDED = "SUCCEEDED",
    FAILED = "FAILED",
    CANCELLED = "CANCELLED",
    REFUNDED = "REFUNDED"
}
export declare enum PaymentMethod {
    CASH = "CASH",
    STRIPE = "STRIPE",
    CARD = "CARD"
}
export declare class Payment {
    userId?: Types.ObjectId;
    bookingId?: Types.ObjectId;
    paymentIntentId: string;
    stripeCustomerId?: string;
    amount: number;
    currency: string;
    status: PaymentStatus;
    paymentMethod: PaymentMethod;
    customerEmail?: string;
    customerName?: string;
    customerPhone?: string;
    metadata?: Record<string, any>;
    failureReason?: string;
    paidAt?: Date;
    refundedAt?: Date;
    refundId?: string;
}
export declare const PaymentSchema: import("mongoose").Schema<Payment, import("mongoose").Model<Payment, any, any, any, Document<unknown, any, Payment, any, {}> & Payment & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Payment, Document<unknown, {}, import("mongoose").FlatRecord<Payment>, {}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & import("mongoose").FlatRecord<Payment> & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>;

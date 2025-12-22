import { Document, Types } from 'mongoose';
export type BookingDocument = Booking & Document;
export declare enum BookingStatus {
    PENDING = "PENDING",
    ACCEPTED = "ACCEPTED",
    IN_PROGRESS = "IN_PROGRESS",
    COMPLETED = "COMPLETED",
    CANCELLED = "CANCELLED"
}
export declare enum PaymentStatus {
    PENDING = "PENDING",
    PAID = "PAID",
    FAILED = "FAILED",
    REFUNDED = "REFUNDED"
}
export declare enum PaymentMethod {
    CASH = "CASH",
    STRIPE = "STRIPE"
}
export declare class Booking {
    userId: Types.ObjectId;
    serviceId: Types.ObjectId;
    providerId: Types.ObjectId;
    bookingDate: Date;
    bookingTime: string;
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    customerAddress: string;
    status: BookingStatus;
    amount: number;
    bookingId?: string;
    paymentStatus?: PaymentStatus;
    paymentMethod?: PaymentMethod;
    paymentIntentId?: string;
    stripeCustomerId?: string;
}
export declare const BookingSchema: import("mongoose").Schema<Booking, import("mongoose").Model<Booking, any, any, any, Document<unknown, any, Booking, any, {}> & Booking & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Booking, Document<unknown, {}, import("mongoose").FlatRecord<Booking>, {}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & import("mongoose").FlatRecord<Booking> & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>;

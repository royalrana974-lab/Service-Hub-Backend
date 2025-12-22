export declare class CreateBookingDto {
    serviceId: string;
    providerId: string;
    bookingDate: string;
    bookingTime: string;
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    customerAddress: string;
    amount: number;
    paymentIntentId?: string;
    paymentMethod?: string;
}

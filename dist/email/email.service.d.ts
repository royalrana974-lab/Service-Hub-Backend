import { ConfigService } from '@nestjs/config';
export declare class EmailService {
    private configService;
    private transporter;
    constructor(configService: ConfigService);
    sendRegistrationSuccessEmail(email: string, firstName?: string): Promise<void>;
    sendVerificationEmail(email: string, otp: string, firstName?: string): Promise<void>;
    sendPasswordResetEmail(email: string, resetToken: string, firstName?: string): Promise<void>;
    sendBookingConfirmationEmail(email: string, bookingDetails: {
        bookingId: string;
        serviceName: string;
        bookingDate: string;
        bookingTime: string;
        customerName: string;
        amount: number;
        address: string;
        providerName?: string;
    }): Promise<void>;
    sendBookingStatusUpdateEmail(email: string, bookingDetails: {
        bookingId: string;
        serviceName: string;
        status: string;
        customerName: string;
        bookingDate?: string;
        bookingTime?: string;
        address?: string;
        amount?: number;
        providerName?: string;
    }): Promise<void>;
    sendProviderRegistrationEmail(email: string, firstName?: string): Promise<void>;
    sendProviderBusinessDetailsEmail(email: string, firstName?: string, businessName?: string): Promise<void>;
    sendProviderRegistrationCompleteEmail(email: string, firstName?: string, businessName?: string): Promise<void>;
    sendProviderApprovalEmail(email: string, firstName?: string, businessName?: string): Promise<void>;
    sendProviderRejectionEmail(email: string, firstName?: string, businessName?: string, rejectionReason?: string): Promise<void>;
    private sendEmail;
    private htmlToText;
}

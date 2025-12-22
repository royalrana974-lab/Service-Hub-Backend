/**
 * Unit tests for Email Service
 */
import { EmailService } from './email.service';
import {
  createEmailTestModule,
  mockTransporter,
  mockConfigService,
  resetEmailMocks,
} from './email.service.test-setup';
import * as nodemailer from 'nodemailer';

// Ensure nodemailer is mocked
jest.mock('nodemailer', () => ({
  createTransport: jest.fn(),
}));

describe('EmailService', () => {
  let service: EmailService;

  beforeEach(async () => {
    resetEmailMocks();
    const module = await createEmailTestModule();
    service = module.get<EmailService>(EmailService);
    // Wait a bit for transporter.verify to complete
    await new Promise((resolve) => setTimeout(resolve, 100));
  });

  afterEach(() => {
    resetEmailMocks();
  });

  describe('sendRegistrationSuccessEmail', () => {
    it('should send registration success email', async () => {
      const email = 'test@example.com';
      const firstName = 'John';

      await service.sendRegistrationSuccessEmail(email, firstName);

      expect(mockTransporter.sendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          to: email,
          subject: 'Welcome to SERVICEHUB - Registration Successful!',
        }),
      );
    });

    it('should use default name when firstName not provided', async () => {
      const email = 'test@example.com';

      await service.sendRegistrationSuccessEmail(email);

      expect(mockTransporter.sendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          to: email,
        }),
      );
    });
  });

  describe('sendVerificationEmail', () => {
    it('should send verification email with OTP', async () => {
      const email = 'test@example.com';
      const otp = '123456';
      const firstName = 'John';

      await service.sendVerificationEmail(email, otp, firstName);

      expect(mockTransporter.sendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          to: email,
          subject: 'Verify Your Email - SERVICEHUB',
        }),
      );
    });
  });

  describe('sendPasswordResetEmail', () => {
    it('should send password reset email with link', async () => {
      const email = 'test@example.com';
      const resetToken = 'reset-token-123';
      const firstName = 'John';

      await service.sendPasswordResetEmail(email, resetToken, firstName);

      expect(mockTransporter.sendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          to: email,
          subject: 'Reset Your Password - SERVICEHUB',
        }),
      );
    });
  });

  describe('sendBookingConfirmationEmail', () => {
    it('should send booking confirmation email', async () => {
      const email = 'test@example.com';
      const bookingDetails = {
        bookingId: 'B001',
        serviceName: 'House Cleaning',
        bookingDate: '2024-01-15',
        bookingTime: '10:00 AM',
        customerName: 'John Doe',
        amount: 50,
        address: '123 Main St',
      };

      await service.sendBookingConfirmationEmail(email, bookingDetails);

      expect(mockTransporter.sendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          to: email,
          subject: 'Booking Confirmed - B001',
        }),
      );
    });
  });

  describe('sendBookingStatusUpdateEmail', () => {
    it('should send booking status update email for ACCEPTED', async () => {
      const email = 'test@example.com';
      const bookingDetails = {
        bookingId: 'B001',
        serviceName: 'House Cleaning',
        status: 'ACCEPTED',
        customerName: 'John Doe',
      };

      await service.sendBookingStatusUpdateEmail(email, bookingDetails);

      expect(mockTransporter.sendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          to: email,
          subject: expect.stringContaining('Booking Accepted'),
        }),
      );
    });

    it('should send booking status update email for COMPLETED', async () => {
      const email = 'test@example.com';
      const bookingDetails = {
        bookingId: 'B001',
        serviceName: 'House Cleaning',
        status: 'COMPLETED',
        customerName: 'John Doe',
      };

      await service.sendBookingStatusUpdateEmail(email, bookingDetails);

      expect(mockTransporter.sendMail).toHaveBeenCalled();
    });
  });

  describe('sendProviderRegistrationEmail', () => {
    it('should send provider registration email', async () => {
      const email = 'provider@example.com';
      const firstName = 'Jane';

      await service.sendProviderRegistrationEmail(email, firstName);

      expect(mockTransporter.sendMail).toHaveBeenCalled();
      const sendMailCall = mockTransporter.sendMail.mock.calls[0][0];
      expect(sendMailCall.to).toBe(email);
      expect(sendMailCall.subject).toContain('Provider Registration');
    });
  });

  describe('sendProviderRegistrationCompleteEmail', () => {
    it('should send provider registration complete email', async () => {
      const email = 'provider@example.com';
      const firstName = 'Jane';
      const businessName = 'Clean Pro';

      await service.sendProviderRegistrationCompleteEmail(email, firstName, businessName);

      expect(mockTransporter.sendMail).toHaveBeenCalled();
      const sendMailCall = mockTransporter.sendMail.mock.calls[0][0];
      expect(sendMailCall.to).toBe(email);
      expect(sendMailCall.subject).toContain('Registration Complete');
    });
  });

  describe('sendProviderApprovalEmail', () => {
    it('should send provider approval email', async () => {
      const email = 'provider@example.com';
      const firstName = 'Jane';
      const businessName = 'Clean Pro';

      await service.sendProviderApprovalEmail(email, firstName, businessName);

      expect(mockTransporter.sendMail).toHaveBeenCalled();
      const sendMailCall = mockTransporter.sendMail.mock.calls[0][0];
      expect(sendMailCall.to).toBe(email);
      expect(sendMailCall.subject).toContain('Approved');
    });
  });

  describe('sendProviderRejectionEmail', () => {
    it('should send provider rejection email', async () => {
      const email = 'provider@example.com';
      const firstName = 'Jane';
      const businessName = 'Clean Pro';
      const rejectionReason = 'Incomplete documentation';

      await service.sendProviderRejectionEmail(email, firstName, businessName, rejectionReason);

      expect(mockTransporter.sendMail).toHaveBeenCalled();
      const sendMailCall = mockTransporter.sendMail.mock.calls[0][0];
      expect(sendMailCall.to).toBe(email);
      expect(sendMailCall.subject).toContain('Provider Application Update');
    });
  });
});


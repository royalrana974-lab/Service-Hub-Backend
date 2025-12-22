"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const nodemailer = __importStar(require("nodemailer"));
let EmailService = class EmailService {
    constructor(configService) {
        this.configService = configService;
        const smtpHost = this.configService.get('SMTP_HOST') || 'smtp.gmail.com';
        const smtpPort = parseInt(this.configService.get('SMTP_PORT') || '587');
        const smtpSecure = this.configService.get('SMTP_SECURE') === 'true';
        const smtpUser = this.configService.get('SMTP_USER');
        const smtpPass = this.configService.get('SMTP_PASS');
        console.log(`[EMAIL] Initializing email service with:`);
        console.log(`[EMAIL] Host: ${smtpHost}`);
        console.log(`[EMAIL] Port: ${smtpPort}`);
        console.log(`[EMAIL] Secure: ${smtpSecure}`);
        console.log(`[EMAIL] User: ${smtpUser ? '***configured***' : '❌ NOT CONFIGURED'}`);
        console.log(`[EMAIL] Pass: ${smtpPass ? '***configured***' : '❌ NOT CONFIGURED'}`);
        if (!smtpUser || !smtpPass) {
            console.error('[EMAIL] ❌ SMTP credentials not configured! Emails will fail to send.');
            console.error('[EMAIL] Please set SMTP_USER and SMTP_PASS in your .env file');
        }
        this.transporter = nodemailer.createTransport({
            host: smtpHost,
            port: smtpPort,
            secure: smtpSecure,
            auth: {
                user: smtpUser,
                pass: smtpPass,
            },
        });
        this.transporter.verify((error, success) => {
            if (error) {
                console.error('[EMAIL] ❌ Email service configuration error:', error);
                console.error('[EMAIL] Error details:', error.message);
                if (error.code === 'EAUTH') {
                    console.error('[EMAIL] Authentication failed. Please check SMTP_USER and SMTP_PASS.');
                }
            }
            else {
                console.log('[EMAIL] ✅ Email service is ready to send emails');
            }
        });
    }
    async sendRegistrationSuccessEmail(email, firstName) {
        const name = firstName || 'User';
        const subject = 'Welcome to SERVICEHUB - Registration Successful!';
        const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Registration Successful</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">SERVICEHUB</h1>
          </div>
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
            <h2 style="color: #333; margin-top: 0;">Hello ${name}!</h2>
            <p>Thank you for registering with SERVICEHUB. Your account has been successfully created!</p>
            <div style="background: white; border-left: 4px solid #667eea; padding: 20px; margin: 20px 0; border-radius: 4px;">
              <p style="margin: 0; color: #333; font-size: 16px;"><strong>What's next?</strong></p>
              <ul style="margin: 15px 0; padding-left: 20px; color: #666;">
                <li>Verify your email address to unlock all features</li>
                <li>Browse our wide range of services</li>
                <li>Book services with trusted providers</li>
                <li>Manage your bookings from your dashboard</li>
              </ul>
            </div>
            <p style="color: #666; font-size: 14px;">We've sent you a separate verification email. Please check your inbox and verify your email address to complete your registration.</p>
            <p style="margin-top: 30px; color: #666; font-size: 14px;">If you have any questions or need assistance, feel free to contact our support team.</p>
            <p style="margin-top: 30px; color: #666; font-size: 14px;">Best regards,<br><strong>The SERVICEHUB Team</strong></p>
          </div>
        </body>
      </html>
    `;
        await this.sendEmail(email, subject, html);
    }
    async sendVerificationEmail(email, otp, firstName) {
        const name = firstName || 'User';
        const subject = 'Verify Your Email - SERVICEHUB';
        const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Email Verification</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">SERVICEHUB</h1>
          </div>
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
            <h2 style="color: #333; margin-top: 0;">Hello ${name}!</h2>
            <p>Thank you for registering with SERVICEHUB. Please verify your email address by using the OTP code below:</p>
            <div style="background: white; border: 2px dashed #667eea; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0;">
              <p style="font-size: 32px; font-weight: bold; color: #667eea; margin: 0; letter-spacing: 5px;">${otp}</p>
            </div>
            <p style="color: #666; font-size: 14px;">This OTP will expire in 10 minutes. If you didn't request this verification, please ignore this email.</p>
            <p style="margin-top: 30px; color: #666; font-size: 14px;">Best regards,<br>The SERVICEHUB Team</p>
          </div>
        </body>
      </html>
    `;
        await this.sendEmail(email, subject, html);
    }
    async sendPasswordResetEmail(email, resetToken, firstName) {
        const name = firstName || 'User';
        const frontendUrl = this.configService.get('FRONTEND_URL') || 'http://localhost:3002';
        const resetLink = `${frontendUrl}/reset-password?token=${resetToken}`;
        const subject = 'Reset Your Password - SERVICEHUB';
        const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Password Reset</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">SERVICEHUB</h1>
          </div>
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
            <h2 style="color: #333; margin-top: 0;">Hello ${name}!</h2>
            <p>We received a request to reset your password. Click the button below to reset it:</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetLink}" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">Reset Password</a>
            </div>
            <p style="color: #666; font-size: 14px;">Or copy and paste this link into your browser:</p>
            <p style="color: #667eea; font-size: 12px; word-break: break-all;">${resetLink}</p>
            <p style="color: #666; font-size: 14px; margin-top: 30px;">This link will expire in 1 hour. If you didn't request a password reset, please ignore this email.</p>
            <p style="margin-top: 30px; color: #666; font-size: 14px;">Best regards,<br>The SERVICEHUB Team</p>
          </div>
        </body>
      </html>
    `;
        await this.sendEmail(email, subject, html);
    }
    async sendBookingConfirmationEmail(email, bookingDetails) {
        const subject = `Booking Confirmed - ${bookingDetails.bookingId}`;
        const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Booking Confirmation</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">SERVICEHUB</h1>
          </div>
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
            <h2 style="color: #333; margin-top: 0;">Booking Confirmed!</h2>
            <p>Hello ${bookingDetails.customerName},</p>
            <p>Your booking has been confirmed. Here are the details:</p>
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea;">
              <p style="margin: 10px 0; font-size: 16px; font-weight: bold; color: #333; border-bottom: 2px solid #f0f0f0; padding-bottom: 10px;">Booking Details</p>
              <p style="margin: 10px 0;"><strong>Booking ID:</strong> <span style="color: #667eea; font-weight: bold;">${bookingDetails.bookingId}</span></p>
              <p style="margin: 10px 0;"><strong>Service:</strong> ${bookingDetails.serviceName}</p>
              ${bookingDetails.providerName ? `<p style="margin: 10px 0;"><strong>Provider:</strong> ${bookingDetails.providerName}</p>` : ''}
              <p style="margin: 10px 0;"><strong>Date:</strong> ${bookingDetails.bookingDate}</p>
              <p style="margin: 10px 0;"><strong>Time Slot:</strong> ${bookingDetails.bookingTime}</p>
              <p style="margin: 10px 0;"><strong>Address:</strong> ${bookingDetails.address}</p>
              <p style="margin: 10px 0;"><strong>Amount:</strong> €${bookingDetails.amount}</p>
              <p style="margin: 15px 0 5px 0; padding-top: 10px; border-top: 2px solid #f0f0f0;"><strong>Status:</strong> <span style="color: #10b981; font-weight: bold;">PENDING</span></p>
            </div>
            <p style="color: #666; font-size: 14px; background: #f0f9ff; padding: 15px; border-radius: 8px; border-left: 4px solid #3b82f6;"><strong>📧 Next Steps:</strong> You will receive an email notification when the provider accepts your booking. Please wait for confirmation.</p>
            <p style="margin-top: 30px; color: #666; font-size: 14px;">Best regards,<br>The SERVICEHUB Team</p>
          </div>
        </body>
      </html>
    `;
        await this.sendEmail(email, subject, html);
    }
    async sendBookingStatusUpdateEmail(email, bookingDetails) {
        const statusMessages = {
            ACCEPTED: {
                title: 'Booking Accepted!',
                message: 'Great news! Your booking has been accepted by the service provider. They will arrive at the scheduled time.',
                color: '#10b981',
            },
            IN_PROGRESS: {
                title: 'Service In Progress',
                message: 'Your service is now in progress. The provider has started working on your request.',
                color: '#3b82f6',
            },
            COMPLETED: {
                title: 'Service Completed!',
                message: 'Your service has been completed successfully. Thank you for using SERVICEHUB!',
                color: '#10b981',
            },
            CANCELLED: {
                title: 'Booking Cancelled',
                message: 'Your booking has been cancelled. If you have any questions, please contact our support team.',
                color: '#ef4444',
            },
        };
        const statusInfo = statusMessages[bookingDetails.status] || {
            title: 'Booking Status Update',
            message: 'Your booking status has been updated.',
            color: '#667eea',
        };
        const subject = `${statusInfo.title} - ${bookingDetails.bookingId}`;
        let formattedDate = bookingDetails.bookingDate || 'N/A';
        if (bookingDetails.bookingDate) {
            try {
                const date = new Date(bookingDetails.bookingDate);
                formattedDate = date.toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                });
            }
            catch (e) {
            }
        }
        const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Booking Status Update</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">SERVICEHUB</h1>
          </div>
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
            <h2 style="color: #333; margin-top: 0;">${statusInfo.title}</h2>
            <p>Hello ${bookingDetails.customerName},</p>
            <p>${statusInfo.message}</p>
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid ${statusInfo.color};">
              <p style="margin: 10px 0; font-size: 16px; font-weight: bold; color: #333; border-bottom: 2px solid #f0f0f0; padding-bottom: 10px;">Booking Details</p>
              <p style="margin: 10px 0;"><strong>Booking ID:</strong> <span style="color: #667eea; font-weight: bold;">${bookingDetails.bookingId}</span></p>
              <p style="margin: 10px 0;"><strong>Service:</strong> ${bookingDetails.serviceName}</p>
              ${bookingDetails.bookingDate ? `<p style="margin: 10px 0;"><strong>Date:</strong> ${formattedDate}</p>` : ''}
              ${bookingDetails.bookingTime ? `<p style="margin: 10px 0;"><strong>Time Slot:</strong> ${bookingDetails.bookingTime}</p>` : ''}
              ${bookingDetails.address ? `<p style="margin: 10px 0;"><strong>Address:</strong> ${bookingDetails.address}</p>` : ''}
              ${bookingDetails.amount ? `<p style="margin: 10px 0;"><strong>Amount:</strong> €${bookingDetails.amount}</p>` : ''}
              ${bookingDetails.providerName ? `<p style="margin: 10px 0;"><strong>Provider:</strong> ${bookingDetails.providerName}</p>` : ''}
              <p style="margin: 15px 0 5px 0; padding-top: 10px; border-top: 2px solid #f0f0f0;"><strong>Status:</strong> <span style="color: ${statusInfo.color}; font-weight: bold; font-size: 16px;">${bookingDetails.status}</span></p>
            </div>
            ${bookingDetails.status === 'ACCEPTED' ? '<p style="color: #666; font-size: 14px; background: #f0f9ff; padding: 15px; border-radius: 8px; border-left: 4px solid #3b82f6;"><strong>📅 Reminder:</strong> Please be available at the scheduled time. The service provider will arrive at your address.</p>' : ''}
            ${bookingDetails.status === 'IN_PROGRESS' ? '<p style="color: #666; font-size: 14px; background: #f0f9ff; padding: 15px; border-radius: 8px; border-left: 4px solid #3b82f6;"><strong>⏳ Note:</strong> Your service is currently being performed. Please ensure you are available if needed.</p>' : ''}
            <p style="margin-top: 30px; color: #666; font-size: 14px;">If you have any questions or need assistance, feel free to contact our support team.</p>
            <p style="margin-top: 30px; color: #666; font-size: 14px;">Best regards,<br><strong>The SERVICEHUB Team</strong></p>
          </div>
        </body>
      </html>
    `;
        await this.sendEmail(email, subject, html);
    }
    async sendProviderRegistrationEmail(email, firstName) {
        const name = firstName || 'Provider';
        const subject = 'Welcome to SERVICEHUB - Provider Registration Started!';
        const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Provider Registration</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">SERVICEHUB</h1>
          </div>
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
            <h2 style="color: #333; margin-top: 0;">Hello ${name}!</h2>
            <p>Thank you for starting your provider registration with SERVICEHUB. We're excited to have you join our platform!</p>
            <div style="background: white; border-left: 4px solid #667eea; padding: 20px; margin: 20px 0; border-radius: 4px;">
              <p style="margin: 0; color: #333; font-size: 16px;"><strong>Next Steps:</strong></p>
              <ol style="margin: 15px 0; padding-left: 20px; color: #666;">
                <li>Complete your business information</li>
                <li>Upload required documents</li>
                <li>Wait for admin approval</li>
              </ol>
            </div>
            <p style="color: #666; font-size: 14px;">Please complete your registration to start receiving service requests from customers.</p>
            <p style="margin-top: 30px; color: #666; font-size: 14px;">Best regards,<br><strong>The SERVICEHUB Team</strong></p>
          </div>
        </body>
      </html>
    `;
        await this.sendEmail(email, subject, html);
    }
    async sendProviderBusinessDetailsEmail(email, firstName, businessName) {
        const name = firstName || 'Provider';
        const business = businessName || 'Your Business';
        const subject = 'Business Details Saved - Continue Your Registration';
        const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Business Details Saved</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">SERVICEHUB</h1>
          </div>
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
            <h2 style="color: #333; margin-top: 0;">Hello ${name}!</h2>
            <p>Great progress! Your business details for <strong>${business}</strong> have been successfully saved.</p>
            <div style="background: white; border-left: 4px solid #667eea; padding: 20px; margin: 20px 0; border-radius: 4px;">
              <p style="margin: 0; color: #333; font-size: 16px;"><strong>📋 Registration Progress: Step 2 of 3 Complete</strong></p>
              <p style="margin: 15px 0 0 0; color: #666;">You're almost there! Just one more step to complete your registration.</p>
            </div>
            <div style="background: #f0f9ff; border-left: 4px solid #3b82f6; padding: 20px; margin: 20px 0; border-radius: 4px;">
              <p style="margin: 0; color: #333; font-size: 16px;"><strong>✅ What's Next:</strong></p>
              <ol style="margin: 15px 0; padding-left: 20px; color: #666;">
                <li>Upload required documents (ID proof, business license, etc.)</li>
                <li>Submit your application for admin review</li>
                <li>Wait for approval notification</li>
              </ol>
            </div>
            <p style="color: #666; font-size: 14px;">Complete the final step to submit your application and start receiving service requests from customers.</p>
            <p style="margin-top: 30px; color: #666; font-size: 14px;">Best regards,<br><strong>The SERVICEHUB Team</strong></p>
          </div>
        </body>
      </html>
    `;
        await this.sendEmail(email, subject, html);
    }
    async sendProviderRegistrationCompleteEmail(email, firstName, businessName) {
        const name = firstName || 'Provider';
        const business = businessName || 'Your Business';
        const subject = 'Provider Registration Complete - Under Review';
        const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Registration Complete</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">SERVICEHUB</h1>
          </div>
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
            <h2 style="color: #333; margin-top: 0;">Hello ${name}!</h2>
            <p>Congratulations! You have successfully completed your provider registration for <strong>${business}</strong>.</p>
            <div style="background: white; border-left: 4px solid #f59e0b; padding: 20px; margin: 20px 0; border-radius: 4px;">
              <p style="margin: 0; color: #333; font-size: 16px;"><strong>📋 Application Status: Under Review</strong></p>
              <p style="margin: 15px 0 0 0; color: #666;">Your application is now being reviewed by our admin team. We will notify you via email once a decision has been made.</p>
            </div>
            <p style="color: #666; font-size: 14px;">Typically, the review process takes 1-3 business days. We appreciate your patience.</p>
            <p style="margin-top: 30px; color: #666; font-size: 14px;">Best regards,<br><strong>The SERVICEHUB Team</strong></p>
          </div>
        </body>
      </html>
    `;
        await this.sendEmail(email, subject, html);
    }
    async sendProviderApprovalEmail(email, firstName, businessName) {
        const name = firstName || 'Provider';
        const business = businessName || 'Your Business';
        const frontendUrl = this.configService.get('FRONTEND_URL') || 'http://localhost:3001';
        const dashboardUrl = `${frontendUrl}/provider/dashboard`;
        const subject = '🎉 Congratulations! Your Provider Application Has Been Approved!';
        const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Application Approved</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">SERVICEHUB</h1>
          </div>
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
            <h2 style="color: #333; margin-top: 0;">🎉 Congratulations, ${name}!</h2>
            <p>Great news! Your provider application for <strong>${business}</strong> has been <strong style="color: #10b981;">APPROVED</strong>!</p>
            <div style="background: white; border-left: 4px solid #10b981; padding: 20px; margin: 20px 0; border-radius: 4px;">
              <p style="margin: 0; color: #333; font-size: 16px;"><strong>✅ You're All Set!</strong></p>
              <p style="margin: 15px 0 0 0; color: #666;">You can now start receiving service requests from customers and manage your bookings through your provider dashboard.</p>
            </div>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${dashboardUrl}" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">Go to Dashboard</a>
            </div>
            <p style="color: #666; font-size: 14px;">If you have any questions or need assistance, feel free to contact our support team.</p>
            <p style="margin-top: 30px; color: #666; font-size: 14px;">Best regards,<br><strong>The SERVICEHUB Team</strong></p>
          </div>
        </body>
      </html>
    `;
        await this.sendEmail(email, subject, html);
    }
    async sendProviderRejectionEmail(email, firstName, businessName, rejectionReason) {
        const name = firstName || 'Provider';
        const business = businessName || 'Your Business';
        const reason = rejectionReason || 'Your application did not meet our current requirements.';
        const escapedReason = reason
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;')
            .replace(/\n/g, '<br>');
        const escapedName = (name || 'Provider')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
        const escapedBusiness = (business || 'Your Business')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
        const subject = 'Provider Application Update - SERVICEHUB';
        const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Application Update</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">SERVICEHUB</h1>
          </div>
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
            <h2 style="color: #333; margin-top: 0;">Hello ${escapedName},</h2>
            <p>We regret to inform you that your provider application for <strong>${escapedBusiness}</strong> has not been approved at this time.</p>
            <div style="background: white; border-left: 4px solid #ef4444; padding: 20px; margin: 20px 0; border-radius: 4px;">
              <p style="margin: 0; color: #333; font-size: 16px;"><strong>Reason for Rejection:</strong></p>
              <p style="margin: 15px 0 0 0; color: #666; white-space: pre-wrap;">${escapedReason}</p>
            </div>
            <p style="color: #666; font-size: 14px;">If you believe this is an error or would like to reapply with additional information, please contact our support team.</p>
            <p style="margin-top: 30px; color: #666; font-size: 14px;">Best regards,<br><strong>The SERVICEHUB Team</strong></p>
          </div>
        </body>
      </html>
    `;
        await this.sendEmail(email, subject, html);
    }
    async sendEmail(to, subject, html, text) {
        try {
            const from = this.configService.get('SMTP_FROM') ||
                this.configService.get('SMTP_USER') ||
                'noreply@servicehub.com';
            const smtpUser = this.configService.get('SMTP_USER');
            const smtpPass = this.configService.get('SMTP_PASS');
            if (!smtpUser || !smtpPass) {
                console.error('[EMAIL] ❌ SMTP not configured. SMTP_USER or SMTP_PASS is missing.');
                throw new Error('SMTP configuration is missing. Please configure SMTP_USER and SMTP_PASS in .env file.');
            }
            console.log(`[EMAIL] Attempting to send email to ${to} with subject: ${subject}`);
            const mailOptions = {
                from: `SERVICEHUB <${from}>`,
                to,
                subject,
                html,
                text: text || this.htmlToText(html),
            };
            const info = await this.transporter.sendMail(mailOptions);
            console.log(`[EMAIL] ✅ Email sent successfully to ${to}, Message ID: ${info.messageId}`);
        }
        catch (error) {
            console.error(`[EMAIL] ❌ Failed to send email to ${to}:`, error);
            console.error(`[EMAIL] Error type:`, error instanceof Error ? error.constructor.name : typeof error);
            console.error(`[EMAIL] Error message:`, error instanceof Error ? error.message : String(error));
            if (error instanceof Error && error.stack) {
                console.error(`[EMAIL] Error stack:`, error.stack);
            }
            throw error;
        }
    }
    htmlToText(html) {
        return html
            .replace(/<[^>]*>/g, '')
            .replace(/&nbsp;/g, ' ')
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"')
            .trim();
    }
};
exports.EmailService = EmailService;
exports.EmailService = EmailService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], EmailService);
//# sourceMappingURL=email.service.js.map
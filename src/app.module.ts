/**
 * Root application module
 * Configures global modules (Config, MongoDB) and imports feature modules
 */
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { OtpModule } from './otp/otp.module';
import { CategoriesModule } from './categories/categories.module';
import { ServicesModule } from './services/services.module';
import { ServiceReviewsModule } from './service-reviews/service-reviews.module';
import { ProviderRegistrationModule } from './provider-registration/provider-registration.module';
import { BookingsModule } from './bookings/bookings.module';
import { PaymentModule } from './payment/payment.module';
import { EmailModule } from './email/email.module';
import { ChatModule } from './chat/chat.module';

@Module({
  imports: [
    // Global configuration module - makes ConfigService available throughout the app
    // Reads environment variables from .env file
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    // MongoDB connection module - connects to MongoDB using async configuration
    // Uses MONGODB_URI from environment or defaults to local MongoDB instance
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('MONGODB_URI') || 'mongodb://localhost:27017/servicehub',
      }),
      inject: [ConfigService],
    }),
    // Feature modules
    AuthModule, // Handles authentication (phone OTP, email)
    UserModule, // Manages user data and profiles
    OtpModule, // Handles OTP generation and verification
    CategoriesModule, // Manages service categories
    ServicesModule, // Manages services assigned to categories
    ServiceReviewsModule, // Manages service ratings and reviews
    ProviderRegistrationModule, // Manages provider registration (3-step process)
    BookingsModule, // Manages service bookings
    PaymentModule, // Handles Stripe payment processing
    EmailModule, // Handles email sending via nodemailer
    ChatModule, // Handles WebSocket chat functionality with auto-reply
  ],
})
export class AppModule {}

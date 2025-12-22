import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ProviderRegistrationController } from './provider-registration.controller';
import { ProviderRegistrationService } from './provider-registration.service';
import {
  ProviderRegistration,
  ProviderRegistrationSchema,
} from './schemas/provider-registration.schema';
import { User, UserSchema } from '../user/schemas/user.schema';
import { Category, CategorySchema } from '../categories/schemas/category.schema';
import { Booking, BookingSchema } from '../bookings/schemas/booking.schema';
import { Service, ServiceSchema } from '../services/schemas/service.schema';
import { JwtStrategy } from '../auth/strategies/jwt.strategy';
import { UserModule } from '../user/user.module';
import { EmailModule } from '../email/email.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ProviderRegistration.name, schema: ProviderRegistrationSchema },
      { name: User.name, schema: UserSchema },
      { name: Category.name, schema: CategorySchema },
      { name: Booking.name, schema: BookingSchema },
      { name: Service.name, schema: ServiceSchema },
    ]),
    PassportModule,
    UserModule,
    EmailModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET') || 'your-secret-key',
        signOptions: { expiresIn: '7d' },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [ProviderRegistrationController],
  providers: [ProviderRegistrationService, JwtStrategy],
  exports: [ProviderRegistrationService],
})
export class ProviderRegistrationModule {}

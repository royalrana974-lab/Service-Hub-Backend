import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ServiceReviewsController } from './service-reviews.controller';
import { ServiceReviewsService } from './service-reviews.service';
import { ServiceReview, ServiceReviewSchema } from './schemas/service-review.schema';
import { Service, ServiceSchema } from '../services/schemas/service.schema';
import { User, UserSchema } from '../user/schemas/user.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ServiceReview.name, schema: ServiceReviewSchema },
      { name: Service.name, schema: ServiceSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  controllers: [ServiceReviewsController],
  providers: [ServiceReviewsService],
  exports: [ServiceReviewsService],
})
export class ServiceReviewsModule {}

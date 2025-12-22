import { Model } from 'mongoose';
import { CreateServiceReviewDto } from './dto/create-service-review.dto';
import { ServiceReview, ServiceReviewDocument } from './schemas/service-review.schema';
import { ServiceDocument } from '../services/schemas/service.schema';
import { UserDocument } from '../user/schemas/user.schema';
export declare class ServiceReviewsService {
    private readonly reviewModel;
    private readonly serviceModel;
    private readonly userModel;
    constructor(reviewModel: Model<ServiceReviewDocument>, serviceModel: Model<ServiceDocument>, userModel: Model<UserDocument>);
    create(dto: CreateServiceReviewDto, userId: string): Promise<ServiceReview>;
    findByServiceId(serviceId: string): Promise<ServiceReview[]>;
    findByUserId(userId: string): Promise<ServiceReview[]>;
    findById(id: string): Promise<ServiceReview>;
    private recalculateAggregates;
}

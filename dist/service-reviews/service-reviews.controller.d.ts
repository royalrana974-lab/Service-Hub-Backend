import { ServiceReviewsService } from './service-reviews.service';
import { CreateServiceReviewDto } from './dto/create-service-review.dto';
export declare class ServiceReviewsController {
    private readonly serviceReviewsService;
    constructor(serviceReviewsService: ServiceReviewsService);
    create(dto: CreateServiceReviewDto, req: any): Promise<import("./schemas/service-review.schema").ServiceReview>;
    getByService(serviceId: string): Promise<import("./schemas/service-review.schema").ServiceReview[]>;
    getByUser(userId: string): Promise<import("./schemas/service-review.schema").ServiceReview[]>;
    getById(id: string): Promise<import("./schemas/service-review.schema").ServiceReview>;
}

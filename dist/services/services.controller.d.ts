import { ServicesService } from './services.service';
import { CreateServiceDto } from './dto/create-service.dto';
export declare class ServicesController {
    private readonly servicesService;
    constructor(servicesService: ServicesService);
    create(dto: CreateServiceDto): Promise<import("./schemas/service.schema").Service>;
    findAll(): Promise<import("./schemas/service.schema").Service[]>;
    getPublicStats(): Promise<{
        totalCustomers: number;
        totalProviders: number;
        totalServices: number;
        averageRating: number;
    }>;
    getPartnerStats(): Promise<{
        activePartners: number;
        totalEarnings: number;
        jobsCompleted: number;
        averageRating: number;
    }>;
    findByCategoryId(categoryId: string): Promise<import("./schemas/service.schema").Service[]>;
    findById(id: string): Promise<import("./schemas/service.schema").Service>;
    update(id: string, dto: Partial<CreateServiceDto>): Promise<import("./schemas/service.schema").Service>;
    delete(id: string): Promise<{
        message: string;
    }>;
}

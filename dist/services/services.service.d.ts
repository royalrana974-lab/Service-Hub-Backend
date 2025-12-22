import { Model } from 'mongoose';
import { CreateServiceDto } from './dto/create-service.dto';
import { Service, ServiceDocument } from './schemas/service.schema';
import { CategoryDocument } from '../categories/schemas/category.schema';
import { UserDocument } from '../user/schemas/user.schema';
import { ProviderRegistrationDocument } from '../provider-registration/schemas/provider-registration.schema';
import { BookingDocument } from '../bookings/schemas/booking.schema';
export declare class ServicesService {
    private serviceModel;
    private categoryModel;
    private userModel;
    private providerRegistrationModel;
    private bookingModel;
    constructor(serviceModel: Model<ServiceDocument>, categoryModel: Model<CategoryDocument>, userModel: Model<UserDocument>, providerRegistrationModel: Model<ProviderRegistrationDocument>, bookingModel: Model<BookingDocument>);
    create(dto: CreateServiceDto): Promise<Service>;
    findAll(): Promise<Service[]>;
    findById(id: string): Promise<Service>;
    findByCategoryId(categoryId: string): Promise<Service[]>;
    update(id: string, dto: Partial<CreateServiceDto>): Promise<Service>;
    delete(id: string): Promise<void>;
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
}

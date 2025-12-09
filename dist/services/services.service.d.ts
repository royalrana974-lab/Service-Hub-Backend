import { Model } from 'mongoose';
import { CreateServiceDto } from './dto/create-service.dto';
import { Service, ServiceDocument } from './schemas/service.schema';
import { CategoryDocument } from '../categories/schemas/category.schema';
export declare class ServicesService {
    private serviceModel;
    private categoryModel;
    constructor(serviceModel: Model<ServiceDocument>, categoryModel: Model<CategoryDocument>);
    create(dto: CreateServiceDto): Promise<Service>;
    findAll(): Promise<Service[]>;
    findById(id: string): Promise<Service>;
    findByCategoryId(categoryId: string): Promise<Service[]>;
    update(id: string, dto: Partial<CreateServiceDto>): Promise<Service>;
    delete(id: string): Promise<void>;
}

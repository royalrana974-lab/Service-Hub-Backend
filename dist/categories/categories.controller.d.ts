import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
export declare class CategoriesController {
    private readonly categoriesService;
    constructor(categoriesService: CategoriesService);
    create(dto: CreateCategoryDto): Promise<import("./schemas/category.schema").Category>;
    findAll(): Promise<import("./schemas/category.schema").Category[]>;
    findByRefId(refId: string): Promise<import("./schemas/category.schema").Category>;
    findById(id: string): Promise<import("./schemas/category.schema").Category>;
    seedDefaults(): Promise<{
        inserted: number;
        skipped: number;
    }>;
}

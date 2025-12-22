import { TestingModule } from '@nestjs/testing';
export declare const mockService: {
    _id: string;
    name: string;
    description: string;
    categoryId: string;
    price: number;
    duration: number;
    rating: number;
    reviewsCount: number;
    createdAt: Date;
    updatedAt: Date;
    save: jest.Mock<any, any, any>;
    toObject: jest.Mock<any, any, any>;
};
export declare const mockCategory: {
    _id: string;
    refId: string;
    name: string;
    icon: string;
};
export declare const mockServiceModel: any;
export declare const mockCategoryModel: any;
export declare const mockUserModel: any;
export declare const mockProviderRegistrationModel: any;
export declare function createServicesTestModule(): Promise<TestingModule>;
export declare function resetServiceMocks(): void;

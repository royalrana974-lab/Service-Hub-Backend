import { TestingModule } from '@nestjs/testing';
export declare const mockCategory: {
    _id: string;
    refId: string;
    name: string;
    description: string;
    icon: string;
    createdAt: Date;
    updatedAt: Date;
    toObject: jest.Mock<any, any, any>;
};
export declare const mockCategoryModel: any;
export declare function createCategoriesTestModule(): Promise<TestingModule>;
export declare function resetCategoryMocks(): void;

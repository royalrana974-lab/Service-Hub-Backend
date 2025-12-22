import { TestingModule } from '@nestjs/testing';
export declare const mockReview: {
    _id: string;
    serviceId: string;
    userId: string;
    rating: number;
    review: string;
    createdAt: Date;
    updatedAt: Date;
    save: jest.Mock<any, any, any>;
    toObject: jest.Mock<any, any, any>;
};
export declare const mockService: {
    _id: string;
    name: string;
    categoryId: string;
};
export declare const mockUser: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
};
export declare const mockReviewModel: any;
export declare const mockServiceModel: any;
export declare const mockUserModel: any;
export declare function createServiceReviewsTestModule(): Promise<TestingModule>;
export declare function resetReviewMocks(): void;

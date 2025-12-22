import { TestingModule } from '@nestjs/testing';
import { PaymentStatus, PaymentMethod } from './schemas/payment.schema';
export declare const mockPayment: {
    _id: string;
    paymentIntentId: string;
    amount: number;
    currency: string;
    status: PaymentStatus;
    paymentMethod: PaymentMethod;
    save: jest.Mock<any, any, any>;
    toObject: jest.Mock<any, any, any>;
};
export declare const mockPaymentModel: any;
export declare const mockConfigService: {
    get: jest.Mock<any, any, any>;
};
export declare const mockStripe: {
    paymentIntents: {
        create: jest.Mock<any, any, any>;
        retrieve: jest.Mock<any, any, any>;
        confirm: jest.Mock<any, any, any>;
    };
    customers: {
        create: jest.Mock<any, any, any>;
    };
    webhooks: {
        constructEvent: jest.Mock<any, any, any>;
    };
};
export declare function createPaymentTestModule(): Promise<TestingModule>;
export declare function resetPaymentMocks(): void;

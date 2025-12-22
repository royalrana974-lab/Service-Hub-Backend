/**
 * Shared test setup for Payment Service tests
 * Contains common mocks and test utilities
 */
import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { ConfigService } from '@nestjs/config';
import { Payment } from './schemas/payment.schema';
import { PaymentStatus, PaymentMethod } from './schemas/payment.schema';

export const mockPayment = {
  _id: '507f1f77bcf86cd799439011',
  paymentIntentId: 'pi_test_123',
  amount: 5000,
  currency: 'eur',
  status: PaymentStatus.PENDING,
  paymentMethod: PaymentMethod.STRIPE,
  save: jest.fn().mockResolvedValue(true),
  toObject: jest.fn().mockReturnThis(),
};

export const mockPaymentModel: any = jest.fn().mockImplementation(() => mockPayment);
mockPaymentModel.findOne = jest.fn();
mockPaymentModel.find = jest.fn();
mockPaymentModel.exec = jest.fn();

export const mockConfigService = {
  get: jest.fn().mockImplementation((key: string) => {
    if (key === 'STRIPE_SECRET_KEY') {
      return 'sk_test_1234567890';
    }
    if (key === 'STRIPE_WEBHOOK_SECRET') {
      return 'whsec_test_1234567890';
    }
    return undefined;
  }),
};

export const mockStripe = {
  paymentIntents: {
    create: jest.fn(),
    retrieve: jest.fn(),
    confirm: jest.fn(),
  },
  customers: {
    create: jest.fn(),
  },
  webhooks: {
    constructEvent: jest.fn(),
  },
};

export async function createPaymentTestModule(): Promise<TestingModule> {
  const { PaymentService } = await import('./payment.service');
  
  return Test.createTestingModule({
    providers: [
      PaymentService,
      {
        provide: getModelToken(Payment.name),
        useValue: mockPaymentModel,
      },
      {
        provide: ConfigService,
        useValue: mockConfigService,
      },
    ],
  }).compile();
}

export function resetPaymentMocks() {
  jest.clearAllMocks();
  mockPayment.save.mockResolvedValue(mockPayment);
  mockConfigService.get.mockImplementation((key: string) => {
    if (key === 'STRIPE_SECRET_KEY') {
      return 'sk_test_1234567890';
    }
    if (key === 'STRIPE_WEBHOOK_SECRET') {
      return 'whsec_test_1234567890';
    }
    return undefined;
  });
}


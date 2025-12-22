/**
 * Unit tests for Payment Service
 */
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { PaymentService } from './payment.service';
import {
  createPaymentTestModule,
  mockPaymentModel,
  mockConfigService,
  mockStripe,
  mockPayment,
  resetPaymentMocks,
} from './payment.service.test-setup';
import { SavePaymentDto } from './dto/save-payment.dto';
import { PaymentStatus, PaymentMethod } from './schemas/payment.schema';
import Stripe from 'stripe';

// Mock Stripe at the top level - must be before any imports that use Stripe
jest.mock('stripe', () => {
  return jest.fn().mockImplementation(() => ({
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
  }));
});

describe('PaymentService', () => {
  let service: PaymentService;
  let StripeMock: jest.Mock;

  beforeEach(async () => {
    resetPaymentMocks();
    StripeMock = Stripe as unknown as jest.Mock;
    StripeMock.mockReturnValue(mockStripe);
    
    const module = await createPaymentTestModule();
    service = module.get<PaymentService>(PaymentService);
  });

  afterEach(() => {
    resetPaymentMocks();
  });

  describe('createPaymentIntent', () => {
    it('should create a payment intent', async () => {
      const amount = 50;
      const currency = 'eur';
      const mockPaymentIntent: Stripe.PaymentIntent = {
        id: 'pi_test_123',
        amount: 5000,
        currency: 'eur',
        status: 'requires_payment_method',
      } as Stripe.PaymentIntent;

      mockStripe.paymentIntents.create.mockResolvedValue(mockPaymentIntent);

      const result = await service.createPaymentIntent(amount, currency);

      expect(result).toEqual(mockPaymentIntent);
      // Verify Stripe was called with correct parameters
      expect(StripeMock).toHaveBeenCalledWith('sk_test_1234567890', {
        apiVersion: '2025-11-17.clover',
      });
      expect(mockStripe.paymentIntents.create).toHaveBeenCalledWith({
        amount: 5000, // 50 * 100
        currency: 'eur',
        metadata: {},
        automatic_payment_methods: {
          enabled: true,
        },
      });
    });

    it('should throw BadRequestException for invalid amount', async () => {
      await expect(service.createPaymentIntent(0, 'eur')).rejects.toThrow(BadRequestException);
      await expect(service.createPaymentIntent(-10, 'eur')).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when Stripe is not configured', async () => {
      mockConfigService.get.mockReturnValue(undefined);
      const newModule = await createPaymentTestModule();
      const newService = newModule.get<PaymentService>(PaymentService);

      await expect(newService.createPaymentIntent(50, 'eur')).rejects.toThrow(BadRequestException);
    });
  });

  describe('retrievePaymentIntent', () => {
    it('should retrieve a payment intent', async () => {
      const paymentIntentId = 'pi_test_123';
      const mockPaymentIntent: Stripe.PaymentIntent = {
        id: paymentIntentId,
        amount: 5000,
        currency: 'eur',
      } as Stripe.PaymentIntent;

      mockStripe.paymentIntents.retrieve.mockResolvedValue(mockPaymentIntent);

      const result = await service.retrievePaymentIntent(paymentIntentId);

      expect(result).toEqual(mockPaymentIntent);
      expect(mockStripe.paymentIntents.retrieve).toHaveBeenCalledWith(paymentIntentId);
    });
  });

  describe('confirmPaymentIntent', () => {
    it('should confirm a payment intent', async () => {
      const paymentIntentId = 'pi_test_123';
      const mockPaymentIntent: Stripe.PaymentIntent = {
        id: paymentIntentId,
        status: 'succeeded',
      } as Stripe.PaymentIntent;

      mockStripe.paymentIntents.confirm.mockResolvedValue(mockPaymentIntent);

      const result = await service.confirmPaymentIntent(paymentIntentId);

      expect(result).toEqual(mockPaymentIntent);
      expect(mockStripe.paymentIntents.confirm).toHaveBeenCalledWith(paymentIntentId);
    });
  });

  describe('createCustomer', () => {
    it('should create a Stripe customer', async () => {
      const email = 'test@example.com';
      const name = 'John Doe';
      const mockCustomer: Stripe.Customer = {
        id: 'cus_test_123',
        email,
        name,
      } as Stripe.Customer;

      mockStripe.customers.create.mockResolvedValue(mockCustomer);

      const result = await service.createCustomer(email, name);

      expect(result).toEqual(mockCustomer);
      expect(mockStripe.customers.create).toHaveBeenCalledWith({
        email,
        name,
        metadata: {},
      });
    });
  });

  describe('savePayment', () => {
    it('should save a payment record', async () => {
      const dto: SavePaymentDto = {
        paymentIntentId: 'pi_test_123',
        amount: 5000,
        currency: 'eur',
        paymentMethod: PaymentMethod.STRIPE,
        status: PaymentStatus.PENDING,
      };

      const mockSave = jest.fn().mockResolvedValue(mockPayment);
      mockPaymentModel.mockReturnValue({
        ...mockPayment,
        save: mockSave,
      });

      const result = await service.savePayment(dto);

      expect(result).toBeDefined();
      expect(mockSave).toHaveBeenCalled();
    });

    it('should save payment with userId and bookingId', async () => {
      const dto: SavePaymentDto = {
        paymentIntentId: 'pi_test_123',
        amount: 5000,
        currency: 'eur',
        paymentMethod: PaymentMethod.STRIPE,
        userId: '507f1f77bcf86cd799439011',
        bookingId: '507f1f77bcf86cd799439012',
      };

      const mockSave = jest.fn().mockResolvedValue(mockPayment);
      mockPaymentModel.mockReturnValue({
        ...mockPayment,
        save: mockSave,
      });

      await service.savePayment(dto);

      expect(mockSave).toHaveBeenCalled();
    });
  });

  describe('updatePaymentStatus', () => {
    it('should update payment status', async () => {
      const paymentIntentId = 'pi_test_123';
      const status = PaymentStatus.SUCCEEDED;

      const mockSave = jest.fn().mockResolvedValue({ ...mockPayment, status });
      const paymentWithSave = {
        ...mockPayment,
        status: PaymentStatus.PENDING,
        save: mockSave,
      };

      // Mock findOne to return a promise that resolves to payment document
      mockPaymentModel.findOne = jest.fn().mockResolvedValue(paymentWithSave);

      const result = await service.updatePaymentStatus(paymentIntentId, status);

      expect(result).toBeDefined();
      expect(paymentWithSave.status).toBe(status);
      expect(mockSave).toHaveBeenCalled();
    });

    it('should throw NotFoundException if payment not found', async () => {
      const paymentIntentId = 'pi_test_123';

      // Mock findOne to return null
      mockPaymentModel.findOne = jest.fn().mockResolvedValue(null);

      await expect(
        service.updatePaymentStatus(paymentIntentId, PaymentStatus.SUCCEEDED),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('getPaymentByIntentId', () => {
    it('should return payment by payment intent id', async () => {
      const paymentIntentId = 'pi_test_123';

      mockPaymentModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockPayment),
      });

      const result = await service.getPaymentByIntentId(paymentIntentId);

      expect(result).toEqual(mockPayment);
      expect(mockPaymentModel.findOne).toHaveBeenCalledWith({ paymentIntentId });
    });
  });

  describe('getPaymentsByUserId', () => {
    it('should return payments for a user', async () => {
      const userId = '507f1f77bcf86cd799439011';
      const payments = [mockPayment];

      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(payments),
      };

      mockPaymentModel.find.mockReturnValue(mockQuery);

      const result = await service.getPaymentsByUserId(userId);

      expect(result).toEqual(payments);
      expect(mockPaymentModel.find).toHaveBeenCalled();
    });
  });

  describe('getPaymentsByBookingId', () => {
    it('should return payments for a booking', async () => {
      const bookingId = '507f1f77bcf86cd799439011';
      const payments = [mockPayment];

      const mockQuery = {
        sort: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(payments),
      };

      mockPaymentModel.find.mockReturnValue(mockQuery);

      const result = await service.getPaymentsByBookingId(bookingId);

      expect(result).toEqual(payments);
      expect(mockPaymentModel.find).toHaveBeenCalled();
    });
  });

  describe('updatePaymentWithBooking', () => {
    it('should update payment with bookingId', async () => {
      const paymentIntentId = 'pi_test_123';
      const bookingId = '507f1f77bcf86cd799439011';
      const mockSave = jest.fn().mockResolvedValue({ ...mockPayment, bookingId });
      const paymentWithSave = {
        ...mockPayment,
        save: mockSave,
      };

      mockPaymentModel.findOne.mockResolvedValue(paymentWithSave);

      const result = await service.updatePaymentWithBooking(paymentIntentId, bookingId);

      expect(result).toBeDefined();
      expect(mockSave).toHaveBeenCalled();
    });

    it('should throw NotFoundException if payment not found', async () => {
      const paymentIntentId = 'pi_test_123';
      const bookingId = '507f1f77bcf86cd799439011';

      mockPaymentModel.findOne.mockResolvedValue(null);

      await expect(
        service.updatePaymentWithBooking(paymentIntentId, bookingId),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('getAllPayments', () => {
    it('should return all payments', async () => {
      const payments = [mockPayment];

      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(payments),
      };

      mockPaymentModel.find.mockReturnValue(mockQuery);

      const result = await service.getAllPayments();

      expect(result).toEqual(payments);
      expect(mockPaymentModel.find).toHaveBeenCalled();
    });
  });

  describe('retrievePaymentIntent', () => {
    it('should retrieve payment intent from Stripe', async () => {
      const paymentIntentId = 'pi_test_123';
      const expectedIntent = {
        id: paymentIntentId,
        status: 'succeeded',
        amount: 5000,
      };

      mockStripe.paymentIntents.retrieve.mockResolvedValue(expectedIntent);

      const result = await service.retrievePaymentIntent(paymentIntentId);

      expect(result).toEqual(expectedIntent);
      expect(mockStripe.paymentIntents.retrieve).toHaveBeenCalledWith(paymentIntentId);
    });
  });

  describe('confirmPaymentIntent', () => {
    it('should confirm payment intent', async () => {
      const paymentIntentId = 'pi_test_123';
      const expectedIntent = {
        id: paymentIntentId,
        status: 'succeeded',
      };

      mockStripe.paymentIntents.confirm.mockResolvedValue(expectedIntent);

      const result = await service.confirmPaymentIntent(paymentIntentId);

      expect(result).toEqual(expectedIntent);
      expect(mockStripe.paymentIntents.confirm).toHaveBeenCalledWith(paymentIntentId);
    });
  });

  describe('createCustomer', () => {
    it('should create a Stripe customer', async () => {
      const email = 'customer@example.com';
      const name = 'John Doe';
      const expectedCustomer = {
        id: 'cus_test_123',
        email,
        name,
      };

      mockStripe.customers.create.mockResolvedValue(expectedCustomer);

      const result = await service.createCustomer(email, name);

      expect(result).toEqual(expectedCustomer);
      expect(mockStripe.customers.create).toHaveBeenCalledWith({
        email,
        name,
        metadata: {},
      });
    });
  });

  describe('handleWebhook', () => {
    it('should handle webhook and return event', async () => {
      const payload = 'test-payload';
      const signature = 'test-signature';
      const expectedEvent = {
        id: 'evt_test_123',
        type: 'payment_intent.succeeded',
      };

      mockStripe.webhooks.constructEvent.mockReturnValue(expectedEvent);

      const result = await service.handleWebhook(payload, signature);

      expect(result).toEqual(expectedEvent);
      expect(mockStripe.webhooks.constructEvent).toHaveBeenCalledWith(
        payload,
        signature,
        'whsec_test_1234567890',
      );
    });

    it('should throw BadRequestException if webhook secret not configured', async () => {
      const payload = 'test-payload';
      const signature = 'test-signature';

      // Mock configService to return undefined for webhook secret
      const { mockConfigService } = await import('./payment.service.test-setup');
      mockConfigService.get.mockImplementation((key: string) => {
        if (key === 'STRIPE_SECRET_KEY') {
          return 'sk_test_1234567890';
        }
        return undefined; // No webhook secret
      });

      await expect(service.handleWebhook(payload, signature)).rejects.toThrow(
        BadRequestException,
      );
    });
  });
});


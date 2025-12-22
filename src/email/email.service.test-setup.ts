/**
 * Shared test setup for Email Service tests
 * Contains common mocks and test utilities
 */
import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { EmailService } from './email.service';
import * as nodemailer from 'nodemailer';

// Mock nodemailer before importing EmailService
jest.mock('nodemailer', () => ({
  createTransport: jest.fn(),
}));

export const mockTransporter = {
  verify: jest.fn((callback) => {
    // Call callback asynchronously to simulate real behavior
    setImmediate(() => callback(null, true));
  }),
  sendMail: jest.fn().mockResolvedValue({ messageId: 'test-message-id' }),
};

export const mockConfigService = {
  get: jest.fn().mockImplementation((key: string) => {
    const config: Record<string, string> = {
      SMTP_HOST: 'smtp.gmail.com',
      SMTP_PORT: '587',
      SMTP_SECURE: 'false',
      SMTP_USER: 'test@example.com',
      SMTP_PASS: 'test-password',
      FRONTEND_URL: 'http://localhost:3002',
    };
    return config[key];
  }),
};

export async function createEmailTestModule(): Promise<TestingModule> {
  (nodemailer.createTransport as jest.Mock).mockReturnValue(mockTransporter);

  return Test.createTestingModule({
    providers: [
      EmailService,
      {
        provide: ConfigService,
        useValue: mockConfigService,
      },
    ],
  }).compile();
}

export function resetEmailMocks() {
  jest.clearAllMocks();
  mockTransporter.sendMail.mockResolvedValue({ messageId: 'test-message-id' });
  mockTransporter.verify.mockImplementation((callback) => {
    setImmediate(() => callback(null, true));
  });
  (nodemailer.createTransport as jest.Mock).mockReturnValue(mockTransporter);
}


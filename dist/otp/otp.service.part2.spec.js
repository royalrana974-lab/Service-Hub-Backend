"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const otp_service_1 = require("./otp.service");
const otp_service_test_setup_1 = require("./otp.service.test-setup");
describe('OtpService (Part 2)', () => {
    let service;
    beforeEach(async () => {
        const module = await (0, otp_service_test_setup_1.createOtpTestModule)();
        service = module.get(otp_service_1.OtpService);
    });
    afterEach(() => {
        (0, otp_service_test_setup_1.resetOtpMocks)();
    });
    describe('verifyOtp', () => {
        it('should return true for valid OTP', async () => {
            const identifier = '+1234567890';
            const code = '123456';
            const validOtp = {
                ...otp_service_test_setup_1.mockOtp,
                code,
                expiresAt: new Date(Date.now() + 5 * 60 * 1000),
                save: jest.fn().mockResolvedValue(true),
            };
            otp_service_test_setup_1.mockOtpModel.findOne = jest.fn().mockReturnValue({
                exec: jest.fn().mockResolvedValue(validOtp),
            });
            const result = await service.verifyOtp(identifier, code);
            expect(result).toBe(true);
            expect(validOtp.isUsed).toBe(true);
            expect(validOtp.save).toHaveBeenCalled();
        });
        it('should return false for invalid code', async () => {
            const identifier = '+1234567890';
            const code = '999999';
            otp_service_test_setup_1.mockOtpModel.findOne = jest.fn().mockReturnValue({
                exec: jest.fn().mockResolvedValue(null),
            });
            const result = await service.verifyOtp(identifier, code);
            expect(result).toBe(false);
        });
        it('should return false for expired OTP', async () => {
            const identifier = '+1234567890';
            const code = '123456';
            const expiredOtp = {
                ...otp_service_test_setup_1.mockOtp,
                code,
                expiresAt: new Date(Date.now() - 1000),
            };
            otp_service_test_setup_1.mockOtpModel.findOne = jest.fn().mockReturnValue({
                exec: jest.fn().mockResolvedValue(expiredOtp),
            });
            const result = await service.verifyOtp(identifier, code);
            expect(result).toBe(false);
        });
        it('should return false for already used OTP', async () => {
            const identifier = '+1234567890';
            const code = '123456';
            const usedOtp = {
                ...otp_service_test_setup_1.mockOtp,
                code,
                isUsed: true,
                expiresAt: new Date(Date.now() + 5 * 60 * 1000),
            };
            otp_service_test_setup_1.mockOtpModel.findOne = jest.fn().mockReturnValue({
                exec: jest.fn().mockResolvedValue(usedOtp),
            });
            const result = await service.verifyOtp(identifier, code);
            expect(result).toBe(false);
        });
    });
    describe('getLatestOtp', () => {
        it('should return latest active OTP', async () => {
            const identifier = '+1234567890';
            const activeOtp = {
                ...otp_service_test_setup_1.mockOtp,
                code: '123456',
                expiresAt: new Date(Date.now() + 5 * 60 * 1000),
            };
            otp_service_test_setup_1.mockOtpModel.findOne = jest.fn().mockReturnValue({
                sort: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue(activeOtp),
            });
            const result = await service.getLatestOtp(identifier);
            expect(result).toBe('123456');
            expect(otp_service_test_setup_1.mockOtpModel.findOne).toHaveBeenCalledWith({
                identifier,
                isUsed: false,
                expiresAt: { $gt: expect.any(Date) },
            });
        });
        it('should return null if no active OTP found', async () => {
            const identifier = '+1234567890';
            otp_service_test_setup_1.mockOtpModel.findOne = jest.fn().mockReturnValue({
                sort: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue(null),
            });
            const result = await service.getLatestOtp(identifier);
            expect(result).toBeNull();
        });
    });
    describe('cleanupExpiredOtps', () => {
        it('should delete expired OTPs', async () => {
            otp_service_test_setup_1.mockOtpModel.deleteMany = jest.fn().mockReturnValue({
                exec: jest.fn().mockResolvedValue({ deletedCount: 5 }),
            });
            await service.cleanupExpiredOtps();
            expect(otp_service_test_setup_1.mockOtpModel.deleteMany).toHaveBeenCalledWith({
                expiresAt: { $lt: expect.any(Date) },
            });
        });
    });
});
//# sourceMappingURL=otp.service.part2.spec.js.map
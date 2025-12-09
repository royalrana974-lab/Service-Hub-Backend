"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const otp_service_1 = require("./otp.service");
const otp_service_test_setup_1 = require("./otp.service.test-setup");
describe('OtpService (Part 1)', () => {
    let service;
    beforeEach(async () => {
        const module = await (0, otp_service_test_setup_1.createOtpTestModule)();
        service = module.get(otp_service_1.OtpService);
    });
    afterEach(() => {
        (0, otp_service_test_setup_1.resetOtpMocks)();
    });
    describe('generateOtpCode', () => {
        it('should generate a 6-digit code', () => {
            const code = service.generateOtpCode();
            expect(code).toMatch(/^\d{6}$/);
            expect(code.length).toBe(6);
        });
        it('should generate codes between 100000 and 999999', () => {
            for (let i = 0; i < 10; i++) {
                const code = service.generateOtpCode();
                const codeNum = parseInt(code, 10);
                expect(codeNum).toBeGreaterThanOrEqual(100000);
                expect(codeNum).toBeLessThanOrEqual(999999);
            }
        });
    });
    describe('createOtp', () => {
        it('should create and save a new OTP', async () => {
            const identifier = '+1234567890';
            const mockSave = jest.fn().mockResolvedValue(otp_service_test_setup_1.mockOtp);
            const mockOtpInstance = {
                ...otp_service_test_setup_1.mockOtp,
                save: mockSave,
            };
            otp_service_test_setup_1.mockOtpModel.mockReturnValue(mockOtpInstance);
            const code = await service.createOtp(identifier);
            expect(code).toMatch(/^\d{6}$/);
            expect(otp_service_test_setup_1.mockOtpModel).toHaveBeenCalled();
            expect(mockSave).toHaveBeenCalled();
        });
        it('should set expiration to 10 minutes from now', async () => {
            const identifier = '+1234567890';
            const beforeTime = Date.now();
            const mockSave = jest.fn().mockResolvedValue(otp_service_test_setup_1.mockOtp);
            let savedExpiresAt;
            otp_service_test_setup_1.mockOtpModel.mockImplementation((data) => {
                savedExpiresAt = data.expiresAt;
                return {
                    ...otp_service_test_setup_1.mockOtp,
                    expiresAt: data.expiresAt,
                    save: mockSave,
                };
            });
            await service.createOtp(identifier);
            const afterTime = Date.now();
            const expiresAtTime = savedExpiresAt.getTime();
            expect(expiresAtTime - beforeTime).toBeGreaterThanOrEqual(9 * 60 * 1000);
            expect(expiresAtTime - afterTime).toBeLessThanOrEqual(11 * 60 * 1000);
        });
    });
});
//# sourceMappingURL=otp.service.part1.spec.js.map
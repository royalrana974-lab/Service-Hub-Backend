"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const config_1 = require("@nestjs/config");
const common_1 = require("@nestjs/common");
const jwt_strategy_1 = require("./jwt.strategy");
const user_service_1 = require("../../user/user.service");
describe('JwtStrategy', () => {
    let strategy;
    const mockUserService = {
        findById: jest.fn(),
    };
    const mockConfigService = {
        get: jest.fn().mockImplementation((key) => {
            if (key === 'JWT_SECRET') {
                return 'test-secret-key';
            }
            return undefined;
        }),
    };
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [
                jwt_strategy_1.JwtStrategy,
                {
                    provide: user_service_1.UserService,
                    useValue: mockUserService,
                },
                {
                    provide: config_1.ConfigService,
                    useValue: mockConfigService,
                },
            ],
        }).compile();
        strategy = module.get(jwt_strategy_1.JwtStrategy);
    });
    afterEach(() => {
        jest.clearAllMocks();
    });
    it('should be defined', () => {
        expect(strategy).toBeDefined();
    });
    describe('validate', () => {
        it('should validate JWT payload and return user (with sub)', async () => {
            const payload = {
                sub: '123',
                email: 'test@example.com',
            };
            const mockUser = {
                id: '123',
                email: 'test@example.com',
                phoneNumber: '+1234567890',
            };
            mockUserService.findById.mockResolvedValue(mockUser);
            const result = await strategy.validate(payload);
            expect(result).toEqual(mockUser);
            expect(mockUserService.findById).toHaveBeenCalledWith('123');
            expect(mockUserService.findById).toHaveBeenCalledTimes(1);
        });
        it('should validate JWT payload with email', async () => {
            const payload = {
                sub: '123',
                email: 'test@example.com',
            };
            const mockUser = {
                id: '123',
                email: 'test@example.com',
            };
            mockUserService.findById.mockResolvedValue(mockUser);
            const result = await strategy.validate(payload);
            expect(result).toEqual(mockUser);
            expect(mockUserService.findById).toHaveBeenCalledWith('123');
        });
        it('should validate JWT payload with phoneNumber', async () => {
            const payload = {
                sub: '123',
                phoneNumber: '+1234567890',
            };
            const mockUser = {
                id: '123',
                phoneNumber: '+1234567890',
            };
            mockUserService.findById.mockResolvedValue(mockUser);
            const result = await strategy.validate(payload);
            expect(result).toEqual(mockUser);
            expect(mockUserService.findById).toHaveBeenCalledWith('123');
        });
        it('should throw UnauthorizedException when user not found', async () => {
            const payload = {
                sub: '123',
                email: 'test@example.com',
            };
            mockUserService.findById.mockResolvedValue(null);
            await expect(strategy.validate(payload)).rejects.toThrow(common_1.UnauthorizedException);
            expect(mockUserService.findById).toHaveBeenCalledWith('123');
        });
        it('should handle service errors', async () => {
            const payload = {
                sub: '123',
                email: 'test@example.com',
            };
            const error = new Error('Database error');
            mockUserService.findById.mockRejectedValue(error);
            await expect(strategy.validate(payload)).rejects.toThrow('Database error');
        });
    });
    describe('constructor', () => {
        it('should use default secret when JWT_SECRET not configured', () => {
            const mockConfigWithoutSecret = {
                get: jest.fn().mockReturnValue(undefined),
            };
            const strategyWithDefault = new jwt_strategy_1.JwtStrategy(mockConfigWithoutSecret, mockUserService);
            expect(strategyWithDefault).toBeDefined();
        });
    });
});
//# sourceMappingURL=jwt.strategy.spec.js.map
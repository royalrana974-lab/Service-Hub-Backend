"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const user_controller_1 = require("./user.controller");
const user_service_1 = require("./user.service");
describe('UserController', () => {
    let controller;
    const mockUserService = {
        findById: jest.fn(),
    };
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            controllers: [user_controller_1.UserController],
            providers: [
                {
                    provide: user_service_1.UserService,
                    useValue: mockUserService,
                },
            ],
        }).compile();
        controller = module.get(user_controller_1.UserController);
    });
    afterEach(() => {
        jest.clearAllMocks();
    });
    it('should be defined', () => {
        expect(controller).toBeDefined();
    });
    describe('getProfile', () => {
        it('should return user profile without password (using id)', async () => {
            const mockUser = {
                id: '123',
                _id: '123',
                phoneNumber: '+1234567890',
                email: 'test@example.com',
                firstName: 'Test',
                lastName: 'User',
                password: 'hashedPassword',
                toObject: jest.fn().mockReturnValue({
                    id: '123',
                    phoneNumber: '+1234567890',
                    email: 'test@example.com',
                    firstName: 'Test',
                    lastName: 'User',
                    password: 'hashedPassword',
                }),
            };
            const mockRequest = {
                user: {
                    id: '123',
                },
            };
            mockUserService.findById.mockResolvedValue(mockUser);
            const result = await controller.getProfile(mockRequest);
            expect(result).not.toHaveProperty('password');
            expect(result).toHaveProperty('phoneNumber', '+1234567890');
            expect(result).toHaveProperty('email', 'test@example.com');
            expect(mockUserService.findById).toHaveBeenCalledWith('123');
            expect(mockUserService.findById).toHaveBeenCalledTimes(1);
        });
        it('should return user profile without password (using _id)', async () => {
            const mockUser = {
                _id: '123',
                phoneNumber: '+1234567890',
                email: 'test@example.com',
                firstName: 'Test',
                lastName: 'User',
                password: 'hashedPassword',
                toObject: jest.fn().mockReturnValue({
                    _id: '123',
                    phoneNumber: '+1234567890',
                    email: 'test@example.com',
                    firstName: 'Test',
                    lastName: 'User',
                    password: 'hashedPassword',
                }),
            };
            const mockRequest = {
                user: {
                    _id: '123',
                },
            };
            mockUserService.findById.mockResolvedValue(mockUser);
            const result = await controller.getProfile(mockRequest);
            expect(result).not.toHaveProperty('password');
            expect(result).toHaveProperty('phoneNumber', '+1234567890');
            expect(mockUserService.findById).toHaveBeenCalledWith('123');
        });
        it('should return user profile when user is plain object', async () => {
            const mockUser = {
                id: '123',
                phoneNumber: '+1234567890',
                email: 'test@example.com',
                firstName: 'Test',
                lastName: 'User',
                password: 'hashedPassword',
            };
            const mockRequest = {
                user: {
                    id: '123',
                },
            };
            mockUserService.findById.mockResolvedValue(mockUser);
            const result = await controller.getProfile(mockRequest);
            expect(result).not.toHaveProperty('password');
            expect(result).toHaveProperty('phoneNumber', '+1234567890');
            expect(result).toHaveProperty('email', 'test@example.com');
        });
        it('should throw error when user not found', async () => {
            const mockRequest = {
                user: {
                    id: '123',
                },
            };
            mockUserService.findById.mockResolvedValue(null);
            await expect(controller.getProfile(mockRequest)).rejects.toThrow('User not found');
            expect(mockUserService.findById).toHaveBeenCalledWith('123');
        });
        it('should handle service errors', async () => {
            const mockRequest = {
                user: {
                    id: '123',
                },
            };
            const error = new Error('Database error');
            mockUserService.findById.mockRejectedValue(error);
            await expect(controller.getProfile(mockRequest)).rejects.toThrow('Database error');
        });
    });
});
//# sourceMappingURL=user.controller.spec.js.map
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const bcrypt = __importStar(require("bcrypt"));
const user_service_1 = require("./user.service");
const user_schema_1 = require("./schemas/user.schema");
const user_service_test_setup_1 = require("./user.service.test-setup");
jest.mock('bcrypt');
describe('UserService (Part 1)', () => {
    let service;
    beforeEach(async () => {
        const module = await (0, user_service_test_setup_1.createUserTestModule)();
        service = module.get(user_service_1.UserService);
    });
    afterEach(() => {
        (0, user_service_test_setup_1.resetUserMocks)();
    });
    describe('findByPhone', () => {
        it('should find user by phone number', async () => {
            const phoneNumber = '+1234567890';
            user_service_test_setup_1.mockUserModel.findOne = jest.fn().mockReturnValue({
                exec: jest.fn().mockResolvedValue(user_service_test_setup_1.mockUser),
            });
            const result = await service.findByPhone(phoneNumber);
            expect(result).toEqual(user_service_test_setup_1.mockUser);
            expect(user_service_test_setup_1.mockUserModel.findOne).toHaveBeenCalledWith({ phoneNumber });
        });
        it('should return null if user not found', async () => {
            const phoneNumber = '+1234567890';
            user_service_test_setup_1.mockUserModel.findOne = jest.fn().mockReturnValue({
                exec: jest.fn().mockResolvedValue(null),
            });
            const result = await service.findByPhone(phoneNumber);
            expect(result).toBeNull();
        });
    });
    describe('findByEmail', () => {
        it('should find user by email', async () => {
            const email = 'test@example.com';
            user_service_test_setup_1.mockUserModel.findOne = jest.fn().mockReturnValue({
                exec: jest.fn().mockResolvedValue(user_service_test_setup_1.mockUser),
            });
            const result = await service.findByEmail(email);
            expect(result).toEqual(user_service_test_setup_1.mockUser);
            expect(user_service_test_setup_1.mockUserModel.findOne).toHaveBeenCalledWith({ email });
        });
    });
    describe('findById', () => {
        it('should find user by ID', async () => {
            const id = '507f1f77bcf86cd799439011';
            user_service_test_setup_1.mockUserModel.findById = jest.fn().mockReturnValue({
                exec: jest.fn().mockResolvedValue(user_service_test_setup_1.mockUser),
            });
            const result = await service.findById(id);
            expect(result).toEqual(user_service_test_setup_1.mockUser);
            expect(user_service_test_setup_1.mockUserModel.findById).toHaveBeenCalledWith(id);
        });
    });
    describe('createUser', () => {
        it('should create user with phone number', async () => {
            const userData = {
                phoneNumber: '+1234567890',
                authMethod: user_schema_1.AuthMethod.PHONE,
            };
            const mockSave = jest.fn().mockResolvedValue(user_service_test_setup_1.mockUser);
            const mockUserInstance = {
                ...user_service_test_setup_1.mockUser,
                save: mockSave,
            };
            user_service_test_setup_1.mockUserModel.mockReturnValue(mockUserInstance);
            const result = await service.createUser(userData);
            expect(result).toBeDefined();
            expect(mockSave).toHaveBeenCalled();
        });
        it('should hash password if provided', async () => {
            const password = 'password123';
            const hashedPassword = '$2b$10$hashedpassword';
            bcrypt.hash.mockResolvedValue(hashedPassword);
            const userData = {
                email: 'test@example.com',
                password,
                authMethod: user_schema_1.AuthMethod.PHONE,
            };
            const mockSave = jest.fn().mockResolvedValue(user_service_test_setup_1.mockUser);
            const mockUserInstance = {
                ...user_service_test_setup_1.mockUser,
                save: mockSave,
            };
            user_service_test_setup_1.mockUserModel.mockReturnValue(mockUserInstance);
            await service.createUser(userData);
            expect(bcrypt.hash).toHaveBeenCalledWith(password, 10);
        });
        it('should set phone verification to false when phone provided', async () => {
            const userData = {
                phoneNumber: '+1234567890',
                authMethod: user_schema_1.AuthMethod.PHONE,
            };
            const mockSave = jest.fn().mockResolvedValue(user_service_test_setup_1.mockUser);
            let newUser;
            user_service_test_setup_1.mockUserModel.mockImplementation((data) => {
                newUser = {
                    ...user_service_test_setup_1.mockUser,
                    isPhoneVerified: data.isPhoneVerified,
                    save: mockSave,
                };
                return newUser;
            });
            await service.createUser(userData);
            expect(newUser.isPhoneVerified).toBe(false);
        });
    });
});
//# sourceMappingURL=user.service.part1.spec.js.map
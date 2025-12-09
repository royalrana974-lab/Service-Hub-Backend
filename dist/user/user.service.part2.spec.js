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
describe('UserService (Part 2)', () => {
    let service;
    beforeEach(async () => {
        const module = await (0, user_service_test_setup_1.createUserTestModule)();
        service = module.get(user_service_1.UserService);
    });
    afterEach(() => {
        (0, user_service_test_setup_1.resetUserMocks)();
    });
    describe('updateUser', () => {
        it('should update user and return updated user', async () => {
            const id = '507f1f77bcf86cd799439011';
            const updates = { firstName: 'John' };
            const updatedUser = { ...user_service_test_setup_1.mockUser, ...updates };
            user_service_test_setup_1.mockUserModel.findByIdAndUpdate = jest.fn().mockReturnValue({
                exec: jest.fn().mockResolvedValue(true),
            });
            user_service_test_setup_1.mockUserModel.findById = jest.fn().mockReturnValue({
                exec: jest.fn().mockResolvedValue(updatedUser),
            });
            const result = await service.updateUser(id, updates);
            expect(result).toEqual(updatedUser);
            expect(user_service_test_setup_1.mockUserModel.findByIdAndUpdate).toHaveBeenCalledWith(id, updates);
        });
    });
    describe('verifyPhone', () => {
        it('should mark phone as verified', async () => {
            const id = '507f1f77bcf86cd799439011';
            const updatedUser = { ...user_service_test_setup_1.mockUser, isPhoneVerified: true };
            user_service_test_setup_1.mockUserModel.findByIdAndUpdate = jest.fn().mockReturnValue({
                exec: jest.fn().mockResolvedValue(true),
            });
            user_service_test_setup_1.mockUserModel.findById = jest.fn().mockReturnValue({
                exec: jest.fn().mockResolvedValue(updatedUser),
            });
            const result = await service.verifyPhone(id);
            expect(result?.isPhoneVerified).toBe(true);
            expect(user_service_test_setup_1.mockUserModel.findByIdAndUpdate).toHaveBeenCalledWith(id, {
                isPhoneVerified: true,
            });
        });
    });
    describe('verifyEmail', () => {
        it('should mark email as verified', async () => {
            const id = '507f1f77bcf86cd799439011';
            const updatedUser = { ...user_service_test_setup_1.mockUser, isEmailVerified: true };
            user_service_test_setup_1.mockUserModel.findByIdAndUpdate = jest.fn().mockReturnValue({
                exec: jest.fn().mockResolvedValue(true),
            });
            user_service_test_setup_1.mockUserModel.findById = jest.fn().mockReturnValue({
                exec: jest.fn().mockResolvedValue(updatedUser),
            });
            const result = await service.verifyEmail(id);
            expect(result?.isEmailVerified).toBe(true);
        });
    });
    describe('updateRole', () => {
        it('should update user role', async () => {
            const id = '507f1f77bcf86cd799439011';
            const role = user_schema_1.UserRole.PROVIDER;
            const updatedUser = { ...user_service_test_setup_1.mockUser, role };
            user_service_test_setup_1.mockUserModel.findByIdAndUpdate = jest.fn().mockReturnValue({
                exec: jest.fn().mockResolvedValue(true),
            });
            user_service_test_setup_1.mockUserModel.findById = jest.fn().mockReturnValue({
                exec: jest.fn().mockResolvedValue(updatedUser),
            });
            const result = await service.updateRole(id, role);
            expect(result?.role).toBe(user_schema_1.UserRole.PROVIDER);
        });
    });
    describe('comparePassword', () => {
        it('should return true for matching password', async () => {
            const password = 'password123';
            bcrypt.compare.mockResolvedValue(true);
            const result = await service.comparePassword(user_service_test_setup_1.mockUser, password);
            expect(result).toBe(true);
            expect(bcrypt.compare).toHaveBeenCalledWith(password, user_service_test_setup_1.mockUser.password);
        });
        it('should return false for non-matching password', async () => {
            const password = 'wrongpassword';
            bcrypt.compare.mockResolvedValue(false);
            const result = await service.comparePassword(user_service_test_setup_1.mockUser, password);
            expect(result).toBe(false);
        });
        it('should return false if user has no password', async () => {
            const userWithoutPassword = { ...user_service_test_setup_1.mockUser, password: undefined };
            const password = 'password123';
            const result = await service.comparePassword(userWithoutPassword, password);
            expect(result).toBe(false);
            expect(bcrypt.compare).not.toHaveBeenCalled();
        });
    });
});
//# sourceMappingURL=user.service.part2.spec.js.map
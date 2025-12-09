"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mockOtpModel = exports.mockOtp = void 0;
exports.createOtpTestModule = createOtpTestModule;
exports.resetOtpMocks = resetOtpMocks;
const testing_1 = require("@nestjs/testing");
const mongoose_1 = require("@nestjs/mongoose");
const otp_service_1 = require("./otp.service");
const otp_schema_1 = require("./schemas/otp.schema");
exports.mockOtp = {
    identifier: '+1234567890',
    code: '123456',
    isUsed: false,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    save: jest.fn().mockResolvedValue(true),
    toObject: jest.fn(),
};
exports.mockOtpModel = jest.fn().mockImplementation(() => exports.mockOtp);
exports.mockOtpModel.findOne = jest.fn();
exports.mockOtpModel.deleteMany = jest.fn();
exports.mockOtpModel.create = jest.fn();
exports.mockOtpModel.findByIdAndUpdate = jest.fn();
exports.mockOtpModel.exec = jest.fn();
async function createOtpTestModule() {
    return testing_1.Test.createTestingModule({
        providers: [
            otp_service_1.OtpService,
            {
                provide: (0, mongoose_1.getModelToken)(otp_schema_1.Otp.name),
                useValue: exports.mockOtpModel,
            },
        ],
    }).compile();
}
function resetOtpMocks() {
    jest.clearAllMocks();
}
//# sourceMappingURL=otp.service.test-setup.js.map
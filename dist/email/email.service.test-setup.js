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
exports.mockConfigService = exports.mockTransporter = void 0;
exports.createEmailTestModule = createEmailTestModule;
exports.resetEmailMocks = resetEmailMocks;
const testing_1 = require("@nestjs/testing");
const config_1 = require("@nestjs/config");
const email_service_1 = require("./email.service");
const nodemailer = __importStar(require("nodemailer"));
jest.mock('nodemailer', () => ({
    createTransport: jest.fn(),
}));
exports.mockTransporter = {
    verify: jest.fn((callback) => {
        setImmediate(() => callback(null, true));
    }),
    sendMail: jest.fn().mockResolvedValue({ messageId: 'test-message-id' }),
};
exports.mockConfigService = {
    get: jest.fn().mockImplementation((key) => {
        const config = {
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
async function createEmailTestModule() {
    nodemailer.createTransport.mockReturnValue(exports.mockTransporter);
    return testing_1.Test.createTestingModule({
        providers: [
            email_service_1.EmailService,
            {
                provide: config_1.ConfigService,
                useValue: exports.mockConfigService,
            },
        ],
    }).compile();
}
function resetEmailMocks() {
    jest.clearAllMocks();
    exports.mockTransporter.sendMail.mockResolvedValue({ messageId: 'test-message-id' });
    exports.mockTransporter.verify.mockImplementation((callback) => {
        setImmediate(() => callback(null, true));
    });
    nodemailer.createTransport.mockReturnValue(exports.mockTransporter);
}
//# sourceMappingURL=email.service.test-setup.js.map
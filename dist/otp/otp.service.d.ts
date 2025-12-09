import { Model } from 'mongoose';
import { OtpDocument } from './schemas/otp.schema';
export declare class OtpService {
    private otpModel;
    constructor(otpModel: Model<OtpDocument>);
    generateOtpCode(): string;
    createOtp(identifier: string): Promise<string>;
    verifyOtp(identifier: string, code: string): Promise<boolean>;
    getLatestOtp(identifier: string): Promise<string | null>;
    cleanupExpiredOtps(): Promise<void>;
}

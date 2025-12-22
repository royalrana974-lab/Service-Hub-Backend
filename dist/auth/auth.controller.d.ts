import { AuthService } from './auth.service';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { EmailRegisterDto } from './dto/email-register.dto';
import { EmailLoginDto } from './dto/email-login.dto';
import { Response } from 'express';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    sendOtp(dto: SendOtpDto): Promise<{
        message: string;
        otp?: string;
    }>;
    getOtp(dto: {
        phoneNumber: string;
    }): Promise<{
        otp: string | null;
        message: string;
    }>;
    verifyOtp(dto: VerifyOtpDto): Promise<{
        access_token: string;
        user: any;
    }>;
    emailRegister(dto: EmailRegisterDto): Promise<{
        access_token: string;
        user: any;
    }>;
    emailLogin(dto: EmailLoginDto): Promise<{
        access_token: string;
        user: any;
    }>;
    sendEmailVerification(dto: {
        email: string;
    }): Promise<{
        message: string;
        otp?: string;
    }>;
    verifyEmail(dto: {
        email: string;
        otp: string;
    }): Promise<{
        message: string;
    }>;
    googleAuth(): Promise<void>;
    googleAuthCallback(req: any, res: Response): Promise<void>;
}

import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UserService } from '../user/user.service';
import { OtpService } from '../otp/otp.service';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { EmailRegisterDto } from './dto/email-register.dto';
import { EmailLoginDto } from './dto/email-login.dto';
export declare class AuthService {
    private userService;
    private otpService;
    private jwtService;
    private configService;
    private twilioClient;
    constructor(userService: UserService, otpService: OtpService, jwtService: JwtService, configService: ConfigService);
    sendOtp(dto: SendOtpDto): Promise<{
        message: string;
        otp?: string;
    }>;
    getOtpForTesting(phoneNumber: string): Promise<{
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
}

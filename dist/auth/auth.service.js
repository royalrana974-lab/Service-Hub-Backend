"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const user_service_1 = require("../user/user.service");
const otp_service_1 = require("../otp/otp.service");
const email_service_1 = require("../email/email.service");
const user_schema_1 = require("../user/schemas/user.schema");
const common_2 = require("@nestjs/common");
const twilio_1 = __importDefault(require("twilio"));
let AuthService = class AuthService {
    constructor(userService, otpService, emailService, jwtService, configService) {
        this.userService = userService;
        this.otpService = otpService;
        this.emailService = emailService;
        this.jwtService = jwtService;
        this.configService = configService;
        this.twilioClient = null;
        const accountSid = this.configService.get('TWILIO_ACCOUNT_SID');
        const authToken = this.configService.get('TWILIO_AUTH_TOKEN');
        if (accountSid && authToken) {
            try {
                this.twilioClient = (0, twilio_1.default)(accountSid, authToken);
                console.log('Twilio SMS service initialized successfully');
            }
            catch (error) {
                console.error('Failed to initialize Twilio:', error);
            }
        }
        else {
            console.log('Twilio not configured - OTP will be returned in response for testing');
        }
    }
    async sendOtp(dto) {
        const code = await this.otpService.createOtp(dto.phoneNumber);
        const isDevelopment = this.configService.get('NODE_ENV') !== 'production';
        if (this.twilioClient) {
            try {
                const messagingServiceSid = this.configService.get('TWILIO_MESSAGING_SERVICE_SID');
                const twilioPhoneNumber = this.configService.get('TWILIO_PHONE_NUMBER');
                const messageOptions = {
                    body: `Your SERVICEHUB verification code is: ${code}`,
                    to: dto.phoneNumber,
                };
                if (messagingServiceSid) {
                    messageOptions.messagingServiceSid = messagingServiceSid;
                    console.log(`Using Messaging Service: ${messagingServiceSid}`);
                }
                else if (twilioPhoneNumber) {
                    messageOptions.from = twilioPhoneNumber;
                    console.log(`Using direct phone number: ${twilioPhoneNumber}`);
                }
                else {
                    throw new Error('TWILIO_MESSAGING_SERVICE_SID or TWILIO_PHONE_NUMBER must be configured');
                }
                await this.twilioClient.messages.create(messageOptions);
                console.log(`SMS sent successfully to ${dto.phoneNumber}`);
                return {
                    message: 'OTP sent successfully via SMS',
                    otp: isDevelopment ? code : undefined,
                };
            }
            catch (error) {
                console.error('Twilio SMS error:', error);
                let errorMessage = 'OTP sent successfully (SMS failed, OTP shown for testing)';
                if (error.code === 21608) {
                    errorMessage =
                        'OTP sent successfully (Recipient number not verified - Trial account restriction. Verify number in Twilio Console or upgrade account)';
                    console.error(' Tip: Verify recipient number at: https://console.twilio.com/us1/develop/phone-numbers/manage/verified');
                }
                else if (error.code === 21659) {
                    errorMessage =
                        'OTP sent successfully (Invalid sender number - check TWILIO_PHONE_NUMBER in .env)';
                }
                else if (error.code === 21266) {
                    errorMessage = 'OTP sent successfully (Sender and recipient cannot be the same number)';
                }
                return {
                    message: errorMessage,
                    otp: isDevelopment ? code : undefined,
                };
            }
        }
        else {
            console.log(`OTP for ${dto.phoneNumber}: ${code} (Twilio not configured)`);
            return {
                message: 'OTP sent successfully (Twilio not configured)',
                otp: isDevelopment ? code : undefined,
            };
        }
    }
    async getOtpForTesting(phoneNumber) {
        const isDevelopment = this.configService.get('NODE_ENV') !== 'production';
        if (!isDevelopment) {
            throw new Error('This endpoint is only available in development mode');
        }
        const otp = await this.otpService.getLatestOtp(phoneNumber);
        if (!otp) {
            return {
                otp: null,
                message: 'No active OTP found for this phone number. Please request a new OTP first.',
            };
        }
        return {
            otp,
            message: 'Latest OTP retrieved successfully',
        };
    }
    async verifyOtp(dto) {
        const isValid = await this.otpService.verifyOtp(dto.phoneNumber, dto.code);
        if (!isValid) {
            throw new common_1.UnauthorizedException('Invalid or expired OTP');
        }
        let user = await this.userService.findByPhone(dto.phoneNumber);
        if (!user) {
            user = await this.userService.createUser({
                phoneNumber: dto.phoneNumber,
                authMethod: user_schema_1.AuthMethod.PHONE,
            });
        }
        if (!user.isPhoneVerified) {
            const userId = user._id?.toString() || user.id?.toString();
            await this.userService.verifyPhone(userId);
            user.isPhoneVerified = true;
        }
        const userId = user._id?.toString() || user.id?.toString();
        const payload = { sub: userId, phoneNumber: user.phoneNumber, role: user.role };
        const access_token = this.jwtService.sign(payload);
        return {
            access_token,
            user: {
                _id: user._id || user.id,
                phoneNumber: user.phoneNumber,
                role: user.role,
                isPhoneVerified: user.isPhoneVerified,
            },
        };
    }
    async emailRegister(dto) {
        if (dto.password !== dto.confirmPassword) {
            throw new common_2.ConflictException('Password and confirm password do not match');
        }
        const existingUser = await this.userService.findByEmail(dto.email);
        if (existingUser) {
            throw new common_2.ConflictException('User with this email already exists');
        }
        const nameParts = dto.fullName.trim().split(/\s+/);
        const firstName = nameParts[0] || '';
        const lastName = nameParts.slice(1).join(' ') || '';
        const user = await this.userService.createUser({
            email: dto.email,
            password: dto.password,
            authMethod: user_schema_1.AuthMethod.EMAIL,
            firstName,
            lastName,
        });
        try {
            await this.emailService.sendRegistrationSuccessEmail(dto.email, firstName);
            console.log(`Registration success email sent to ${dto.email}`);
        }
        catch (error) {
            console.error(`Failed to send registration success email to ${dto.email}:`, error);
        }
        try {
            const emailOtp = await this.otpService.createOtp(dto.email);
            await this.emailService.sendVerificationEmail(dto.email, emailOtp, firstName);
            console.log(`Verification email sent to ${dto.email}`);
        }
        catch (error) {
            console.error(`Failed to send verification email to ${dto.email}:`, error);
        }
        const userId = user._id?.toString() || user.id?.toString();
        const payload = { sub: userId, email: user.email, role: user.role };
        const access_token = this.jwtService.sign(payload);
        return {
            access_token,
            user: {
                _id: user._id || user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
                isEmailVerified: user.isEmailVerified,
            },
        };
    }
    async sendEmailVerification(email) {
        const user = await this.userService.findByEmail(email);
        if (!user) {
            throw new common_1.UnauthorizedException('User with this email does not exist');
        }
        if (user.isEmailVerified) {
            return { message: 'Email is already verified' };
        }
        const otp = await this.otpService.createOtp(email);
        const isDevelopment = this.configService.get('NODE_ENV') !== 'production';
        try {
            await this.emailService.sendVerificationEmail(email, otp, user.firstName);
            console.log(`Verification email sent to ${email}`);
            return {
                message: 'Verification email sent successfully',
                otp: isDevelopment ? otp : undefined,
            };
        }
        catch (error) {
            console.error(`Failed to send verification email to ${email}:`, error);
            throw new common_1.UnauthorizedException('Failed to send verification email');
        }
    }
    async verifyEmail(email, otp) {
        const user = await this.userService.findByEmail(email);
        if (!user) {
            throw new common_1.UnauthorizedException('User with this email does not exist');
        }
        const isValid = await this.otpService.verifyOtp(email, otp);
        if (!isValid) {
            throw new common_1.UnauthorizedException('Invalid or expired OTP');
        }
        const userId = user._id?.toString() || user.id?.toString();
        await this.userService.verifyEmail(userId);
        return { message: 'Email verified successfully' };
    }
    async emailLogin(dto) {
        const user = await this.userService.findByEmail(dto.email);
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        if (!user.password) {
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        const isPasswordValid = await this.userService.comparePassword(user, dto.password);
        if (!isPasswordValid) {
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        const userId = user._id?.toString() || user.id?.toString();
        const payload = { sub: userId, email: user.email, role: user.role };
        const access_token = this.jwtService.sign(payload);
        return {
            access_token,
            user: {
                _id: user._id || user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
                isEmailVerified: user.isEmailVerified,
            },
        };
    }
    async googleLogin(googleUser) {
        if (!googleUser || !googleUser.email) {
            throw new common_1.UnauthorizedException('Invalid Google authentication data');
        }
        let user = await this.userService.findByEmail(googleUser.email);
        if (!user) {
            user = await this.userService.createUser({
                email: googleUser.email,
                firstName: googleUser.firstName,
                lastName: googleUser.lastName,
                profilePicture: googleUser.picture,
                authMethod: user_schema_1.AuthMethod.GOOGLE,
            });
        }
        else {
            if (user.authMethod !== user_schema_1.AuthMethod.GOOGLE) {
                const userId = user._id?.toString() || user.id?.toString();
                await this.userService.updateUser(userId, {
                    authMethod: user_schema_1.AuthMethod.GOOGLE,
                    isEmailVerified: true,
                });
                user.authMethod = user_schema_1.AuthMethod.GOOGLE;
                user.isEmailVerified = true;
            }
        }
        const userId = user._id?.toString() || user.id?.toString();
        const payload = { sub: userId, email: user.email, role: user.role };
        const access_token = this.jwtService.sign(payload);
        return {
            access_token,
            user: {
                _id: user._id || user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
                isEmailVerified: user.isEmailVerified,
            },
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [user_service_1.UserService,
        otp_service_1.OtpService,
        email_service_1.EmailService,
        jwt_1.JwtService,
        config_1.ConfigService])
], AuthService);
//# sourceMappingURL=auth.service.js.map
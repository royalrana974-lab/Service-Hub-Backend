import { Model, Types } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import { UserDocument, UserRole } from '../user/schemas/user.schema';
import { CategoryDocument } from '../categories/schemas/category.schema';
import { ProviderRegistration, ProviderRegistrationDocument, ProviderStatus } from './schemas/provider-registration.schema';
import { BookingDocument } from '../bookings/schemas/booking.schema';
import { ServiceDocument } from '../services/schemas/service.schema';
import { Step1ProviderInfoDto } from './dto/step1-provider-info.dto';
import { Step2BusinessInfoDto } from './dto/step2-business-info.dto';
import { Step3DocumentsDto } from './dto/step3-documents.dto';
import { EmailService } from '../email/email.service';
export declare class ProviderRegistrationService {
    private providerRegistrationModel;
    private userModel;
    private categoryModel;
    private bookingModel;
    private serviceModel;
    private jwtService;
    private emailService;
    constructor(providerRegistrationModel: Model<ProviderRegistrationDocument>, userModel: Model<UserDocument>, categoryModel: Model<CategoryDocument>, bookingModel: Model<BookingDocument>, serviceModel: Model<ServiceDocument>, jwtService: JwtService, emailService: EmailService);
    step1ProviderInfo(dto: Step1ProviderInfoDto): Promise<{
        user: {
            _id: Types.ObjectId;
            email: string;
            firstName: string;
            lastName: string;
            phoneNumber: string;
            role: UserRole;
        };
        provider: {
            _id: Types.ObjectId;
            currentStep: number;
        };
        token: string;
    }>;
    loginProvider(email: string, password: string): Promise<{
        user: {
            _id: Types.ObjectId;
            email: string;
            firstName: string;
            lastName: string;
            phoneNumber: string;
            role: UserRole.PROVIDER;
        };
        provider: {
            _id: Types.ObjectId;
            currentStep: number;
            status: ProviderStatus;
        };
        token: string;
    }>;
    step2BusinessInfo(userId: string, dto: Step2BusinessInfoDto): Promise<import("mongoose").Document<unknown, {}, ProviderRegistrationDocument, {}, {}> & ProviderRegistration & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }>;
    step3Documents(userId: string, dto: Step3DocumentsDto): Promise<import("mongoose").Document<unknown, {}, ProviderRegistrationDocument, {}, {}> & ProviderRegistration & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }>;
    getProviderRegistrationByUserId(userId: string): Promise<import("mongoose").FlattenMaps<ProviderRegistrationDocument> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }>;
    getProvidersByCategory(categoryId: string): Promise<{
        _id: Types.ObjectId;
        userId: Types.ObjectId;
        businessName: string;
        address: string;
        yearsOfExperience: string;
        email: string;
        phoneNumber: string;
        firstName: string;
        lastName: string;
        selectedServices: Types.ObjectId[];
        rating: number;
        jobsDone: number;
        distance: any;
    }[]>;
    getAllProviders(): Promise<{
        _id: any;
        userId: any;
        businessName: any;
        address: any;
        yearsOfExperience: any;
        email: any;
        phoneNumber: any;
        firstName: any;
        lastName: any;
        selectedServices: any;
        status: any;
        rating: number;
        jobsDone: number;
        createdAt: any;
        updatedAt: any;
        rejectionReason: any;
    }[]>;
    updateProviderStatus(providerId: string, status: ProviderStatus, rejectionReason?: string): Promise<import("mongoose").FlattenMaps<ProviderRegistrationDocument> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }>;
    updateProvider(providerId: string, updateData: Partial<ProviderRegistration>): Promise<import("mongoose").FlattenMaps<ProviderRegistrationDocument> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }>;
}

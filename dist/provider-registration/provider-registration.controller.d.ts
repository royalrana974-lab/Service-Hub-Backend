import { ProviderRegistrationService } from './provider-registration.service';
import { Step1ProviderInfoDto } from './dto/step1-provider-info.dto';
import { Step2BusinessInfoDto } from './dto/step2-business-info.dto';
import { Step3DocumentsDto } from './dto/step3-documents.dto';
import { Step1ProviderLoginDto } from './dto/step1-provider-login.dto';
export declare class ProviderRegistrationController {
    private readonly providerRegistrationService;
    constructor(providerRegistrationService: ProviderRegistrationService);
    step1ProviderInfo(dto: Step1ProviderInfoDto): Promise<{
        user: {
            _id: import("mongoose").Types.ObjectId;
            email: string;
            firstName: string;
            lastName: string;
            phoneNumber: string;
            role: import("../user/schemas/user.schema").UserRole;
        };
        provider: {
            _id: import("mongoose").Types.ObjectId;
            currentStep: number;
        };
        token: string;
    }>;
    login(dto: Step1ProviderLoginDto): Promise<{
        user: {
            _id: import("mongoose").Types.ObjectId;
            email: string;
            firstName: string;
            lastName: string;
            phoneNumber: string;
            role: import("../user/schemas/user.schema").UserRole.PROVIDER;
        };
        provider: {
            _id: import("mongoose").Types.ObjectId;
            currentStep: number;
            status: import("./schemas/provider-registration.schema").ProviderStatus;
        };
        token: string;
    }>;
    step2BusinessInfo(dto: Step2BusinessInfoDto, req: any): Promise<import("mongoose").Document<unknown, {}, import("./schemas/provider-registration.schema").ProviderRegistrationDocument, {}, {}> & import("./schemas/provider-registration.schema").ProviderRegistration & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    step3Documents(dto: Step3DocumentsDto, req: any): Promise<import("mongoose").Document<unknown, {}, import("./schemas/provider-registration.schema").ProviderRegistrationDocument, {}, {}> & import("./schemas/provider-registration.schema").ProviderRegistration & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    getCurrentProvider(req: any): Promise<import("mongoose").FlattenMaps<import("./schemas/provider-registration.schema").ProviderRegistrationDocument> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    getProvidersByCategory(categoryId: string): Promise<{
        _id: import("mongoose").Types.ObjectId;
        userId: import("mongoose").Types.ObjectId;
        businessName: string;
        address: string;
        yearsOfExperience: string;
        email: string;
        phoneNumber: string;
        firstName: string;
        lastName: string;
        selectedServices: import("mongoose").Types.ObjectId[];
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
    updateProviderStatus(providerId: string, body: {
        status: string;
        rejectionReason?: string;
    }): Promise<import("mongoose").FlattenMaps<import("./schemas/provider-registration.schema").ProviderRegistrationDocument> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    updateProvider(providerId: string, updateData: {
        businessName?: string;
        email?: string;
        phoneNumber?: string;
        firstName?: string;
        lastName?: string;
        address?: string;
        yearsOfExperience?: string;
    }): Promise<import("mongoose").FlattenMaps<import("./schemas/provider-registration.schema").ProviderRegistrationDocument> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
}

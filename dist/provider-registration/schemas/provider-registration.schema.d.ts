import { Document, Types } from 'mongoose';
export type ProviderRegistrationDocument = ProviderRegistration & Document;
export declare enum ProviderStatus {
    INCOMPLETE = "INCOMPLETE",
    PENDING = "PENDING",
    APPROVED = "APPROVED",
    REJECTED = "REJECTED"
}
export declare class ProviderRegistration {
    userId: Types.ObjectId;
    email?: string;
    phoneNumber?: string;
    firstName?: string;
    lastName?: string;
    businessName?: string;
    address?: string;
    yearsOfExperience?: string;
    selectedServices?: Types.ObjectId[];
    documents?: {
        idProof?: string;
        businessLicense?: string;
        taxId?: string;
        otherDocuments?: string[];
    };
    status: ProviderStatus;
    currentStep?: number;
    rejectionReason?: string;
}
export declare const ProviderRegistrationSchema: import("mongoose").Schema<ProviderRegistration, import("mongoose").Model<ProviderRegistration, any, any, any, Document<unknown, any, ProviderRegistration, any, {}> & ProviderRegistration & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, ProviderRegistration, Document<unknown, {}, import("mongoose").FlatRecord<ProviderRegistration>, {}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & import("mongoose").FlatRecord<ProviderRegistration> & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>;

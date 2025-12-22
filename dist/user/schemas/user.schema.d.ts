import { Document } from 'mongoose';
export declare enum UserRole {
    CUSTOMER = "customer",
    PROVIDER = "provider",
    ADMIN = "admin"
}
export declare enum AuthMethod {
    PHONE = "phone",
    EMAIL = "email",
    GOOGLE = "google"
}
export type UserDocument = User & Document;
export declare class User {
    phoneNumber?: string;
    email?: string;
    password?: string;
    isPhoneVerified: boolean;
    isEmailVerified: boolean;
    role: UserRole;
    authMethod?: AuthMethod;
    firstName?: string;
    lastName?: string;
    profilePicture?: string;
    createdAt?: Date;
    updatedAt?: Date;
}
export declare const UserSchema: import("mongoose").Schema<User, import("mongoose").Model<User, any, any, any, Document<unknown, any, User, any, {}> & User & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, User, Document<unknown, {}, import("mongoose").FlatRecord<User>, {}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & import("mongoose").FlatRecord<User> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;

import { Model } from 'mongoose';
import { User, UserDocument, UserRole } from './schemas/user.schema';
export declare class UserService {
    private userModel;
    constructor(userModel: Model<UserDocument>);
    findByPhone(phoneNumber: string): Promise<UserDocument | null>;
    findByEmail(email: string): Promise<UserDocument | null>;
    findById(id: string): Promise<UserDocument | null>;
    createUser(data: {
        phoneNumber?: string;
        email?: string;
        password?: string;
        authMethod: string;
        firstName?: string;
        lastName?: string;
        profilePicture?: string;
    }): Promise<UserDocument>;
    updateUser(id: string, updates: Partial<User>): Promise<UserDocument | null>;
    verifyPhone(id: string): Promise<UserDocument | null>;
    verifyEmail(id: string): Promise<UserDocument | null>;
    updateRole(id: string, role: UserRole): Promise<UserDocument | null>;
    comparePassword(user: UserDocument, password: string): Promise<boolean>;
}

import { Document, Types } from 'mongoose';
export type ConversationDocument = Conversation & Document;
export declare class Conversation {
    customerId: Types.ObjectId;
    providerId: Types.ObjectId;
    serviceId?: Types.ObjectId;
    bookingId?: Types.ObjectId;
    lastMessageAt: Date;
    isProviderOnline: boolean;
    isCustomerOnline: boolean;
    unreadCountCustomer: number;
    unreadCountProvider: number;
    customerMessages: Array<{
        _id: Types.ObjectId;
        content: string;
        messageType: string;
        isRead: boolean;
        readAt?: Date;
        isAutoReply: boolean;
        createdAt: Date;
    }>;
    providerMessages: Array<{
        _id: Types.ObjectId;
        content: string;
        messageType: string;
        isRead: boolean;
        readAt?: Date;
        isAutoReply: boolean;
        createdAt: Date;
    }>;
}
export declare const ConversationSchema: import("mongoose").Schema<Conversation, import("mongoose").Model<Conversation, any, any, any, Document<unknown, any, Conversation, any, {}> & Conversation & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Conversation, Document<unknown, {}, import("mongoose").FlatRecord<Conversation>, {}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & import("mongoose").FlatRecord<Conversation> & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>;

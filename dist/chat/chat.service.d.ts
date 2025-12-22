import { Model, Types } from 'mongoose';
import { Conversation, ConversationDocument } from './schemas/conversation.schema';
import { MessageSenderType, MessageType } from './schemas/message.schema';
import { UserDocument } from '../user/schemas/user.schema';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { SendMessageDto } from './dto/send-message.dto';
export declare class ChatService {
    private conversationModel;
    private userModel;
    constructor(conversationModel: Model<ConversationDocument>, userModel: Model<UserDocument>);
    createOrGetConversation(userId: string, dto: CreateConversationDto): Promise<Omit<import("mongoose").Document<unknown, {}, ConversationDocument, {}, {}> & Conversation & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, never>>;
    sendMessage(userId: string, userRole: string, dto: SendMessageDto): Promise<{
        conversationId: string;
        senderId: {
            _id: string;
            firstName: string;
            lastName: string;
            email: string;
        };
        senderType: MessageSenderType;
        _id: Types.ObjectId;
        content: string;
        messageType: MessageType;
        isRead: boolean;
        isAutoReply: boolean;
        createdAt: Date;
    }>;
    sendAutoReply(conversationId: string, providerId: string): Promise<any>;
    getConversations(userId: string, userRole: string): Promise<(import("mongoose").Document<unknown, {}, ConversationDocument, {}, {}> & Conversation & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    })[]>;
    getMessages(conversationId: string, userId: string, page?: number, limit?: number): Promise<any[]>;
    updateOnlineStatus(userId: string, userRole: string, isOnline: boolean): Promise<void>;
    getConversationById(conversationId: string, userId: string): Promise<import("mongoose").Document<unknown, {}, ConversationDocument, {}, {}> & Conversation & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }>;
}

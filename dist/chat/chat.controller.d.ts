import { ChatService } from './chat.service';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { SendMessageDto } from './dto/send-message.dto';
export declare class ChatController {
    private readonly chatService;
    constructor(chatService: ChatService);
    private checkNotAdmin;
    createConversation(req: any, dto: CreateConversationDto): Promise<Omit<import("mongoose").Document<unknown, {}, import("./schemas/conversation.schema").ConversationDocument, {}, {}> & import("./schemas/conversation.schema").Conversation & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, never>>;
    getConversations(req: any): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/conversation.schema").ConversationDocument, {}, {}> & import("./schemas/conversation.schema").Conversation & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    })[]>;
    getConversation(req: any, id: string): Promise<import("mongoose").Document<unknown, {}, import("./schemas/conversation.schema").ConversationDocument, {}, {}> & import("./schemas/conversation.schema").Conversation & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    getMessages(req: any, id: string, page?: string, limit?: string): Promise<any[]>;
    sendMessage(req: any, dto: SendMessageDto): Promise<{
        conversationId: string;
        senderId: {
            _id: string;
            firstName: string;
            lastName: string;
            email: string;
        };
        senderType: import("./schemas/message.schema").MessageSenderType;
        _id: import("mongoose").Types.ObjectId;
        content: string;
        messageType: import("./schemas/message.schema").MessageType;
        isRead: boolean;
        isAutoReply: boolean;
        createdAt: Date;
    }>;
}

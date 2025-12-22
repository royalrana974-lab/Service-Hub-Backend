import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { ChatService } from './chat.service';
import { UserService } from '../user/user.service';
import { SendMessageDto } from './dto/send-message.dto';
interface AuthenticatedSocket extends Socket {
    userId?: string;
    userRole?: string;
}
export declare class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
    private chatService;
    private jwtService;
    private configService;
    private userService;
    server: Server;
    private readonly logger;
    private connectedUsers;
    constructor(chatService: ChatService, jwtService: JwtService, configService: ConfigService, userService: UserService);
    handleConnection(client: AuthenticatedSocket): Promise<void>;
    handleDisconnect(client: AuthenticatedSocket): Promise<void>;
    handleSendMessage(data: SendMessageDto, client: AuthenticatedSocket): Promise<{
        success: boolean;
        message: {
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
        };
        error?: undefined;
    } | {
        error: any;
        success?: undefined;
        message?: undefined;
    }>;
    handleTyping(data: {
        conversationId: string;
        isTyping: boolean;
    }, client: AuthenticatedSocket): Promise<void>;
    handleJoinConversation(data: {
        conversationId: string;
    }, client: AuthenticatedSocket): Promise<void>;
    handleLeaveConversation(data: {
        conversationId: string;
    }, client: AuthenticatedSocket): Promise<void>;
}
export {};

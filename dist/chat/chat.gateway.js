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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var ChatGateway_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const chat_service_1 = require("./chat.service");
const user_service_1 = require("../user/user.service");
const send_message_dto_1 = require("./dto/send-message.dto");
let ChatGateway = ChatGateway_1 = class ChatGateway {
    constructor(chatService, jwtService, configService, userService) {
        this.chatService = chatService;
        this.jwtService = jwtService;
        this.configService = configService;
        this.userService = userService;
        this.logger = new common_1.Logger(ChatGateway_1.name);
        this.connectedUsers = new Map();
    }
    async handleConnection(client) {
        try {
            const token = client.handshake.auth?.token || client.handshake.query?.token;
            if (!token) {
                this.logger.warn(`Connection rejected: No token provided`);
                client.disconnect();
                return;
            }
            const payload = this.jwtService.verify(token, {
                secret: this.configService.get('JWT_SECRET') || 'your-secret-key',
            });
            const user = await this.userService.findById(payload.sub);
            if (!user) {
                this.logger.warn(`Connection rejected: User not found`);
                client.disconnect();
                return;
            }
            if (user.role?.toLowerCase() === 'admin') {
                this.logger.warn(`Connection rejected: Admin users cannot use chat functionality`);
                client.disconnect();
                return;
            }
            client.userId = user._id.toString();
            client.userRole = user.role;
            this.connectedUsers.set(user._id.toString(), client.id);
            await this.chatService.updateOnlineStatus(user._id.toString(), user.role, true);
            client.join(`user:${user._id.toString()}`);
            if (user.role === 'provider') {
                client.join('providers');
            }
            else if (user.role === 'customer') {
                client.join('customers');
            }
            this.logger.log(`User connected: ${user._id} (${user.role})`);
            this.server.emit('user-online', {
                userId: user._id.toString(),
                role: user.role,
            });
        }
        catch (error) {
            this.logger.error(`Connection error: ${error.message}`);
            client.disconnect();
        }
    }
    async handleDisconnect(client) {
        if (client.userId) {
            this.connectedUsers.delete(client.userId);
            await this.chatService.updateOnlineStatus(client.userId, client.userRole || 'customer', false);
            this.logger.log(`User disconnected: ${client.userId}`);
            this.server.emit('user-offline', {
                userId: client.userId,
                role: client.userRole,
            });
        }
    }
    async handleSendMessage(data, client) {
        if (!client.userId) {
            return { error: 'Unauthorized' };
        }
        try {
            const message = await this.chatService.sendMessage(client.userId, client.userRole || 'customer', data);
            const populatedMessage = message;
            const conversation = await this.chatService.getConversationById(data.conversationId, client.userId);
            const customerId = typeof conversation.customerId === 'object' && conversation.customerId?._id
                ? conversation.customerId._id.toString()
                : conversation.customerId.toString();
            const providerId = typeof conversation.providerId === 'object' && conversation.providerId?._id
                ? conversation.providerId._id.toString()
                : conversation.providerId.toString();
            const recipientId = customerId === client.userId ? providerId : customerId;
            const messageData = populatedMessage;
            const conversationIdStr = String(data.conversationId);
            this.logger.log(`Sending message from ${client.userId} to ${recipientId} in conversation ${conversationIdStr}`);
            this.server.to(`user:${recipientId}`).emit('new-message', {
                conversationId: conversationIdStr,
                message: {
                    ...messageData,
                    conversationId: conversationIdStr,
                },
            });
            client.emit('message-sent', {
                conversationId: conversationIdStr,
                message: {
                    ...messageData,
                    conversationId: conversationIdStr,
                },
            });
            this.server.to(`user:${customerId}`).emit('conversation-updated', {
                conversationId: data.conversationId,
            });
            this.server.to(`user:${providerId}`).emit('conversation-updated', {
                conversationId: data.conversationId,
            });
            return { success: true, message };
        }
        catch (error) {
            this.logger.error(`Error sending message: ${error.message}`);
            return { error: error.message };
        }
    }
    async handleTyping(data, client) {
        if (!client.userId) {
            return;
        }
        try {
            const conversation = await this.chatService.getConversationById(data.conversationId, client.userId);
            const recipientId = conversation.customerId.toString() === client.userId
                ? conversation.providerId.toString()
                : conversation.customerId.toString();
            this.server.to(`user:${recipientId}`).emit('user-typing', {
                conversationId: data.conversationId,
                userId: client.userId,
                isTyping: data.isTyping,
            });
        }
        catch (error) {
            this.logger.error(`Error handling typing: ${error.message}`);
        }
    }
    async handleJoinConversation(data, client) {
        if (!client.userId) {
            return;
        }
        const roomName = `conversation:${data.conversationId}`;
        if (client.rooms.has(roomName)) {
            return;
        }
        try {
            const conversation = await this.chatService.getConversationById(data.conversationId, client.userId);
            client.join(roomName);
            this.logger.log(`User ${client.userId} joined conversation ${data.conversationId}`);
        }
        catch (error) {
            this.logger.error(`Error joining conversation: ${error.message}`);
        }
    }
    async handleLeaveConversation(data, client) {
        client.leave(`conversation:${data.conversationId}`);
        this.logger.log(`User ${client.userId} left conversation ${data.conversationId}`);
    }
};
exports.ChatGateway = ChatGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], ChatGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('send-message'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [send_message_dto_1.SendMessageDto, Object]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "handleSendMessage", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('typing'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "handleTyping", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('join-conversation'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "handleJoinConversation", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('leave-conversation'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "handleLeaveConversation", null);
exports.ChatGateway = ChatGateway = ChatGateway_1 = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: {
            origin: '*',
            credentials: true,
        },
        namespace: '/chat',
    }),
    __metadata("design:paramtypes", [chat_service_1.ChatService,
        jwt_1.JwtService,
        config_1.ConfigService,
        user_service_1.UserService])
], ChatGateway);
//# sourceMappingURL=chat.gateway.js.map
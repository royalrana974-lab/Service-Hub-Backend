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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const conversation_schema_1 = require("./schemas/conversation.schema");
const message_schema_1 = require("./schemas/message.schema");
const user_schema_1 = require("../user/schemas/user.schema");
let ChatService = class ChatService {
    constructor(conversationModel, userModel) {
        this.conversationModel = conversationModel;
        this.userModel = userModel;
    }
    async createOrGetConversation(userId, dto) {
        const customerId = new mongoose_2.Types.ObjectId(userId);
        const providerId = new mongoose_2.Types.ObjectId(dto.providerId);
        const provider = await this.userModel.findById(providerId).exec();
        if (!provider) {
            throw new common_1.NotFoundException('Provider not found');
        }
        if (customerId.toString() === providerId.toString()) {
            throw new common_1.ForbiddenException('Cannot create conversation with yourself');
        }
        let conversation = await this.conversationModel
            .findOne({
            customerId: customerId,
            providerId: providerId,
        })
            .exec();
        if (!conversation) {
            conversation = new this.conversationModel({
                customerId: customerId,
                providerId: providerId,
                serviceId: dto.serviceId ? new mongoose_2.Types.ObjectId(dto.serviceId) : undefined,
                bookingId: dto.bookingId ? new mongoose_2.Types.ObjectId(dto.bookingId) : undefined,
            });
            await conversation.save();
            console.log(`[ChatService] Created new conversation ${conversation._id} between customer ${customerId} and provider ${providerId}`);
        }
        else {
            console.log(`[ChatService] Found existing conversation ${conversation._id} between customer ${customerId} and provider ${providerId}`);
        }
        return conversation.populate(['customerId', 'providerId', 'serviceId', 'bookingId']);
    }
    async sendMessage(userId, userRole, dto) {
        const conversation = await this.conversationModel.findById(dto.conversationId).exec();
        if (!conversation) {
            throw new common_1.NotFoundException('Conversation not found');
        }
        const customerIdStr = conversation.customerId.toString();
        const providerIdStr = conversation.providerId.toString();
        const isCustomer = customerIdStr === userId;
        const isProvider = providerIdStr === userId;
        if (!isCustomer && !isProvider) {
            throw new common_1.ForbiddenException('You are not part of this conversation');
        }
        const messageData = {
            _id: new mongoose_2.Types.ObjectId(),
            content: dto.content,
            messageType: dto.messageType || message_schema_1.MessageType.TEXT,
            isRead: false,
            isAutoReply: false,
            createdAt: new Date(),
        };
        if (isCustomer) {
            if (!conversation.customerMessages) {
                conversation.customerMessages = [];
            }
            conversation.customerMessages.push(messageData);
            conversation.unreadCountProvider += 1;
        }
        else {
            if (!conversation.providerMessages) {
                conversation.providerMessages = [];
            }
            conversation.providerMessages.push(messageData);
            conversation.unreadCountCustomer += 1;
        }
        conversation.lastMessageAt = new Date();
        await conversation.save();
        console.log(`Message saved in ${isCustomer ? 'customerMessages' : 'providerMessages'} array in conversation ${conversation._id} from user ${userId}`);
        const user = await this.userModel.findById(userId).exec();
        return {
            ...messageData,
            conversationId: conversation._id.toString(),
            senderId: user ? {
                _id: user._id.toString(),
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
            } : undefined,
            senderType: isCustomer ? message_schema_1.MessageSenderType.CUSTOMER : message_schema_1.MessageSenderType.PROVIDER,
        };
    }
    async sendAutoReply(conversationId, providerId) {
        return null;
    }
    async getConversations(userId, userRole) {
        let userIdObjectId;
        try {
            userIdObjectId = new mongoose_2.Types.ObjectId(userId);
        }
        catch (error) {
            console.error(`[ChatService] Invalid userId format: ${userId}`);
            throw new Error('Invalid user ID format');
        }
        let query;
        if (userRole === 'provider') {
            query = { providerId: userIdObjectId };
        }
        else if (userRole === 'customer') {
            query = { customerId: userIdObjectId };
        }
        else {
            query = {
                $or: [
                    { customerId: userIdObjectId },
                    { providerId: userIdObjectId }
                ]
            };
        }
        console.log(`[ChatService] Fetching conversations for user ${userId} (role: ${userRole})`);
        const conversations = await this.conversationModel
            .find(query)
            .populate(['customerId', 'providerId', 'serviceId', 'bookingId'])
            .sort({ lastMessageAt: -1 })
            .exec();
        console.log(`[ChatService] Found ${conversations.length} conversations for user ${userId}`);
        const filteredConversations = conversations.filter((conv) => {
            let convCustomerId;
            let convProviderId;
            const customerIdValue = conv.customerId;
            const providerIdValue = conv.providerId;
            if (customerIdValue instanceof mongoose_2.Types.ObjectId) {
                convCustomerId = customerIdValue.toString();
            }
            else if (customerIdValue && typeof customerIdValue === 'object' && '_id' in customerIdValue) {
                convCustomerId = String(customerIdValue._id);
            }
            else {
                convCustomerId = String(customerIdValue);
            }
            if (providerIdValue instanceof mongoose_2.Types.ObjectId) {
                convProviderId = providerIdValue.toString();
            }
            else if (providerIdValue && typeof providerIdValue === 'object' && '_id' in providerIdValue) {
                convProviderId = String(providerIdValue._id);
            }
            else {
                convProviderId = String(providerIdValue);
            }
            const userIdStr = userIdObjectId.toString();
            const isCustomer = convCustomerId === userIdStr;
            const isProvider = convProviderId === userIdStr;
            if (!isCustomer && !isProvider) {
                console.warn(`[ChatService] Security: Filtered out conversation ${conv._id} - user ${userIdStr} is not part of it (customer: ${convCustomerId}, provider: ${convProviderId})`);
                return false;
            }
            return true;
        });
        console.log(`[ChatService] Returning ${filteredConversations.length} conversations after security filter`);
        return filteredConversations;
    }
    async getMessages(conversationId, userId, page = 1, limit = 50) {
        const conversation = await this.conversationModel.findById(conversationId).exec();
        if (!conversation) {
            throw new common_1.NotFoundException('Conversation not found');
        }
        const customerIdStr = conversation.customerId.toString();
        const providerIdStr = conversation.providerId.toString();
        const isCustomer = customerIdStr === userId;
        const isProvider = providerIdStr === userId;
        if (!isCustomer && !isProvider) {
            throw new common_1.ForbiddenException('You are not part of this conversation');
        }
        const customer = await this.userModel.findById(conversation.customerId).exec();
        const provider = await this.userModel.findById(conversation.providerId).exec();
        const allMessages = [];
        if (conversation.customerMessages && conversation.customerMessages.length > 0) {
            conversation.customerMessages.forEach(msg => {
                allMessages.push({
                    _id: msg._id.toString(),
                    conversationId: conversationId,
                    senderId: customer ? {
                        _id: customer._id.toString(),
                        firstName: customer.firstName,
                        lastName: customer.lastName,
                        email: customer.email,
                    } : undefined,
                    senderType: message_schema_1.MessageSenderType.CUSTOMER,
                    content: msg.content,
                    messageType: msg.messageType,
                    isRead: msg.isRead,
                    readAt: msg.readAt,
                    isAutoReply: msg.isAutoReply || false,
                    createdAt: msg.createdAt,
                });
            });
        }
        if (conversation.providerMessages && conversation.providerMessages.length > 0) {
            conversation.providerMessages.forEach(msg => {
                allMessages.push({
                    _id: msg._id.toString(),
                    conversationId: conversationId,
                    senderId: provider ? {
                        _id: provider._id.toString(),
                        firstName: provider.firstName,
                        lastName: provider.lastName,
                        email: provider.email,
                    } : undefined,
                    senderType: message_schema_1.MessageSenderType.PROVIDER,
                    content: msg.content,
                    messageType: msg.messageType,
                    isRead: msg.isRead,
                    readAt: msg.readAt,
                    isAutoReply: msg.isAutoReply || false,
                    createdAt: msg.createdAt,
                });
            });
        }
        allMessages.sort((a, b) => {
            const timeA = new Date(a.createdAt).getTime();
            const timeB = new Date(b.createdAt).getTime();
            return timeA - timeB;
        });
        let hasUnread = false;
        allMessages.forEach(msg => {
            const isFromOther = (isCustomer && msg.senderType === message_schema_1.MessageSenderType.PROVIDER) ||
                (isProvider && msg.senderType === message_schema_1.MessageSenderType.CUSTOMER);
            if (isFromOther && !msg.isRead) {
                hasUnread = true;
                msg.isRead = true;
                msg.readAt = new Date();
            }
        });
        if (hasUnread) {
            if (isProvider && conversation.customerMessages) {
                conversation.customerMessages.forEach(msg => {
                    if (!msg.isRead) {
                        msg.isRead = true;
                        msg.readAt = new Date();
                    }
                });
            }
            if (isCustomer && conversation.providerMessages) {
                conversation.providerMessages.forEach(msg => {
                    if (!msg.isRead) {
                        msg.isRead = true;
                        msg.readAt = new Date();
                    }
                });
            }
            if (isCustomer) {
                conversation.unreadCountCustomer = 0;
            }
            else {
                conversation.unreadCountProvider = 0;
            }
            await conversation.save();
        }
        const skip = (page - 1) * limit;
        const paginatedMessages = allMessages.slice(skip, skip + limit);
        return paginatedMessages;
    }
    async updateOnlineStatus(userId, userRole, isOnline) {
        const field = userRole === 'provider' ? 'isProviderOnline' : 'isCustomerOnline';
        await this.conversationModel.updateMany(userRole === 'provider'
            ? { providerId: userId }
            : { customerId: userId }, { [field]: isOnline }).exec();
    }
    async getConversationById(conversationId, userId) {
        const conversation = await this.conversationModel
            .findById(conversationId)
            .populate(['customerId', 'providerId', 'serviceId', 'bookingId'])
            .exec();
        if (!conversation) {
            throw new common_1.NotFoundException('Conversation not found');
        }
        const customerIdStr = typeof conversation.customerId === 'object' && conversation.customerId?._id
            ? conversation.customerId._id.toString()
            : conversation.customerId.toString();
        const providerIdStr = typeof conversation.providerId === 'object' && conversation.providerId?._id
            ? conversation.providerId._id.toString()
            : conversation.providerId.toString();
        const isCustomer = customerIdStr === userId;
        const isProvider = providerIdStr === userId;
        if (!isCustomer && !isProvider) {
            throw new common_1.ForbiddenException(`You are not part of this conversation. User: ${userId}, Customer: ${customerIdStr}, Provider: ${providerIdStr}`);
        }
        return conversation;
    }
};
exports.ChatService = ChatService;
exports.ChatService = ChatService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(conversation_schema_1.Conversation.name)),
    __param(1, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model])
], ChatService);
//# sourceMappingURL=chat.service.js.map
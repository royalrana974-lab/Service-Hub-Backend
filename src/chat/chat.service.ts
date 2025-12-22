/**
 * Chat Service
 * Handles chat business logic including auto-reply functionality
 * Messages are stored as arrays (customerMessages and providerMessages) within the conversation document
 */
import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Conversation, ConversationDocument } from './schemas/conversation.schema';
import { MessageSenderType, MessageType } from './schemas/message.schema';
import { User, UserDocument } from '../user/schemas/user.schema';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { SendMessageDto } from './dto/send-message.dto';

@Injectable()
export class ChatService {
  constructor(
    @InjectModel(Conversation.name) private conversationModel: Model<ConversationDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  /**
   * Create or get existing conversation between customer and provider
   * Ensures the userId is the customer (not provider) for security
   */
  async createOrGetConversation(userId: string, dto: CreateConversationDto) {
    // Convert to ObjectId for proper querying
    const customerId = new Types.ObjectId(userId);
    const providerId = new Types.ObjectId(dto.providerId);
    
    // Verify provider exists and is actually a provider
    const provider = await this.userModel.findById(providerId).exec();
    if (!provider) {
      throw new NotFoundException('Provider not found');
    }
    
    // Security check: ensure the user creating the conversation is not the provider
    // (customers create conversations with providers, not the other way around)
    if (customerId.toString() === providerId.toString()) {
      throw new ForbiddenException('Cannot create conversation with yourself');
    }

    // Check if conversation already exists
    let conversation = await this.conversationModel
      .findOne({
        customerId: customerId,
        providerId: providerId,
      })
      .exec();

    if (!conversation) {
      // Create new conversation with proper ObjectIds
      conversation = new this.conversationModel({
        customerId: customerId,
        providerId: providerId,
        serviceId: dto.serviceId ? new Types.ObjectId(dto.serviceId) : undefined,
        bookingId: dto.bookingId ? new Types.ObjectId(dto.bookingId) : undefined,
      });
      await conversation.save();
      console.log(`[ChatService] Created new conversation ${conversation._id} between customer ${customerId} and provider ${providerId}`);
    } else {
      console.log(`[ChatService] Found existing conversation ${conversation._id} between customer ${customerId} and provider ${providerId}`);
    }

    return conversation.populate(['customerId', 'providerId', 'serviceId', 'bookingId']);
  }

  /**
   * Send a message in a conversation
   * Messages are stored in arrays within the conversation document
   */
  async sendMessage(userId: string, userRole: string, dto: SendMessageDto) {
    const conversation = await this.conversationModel.findById(dto.conversationId).exec();
    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    // Extract customer and provider IDs for comparison
    const customerIdStr = conversation.customerId.toString();
    const providerIdStr = conversation.providerId.toString();

    // Verify user is part of this conversation
    const isCustomer = customerIdStr === userId;
    const isProvider = providerIdStr === userId;

    if (!isCustomer && !isProvider) {
      throw new ForbiddenException('You are not part of this conversation');
    }

    // Create message object
    const messageData = {
      _id: new Types.ObjectId(),
      content: dto.content,
      messageType: dto.messageType || MessageType.TEXT,
      isRead: false,
      isAutoReply: false,
      createdAt: new Date(),
    };

    // Add message to appropriate array based on sender type
    if (isCustomer) {
      if (!conversation.customerMessages) {
        conversation.customerMessages = [];
      }
      conversation.customerMessages.push(messageData);
      conversation.unreadCountProvider += 1;
    } else {
      if (!conversation.providerMessages) {
        conversation.providerMessages = [];
      }
      conversation.providerMessages.push(messageData);
      conversation.unreadCountCustomer += 1;
    }

    // Update conversation last message time
    conversation.lastMessageAt = new Date();
    
    // Save conversation with new message
    await conversation.save();
    
    // Log for debugging
    console.log(`Message saved in ${isCustomer ? 'customerMessages' : 'providerMessages'} array in conversation ${conversation._id} from user ${userId}`);

    // Return message with sender info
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
      senderType: isCustomer ? MessageSenderType.CUSTOMER : MessageSenderType.PROVIDER,
    };
  }

  /**
   * Send auto-reply message from provider
   * Auto-reply functionality has been removed
   */
  async sendAutoReply(conversationId: string, providerId: string) {
    // Auto-reply functionality removed - return null
    return null;
  }

  /**
   * Get all conversations for a user
   * Only returns conversations where the user is either the customer or provider
   */
  async getConversations(userId: string, userRole: string) {
    // Convert userId to ObjectId for proper MongoDB querying
    let userIdObjectId: Types.ObjectId;
    try {
      userIdObjectId = new Types.ObjectId(userId);
    } catch (error) {
      console.error(`[ChatService] Invalid userId format: ${userId}`);
      throw new Error('Invalid user ID format');
    }
    
    // Build query based on user role
    // For customers: only show conversations where they are the customer
    // For providers: only show conversations where they are the provider
    let query: any;
    
    if (userRole === 'provider') {
      query = { providerId: userIdObjectId };
    } else if (userRole === 'customer') {
      query = { customerId: userIdObjectId };
    } else {
      // Admin or other roles - only show conversations they're part of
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

    // Additional security check: filter out any conversations where user is not actually part of
    // This is a double-check to ensure no conversations leak through
    const filteredConversations = conversations.filter((conv) => {
      // Handle populated vs non-populated customerId/providerId
      let convCustomerId: string;
      let convProviderId: string;
      
      const customerIdValue = (conv as any).customerId;
      const providerIdValue = (conv as any).providerId;
      
      if (customerIdValue instanceof Types.ObjectId) {
        convCustomerId = customerIdValue.toString();
      } else if (customerIdValue && typeof customerIdValue === 'object' && '_id' in customerIdValue) {
        convCustomerId = String(customerIdValue._id);
      } else {
        convCustomerId = String(customerIdValue);
      }
      
      if (providerIdValue instanceof Types.ObjectId) {
        convProviderId = providerIdValue.toString();
      } else if (providerIdValue && typeof providerIdValue === 'object' && '_id' in providerIdValue) {
        convProviderId = String(providerIdValue._id);
      } else {
        convProviderId = String(providerIdValue);
      }
      
      const userIdStr = userIdObjectId.toString();
      const isCustomer = convCustomerId === userIdStr;
      const isProvider = convProviderId === userIdStr;
      
      if (!isCustomer && !isProvider) {
        console.warn(`[ChatService] Security: Filtered out conversation ${(conv as any)._id} - user ${userIdStr} is not part of it (customer: ${convCustomerId}, provider: ${convProviderId})`);
        return false;
      }
      
      return true;
    });

    console.log(`[ChatService] Returning ${filteredConversations.length} conversations after security filter`);

    return filteredConversations;
  }

  /**
   * Get messages for a conversation
   * Combines customerMessages and providerMessages arrays and returns sorted by time
   */
  async getMessages(conversationId: string, userId: string, page: number = 1, limit: number = 50) {
    const conversation = await this.conversationModel.findById(conversationId).exec();
    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    // Extract customer and provider IDs for comparison
    const customerIdStr = conversation.customerId.toString();
    const providerIdStr = conversation.providerId.toString();

    // Verify user is part of this conversation
    const isCustomer = customerIdStr === userId;
    const isProvider = providerIdStr === userId;

    if (!isCustomer && !isProvider) {
      throw new ForbiddenException('You are not part of this conversation');
    }

    // Get customer and provider user info for message population
    const customer = await this.userModel.findById(conversation.customerId).exec();
    const provider = await this.userModel.findById(conversation.providerId).exec();

    // Combine messages from both arrays and add sender info
    const allMessages: any[] = [];

    // Add customer messages with sender info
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
          senderType: MessageSenderType.CUSTOMER,
          content: msg.content,
          messageType: msg.messageType,
          isRead: msg.isRead,
          readAt: msg.readAt,
          isAutoReply: msg.isAutoReply || false,
          createdAt: msg.createdAt,
        });
      });
    }

    // Add provider messages with sender info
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
          senderType: MessageSenderType.PROVIDER,
          content: msg.content,
          messageType: msg.messageType,
          isRead: msg.isRead,
          readAt: msg.readAt,
          isAutoReply: msg.isAutoReply || false,
          createdAt: msg.createdAt,
        });
      });
    }

    // Sort all messages by createdAt (chronological order)
    allMessages.sort((a, b) => {
      const timeA = new Date(a.createdAt).getTime();
      const timeB = new Date(b.createdAt).getTime();
      return timeA - timeB;
    });

    // Mark messages as read for the current user
    let hasUnread = false;
    allMessages.forEach(msg => {
      const isFromOther = (isCustomer && msg.senderType === MessageSenderType.PROVIDER) ||
                         (isProvider && msg.senderType === MessageSenderType.CUSTOMER);
      if (isFromOther && !msg.isRead) {
        hasUnread = true;
        msg.isRead = true;
        msg.readAt = new Date();
      }
    });

    // Update conversation arrays if messages were marked as read
    if (hasUnread) {
      // Update customer messages
      if (isProvider && conversation.customerMessages) {
        conversation.customerMessages.forEach(msg => {
          if (!msg.isRead) {
            msg.isRead = true;
            msg.readAt = new Date();
          }
        });
      }
      // Update provider messages
      if (isCustomer && conversation.providerMessages) {
        conversation.providerMessages.forEach(msg => {
          if (!msg.isRead) {
            msg.isRead = true;
            msg.readAt = new Date();
          }
        });
      }

      // Update conversation unread count
      if (isCustomer) {
        conversation.unreadCountCustomer = 0;
      } else {
        conversation.unreadCountProvider = 0;
      }
      await conversation.save();
    }

    // Apply pagination
    const skip = (page - 1) * limit;
    const paginatedMessages = allMessages.slice(skip, skip + limit);

    return paginatedMessages;
  }

  /**
   * Update user online status
   */
  async updateOnlineStatus(userId: string, userRole: string, isOnline: boolean) {
    const field = userRole === 'provider' ? 'isProviderOnline' : 'isCustomerOnline';
    
    await this.conversationModel.updateMany(
      userRole === 'provider' 
        ? { providerId: userId }
        : { customerId: userId },
      { [field]: isOnline }
    ).exec();
  }

  /**
   * Get a single conversation by ID
   */
  async getConversationById(conversationId: string, userId: string) {
    const conversation = await this.conversationModel
      .findById(conversationId)
      .populate(['customerId', 'providerId', 'serviceId', 'bookingId'])
      .exec();

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    // Verify user is part of this conversation
    // Handle both ObjectId and string comparisons
    const customerIdStr = typeof conversation.customerId === 'object' && conversation.customerId?._id
      ? conversation.customerId._id.toString()
      : conversation.customerId.toString();
    const providerIdStr = typeof conversation.providerId === 'object' && conversation.providerId?._id
      ? conversation.providerId._id.toString()
      : conversation.providerId.toString();
    
    const isCustomer = customerIdStr === userId;
    const isProvider = providerIdStr === userId;

    if (!isCustomer && !isProvider) {
      throw new ForbiddenException(
        `You are not part of this conversation. User: ${userId}, Customer: ${customerIdStr}, Provider: ${providerIdStr}`
      );
    }

    return conversation;
  }
}


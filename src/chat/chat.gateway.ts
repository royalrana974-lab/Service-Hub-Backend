/**
 * Chat Gateway
 * Handles WebSocket connections for real-time chat
 */
import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UseGuards, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { ChatService } from './chat.service';
import { UserService } from '../user/user.service';
import { SendMessageDto } from './dto/send-message.dto';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userRole?: string;
}

@WebSocketGateway({
  cors: {
    origin: '*', // Configure this properly in production
    credentials: true,
  },
  namespace: '/chat',
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(ChatGateway.name);
  private connectedUsers = new Map<string, string>(); // userId -> socketId

  constructor(
    private chatService: ChatService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private userService: UserService,
  ) {}

  /**
   * Handle client connection
   */
  async handleConnection(client: AuthenticatedSocket) {
    try {
      // Extract token from handshake auth or query
      const token = client.handshake.auth?.token || client.handshake.query?.token;
      
      if (!token) {
        this.logger.warn(`Connection rejected: No token provided`);
        client.disconnect();
        return;
      }

      // Verify JWT token
      const payload = this.jwtService.verify(token, {
        secret: this.configService.get<string>('JWT_SECRET') || 'your-secret-key',
      });

      // Get user from database
      const user = await this.userService.findById(payload.sub);
      if (!user) {
        this.logger.warn(`Connection rejected: User not found`);
        client.disconnect();
        return;
      }

      // Block admin users from connecting to chat
      if (user.role?.toLowerCase() === 'admin') {
        this.logger.warn(`Connection rejected: Admin users cannot use chat functionality`);
        client.disconnect();
        return;
      }

      // Attach user info to socket
      client.userId = user._id.toString();
      client.userRole = user.role;

      // Store connection
      this.connectedUsers.set(user._id.toString(), client.id);

      // Update online status
      await this.chatService.updateOnlineStatus(user._id.toString(), user.role, true);

      // Join user-specific room
      client.join(`user:${user._id.toString()}`);

      // Join role-specific room
      if (user.role === 'provider') {
        client.join('providers');
      } else if (user.role === 'customer') {
        client.join('customers');
      }

      this.logger.log(`User connected: ${user._id} (${user.role})`);

      // Notify user is online
      this.server.emit('user-online', {
        userId: user._id.toString(),
        role: user.role,
      });
    } catch (error) {
      this.logger.error(`Connection error: ${error.message}`);
      client.disconnect();
    }
  }

  /**
   * Handle client disconnection
   */
  async handleDisconnect(client: AuthenticatedSocket) {
    if (client.userId) {
      this.connectedUsers.delete(client.userId);

      // Update online status
      await this.chatService.updateOnlineStatus(
        client.userId,
        client.userRole || 'customer',
        false,
      );

      this.logger.log(`User disconnected: ${client.userId}`);

      // Notify user is offline
      this.server.emit('user-offline', {
        userId: client.userId,
        role: client.userRole,
      });
    }
  }

  /**
   * Handle sending a message
   */
  @SubscribeMessage('send-message')
  async handleSendMessage(
    @MessageBody() data: SendMessageDto,
    @ConnectedSocket() client: AuthenticatedSocket,
  ) {
    if (!client.userId) {
      return { error: 'Unauthorized' };
    }

    try {
      const message = await this.chatService.sendMessage(
        client.userId,
        client.userRole || 'customer',
        data,
      );

      // Message already has senderId populated (plain object, not Mongoose document)
      const populatedMessage = message;

      // Get conversation to find recipient
      const conversation = await this.chatService.getConversationById(
        data.conversationId,
        client.userId,
      );

      // Extract customer and provider IDs (handle both ObjectId and populated objects)
      const customerId = typeof conversation.customerId === 'object' && conversation.customerId?._id
        ? conversation.customerId._id.toString()
        : conversation.customerId.toString();
      const providerId = typeof conversation.providerId === 'object' && conversation.providerId?._id
        ? conversation.providerId._id.toString()
        : conversation.providerId.toString();

      // Determine recipient
      const recipientId = customerId === client.userId ? providerId : customerId;

      // Message is already a plain object (not a Mongoose document)
      const messageData = populatedMessage;
      
      // conversationId is already a string from DTO
      const conversationIdStr = String(data.conversationId);

      // Log for debugging
      this.logger.log(`Sending message from ${client.userId} to ${recipientId} in conversation ${conversationIdStr}`);

      // Emit to recipient's room (only to recipient, not sender)
      this.server.to(`user:${recipientId}`).emit('new-message', {
        conversationId: conversationIdStr,
        message: {
          ...messageData,
          conversationId: conversationIdStr,
        },
      });

      // Emit confirmation to sender only (not in recipient room)
      // This replaces the optimistic message
      client.emit('message-sent', {
        conversationId: conversationIdStr,
        message: {
          ...messageData,
          conversationId: conversationIdStr,
        },
      });

      // Emit conversation update to both users
      this.server.to(`user:${customerId}`).emit('conversation-updated', {
        conversationId: data.conversationId,
      });
      this.server.to(`user:${providerId}`).emit('conversation-updated', {
        conversationId: data.conversationId,
      });

      // Auto-reply functionality removed

      return { success: true, message };
    } catch (error) {
      this.logger.error(`Error sending message: ${error.message}`);
      return { error: error.message };
    }
  }

  /**
   * Handle typing indicator
   */
  @SubscribeMessage('typing')
  async handleTyping(
    @MessageBody() data: { conversationId: string; isTyping: boolean },
    @ConnectedSocket() client: AuthenticatedSocket,
  ) {
    if (!client.userId) {
      return;
    }

    try {
      const conversation = await this.chatService.getConversationById(
        data.conversationId,
        client.userId,
      );

      const recipientId = 
        conversation.customerId.toString() === client.userId
          ? conversation.providerId.toString()
          : conversation.customerId.toString();

      // Emit typing indicator to recipient
      this.server.to(`user:${recipientId}`).emit('user-typing', {
        conversationId: data.conversationId,
        userId: client.userId,
        isTyping: data.isTyping,
      });
    } catch (error) {
      this.logger.error(`Error handling typing: ${error.message}`);
    }
  }

  /**
   * Handle joining a conversation room
   */
  @SubscribeMessage('join-conversation')
  async handleJoinConversation(
    @MessageBody() data: { conversationId: string },
    @ConnectedSocket() client: AuthenticatedSocket,
  ) {
    if (!client.userId) {
      return;
    }

    // Prevent duplicate joins
    const roomName = `conversation:${data.conversationId}`;
    if (client.rooms.has(roomName)) {
      return; // Already in the room
    }

    try {
      // Verify user is part of conversation
      const conversation = await this.chatService.getConversationById(data.conversationId, client.userId);
      
      // Join conversation room
      client.join(roomName);
      
      this.logger.log(`User ${client.userId} joined conversation ${data.conversationId}`);
    } catch (error) {
      this.logger.error(`Error joining conversation: ${error.message}`);
      // Don't emit error to client to prevent loops, just log it
    }
  }

  /**
   * Handle leaving a conversation room
   */
  @SubscribeMessage('leave-conversation')
  async handleLeaveConversation(
    @MessageBody() data: { conversationId: string },
    @ConnectedSocket() client: AuthenticatedSocket,
  ) {
    client.leave(`conversation:${data.conversationId}`);
    this.logger.log(`User ${client.userId} left conversation ${data.conversationId}`);
  }
}


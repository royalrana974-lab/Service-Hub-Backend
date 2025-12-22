/**
 * Chat Controller
 * REST endpoints for chat functionality
 */
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  ForbiddenException,
} from '@nestjs/common';
import { ChatService } from './chat.service';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('chat')
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  /**
   * Check if user is admin and block access
   */
  private checkNotAdmin(req: any) {
    if (req.user?.role?.toLowerCase() === 'admin') {
      throw new ForbiddenException('Chat functionality is not available for admin users');
    }
  }

  /**
   * Create or get existing conversation
   */
  @Post('conversations')
  async createConversation(@Request() req, @Body() dto: CreateConversationDto) {
    this.checkNotAdmin(req);
    return this.chatService.createOrGetConversation(req.user._id.toString(), dto);
  }

  /**
   * Get all conversations for the current user
   * Only returns conversations where the authenticated user is either customer or provider
   */
  @Get('conversations')
  async getConversations(@Request() req) {
    this.checkNotAdmin(req);
    const userId = req.user._id?.toString() || req.user.id?.toString();
    const userRole = req.user.role?.toLowerCase() || 'customer';
    
    console.log(`[ChatController] Getting conversations for user: ${userId}, role: ${userRole}`);
    
    if (!userId) {
      throw new Error('User ID not found in request');
    }
    
    return this.chatService.getConversations(userId, userRole);
  }

  /**
   * Get a specific conversation
   */
  @Get('conversations/:id')
  async getConversation(@Request() req, @Param('id') id: string) {
    this.checkNotAdmin(req);
    return this.chatService.getConversationById(id, req.user._id.toString());
  }

  /**
   * Get messages for a conversation
   */
  @Get('conversations/:id/messages')
  async getMessages(
    @Request() req,
    @Param('id') id: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '50',
  ) {
    this.checkNotAdmin(req);
    return this.chatService.getMessages(
      id,
      req.user._id.toString(),
      parseInt(page, 10),
      parseInt(limit, 10),
    );
  }

  /**
   * Send a message (REST endpoint - WebSocket is preferred for real-time)
   */
  @Post('messages')
  async sendMessage(@Request() req, @Body() dto: SendMessageDto) {
    this.checkNotAdmin(req);
    return this.chatService.sendMessage(
      req.user._id.toString(),
      req.user.role,
      dto,
    );
  }
}


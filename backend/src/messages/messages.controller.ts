import {
  Controller, Get, Post, Param, Body, Query, UseGuards, Patch,
} from '@nestjs/common';
import { MessagesService } from './messages.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { CreateMessageDto } from './dto/message.dto.js';

@Controller('messages')
@UseGuards(JwtAuthGuard)
export class MessagesController {
  constructor(private messagesService: MessagesService) {}

  @Get(':jobId')
  getMessages(
    @Param('jobId') jobId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.messagesService.getJobMessages(
      jobId,
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 50,
    );
  }

  @Post(':jobId')
  createMessage(
    @Param('jobId') jobId: string,
    @CurrentUser('id') senderId: string,
    @Body() dto: CreateMessageDto,
  ) {
    return this.messagesService.createMessage(jobId, senderId, dto);
  }

  @Patch(':jobId/read')
  markAsRead(
    @Param('jobId') jobId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.messagesService.markAsRead(jobId, userId);
  }

  @Get('unread/count')
  getUnreadCount(@CurrentUser('id') userId: string) {
    return this.messagesService.getUnreadCount(userId);
  }
}

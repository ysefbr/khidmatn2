import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateMessageDto } from './dto/message.dto.js';

@Injectable()
export class MessagesService {
  constructor(private prisma: PrismaService) {}

  async getJobMessages(jobId: string, page = 1, limit = 50) {
    const skip = (page - 1) * limit;

    const [messages, total] = await Promise.all([
      this.prisma.message.findMany({
        where: { jobId },
        skip,
        take: limit,
        include: {
          sender: {
            select: { id: true, firstName: true, lastName: true, avatar: true },
          },
        },
        orderBy: { createdAt: 'asc' },
      }),
      this.prisma.message.count({ where: { jobId } }),
    ]);

    return { messages, total, page, limit };
  }

  async createMessage(jobId: string, senderId: string, dto: CreateMessageDto) {
    const message = await this.prisma.message.create({
      data: {
        jobId,
        senderId,
        content: dto.content,
      },
      include: {
        sender: {
          select: { id: true, firstName: true, lastName: true, avatar: true },
        },
      },
    });

    return message;
  }

  async markAsRead(jobId: string, userId: string) {
    await this.prisma.message.updateMany({
      where: {
        jobId,
        senderId: { not: userId },
        read: false,
      },
      data: { read: true },
    });
  }

  async getUnreadCount(userId: string) {
    // Get jobs involving this user
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { worker: true },
    });

    const where: any = {
      senderId: { not: userId },
      read: false,
    };

    if (user?.role === 'WORKER' && user.worker) {
      where.job = {
        OR: [
          { customerId: userId },
          { workerId: user.worker.id },
        ],
      };
    } else {
      where.job = { customerId: userId };
    }

    return this.prisma.message.count({ where });
  }
}

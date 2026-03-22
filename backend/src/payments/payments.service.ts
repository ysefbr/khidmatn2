import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreatePaymentDto } from './dto/payment.dto.js';

@Injectable()
export class PaymentsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreatePaymentDto) {
    const job = await this.prisma.job.findUnique({
      where: { id: dto.jobId },
      include: { payment: true },
    });

    if (!job) throw new NotFoundException('Job not found');
    if (job.payment) throw new BadRequestException('Payment already exists for this job');

    const payment = await this.prisma.payment.create({
      data: {
        jobId: dto.jobId,
        amount: dto.amount,
        method: dto.method || 'CASH',
        status: 'COMPLETED',
      },
    });

    // Notify worker
    if (job.workerId) {
      const worker = await this.prisma.worker.findUnique({ where: { id: job.workerId } });
      if (worker) {
        await this.prisma.notification.create({
          data: {
            userId: worker.userId,
            type: 'PAYMENT_RECEIVED',
            title: 'Payment Received',
            message: `Payment of ${dto.amount} TND received for "${job.title}".`,
          },
        });
      }
    }

    return payment;
  }

  async findByJob(jobId: string) {
    return this.prisma.payment.findUnique({ where: { jobId } });
  }
}

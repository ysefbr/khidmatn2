import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateJobDto, UpdateJobStatusDto } from './dto/job.dto.js';
import { JobStatus, Role } from '@prisma/client';

// Valid status transitions
const STATUS_TRANSITIONS: Record<JobStatus, JobStatus[]> = {
  PENDING: [JobStatus.ACCEPTED, JobStatus.CANCELLED],
  ACCEPTED: [JobStatus.SCHEDULED, JobStatus.CANCELLED],
  SCHEDULED: [JobStatus.IN_PROGRESS, JobStatus.CANCELLED],
  IN_PROGRESS: [JobStatus.COMPLETED, JobStatus.CANCELLED],
  COMPLETED: [JobStatus.CONFIRMED],
  CONFIRMED: [],
  CANCELLED: [],
};

@Injectable()
export class JobsService {
  constructor(private prisma: PrismaService) {}

  async create(customerId: string, dto: CreateJobDto) {
    return this.prisma.job.create({
      data: {
        customerId,
        serviceId: dto.serviceId,
        workerId: dto.workerId || undefined,
        title: dto.title,
        description: dto.description,
        address: dto.address,
        city: dto.city,
        scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : undefined,
      },
      include: {
        service: { include: { category: true } },
        customer: {
          select: { id: true, firstName: true, lastName: true },
        },
        worker: {
          include: {
            user: { select: { firstName: true, lastName: true } },
          },
        },
      },
    });
  }

  async findAll(userId: string, role: Role, query: {
    status?: JobStatus;
    page?: number;
    limit?: number;
  }) {
    const { status, page = 1, limit = 20 } = query;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (role === Role.CUSTOMER) {
      where.customerId = userId;
    } else if (role === Role.WORKER) {
      const worker = await this.prisma.worker.findUnique({
        where: { userId },
      });
      if (worker) {
        where.workerId = worker.id;
      }
    }
    // ADMIN sees all

    if (status) {
      where.status = status;
    }

    const [jobs, total] = await Promise.all([
      this.prisma.job.findMany({
        where,
        skip,
        take: limit,
        include: {
          service: { include: { category: true } },
          customer: {
            select: { id: true, firstName: true, lastName: true, avatar: true },
          },
          worker: {
            include: {
              user: { select: { id: true, firstName: true, lastName: true, avatar: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.job.count({ where }),
    ]);

    return { jobs, total, page, limit };
  }

  async findById(id: string) {
    const job = await this.prisma.job.findUnique({
      where: { id },
      include: {
        service: { include: { category: true } },
        customer: {
          select: { id: true, firstName: true, lastName: true, email: true, avatar: true, phone: true },
        },
        worker: {
          include: {
            user: { select: { id: true, firstName: true, lastName: true, email: true, avatar: true, phone: true } },
          },
        },
        review: true,
        payment: true,
        messages: {
          orderBy: { createdAt: 'asc' },
          take: 50,
          include: {
            sender: {
              select: { id: true, firstName: true, lastName: true, avatar: true },
            },
          },
        },
      },
    });

    if (!job) throw new NotFoundException('Job not found');
    return job;
  }

  async updateStatus(
    jobId: string,
    userId: string,
    role: Role,
    dto: UpdateJobStatusDto,
  ) {
    const job = await this.prisma.job.findUnique({ where: { id: jobId } });
    if (!job) throw new NotFoundException('Job not found');

    // Validate status transition
    const validTransitions = STATUS_TRANSITIONS[job.status];
    if (!validTransitions.includes(dto.status)) {
      throw new BadRequestException(
        `Cannot transition from ${job.status} to ${dto.status}`,
      );
    }

    // Permission checks
    if (role === Role.WORKER) {
      if (['ACCEPTED', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED'].includes(dto.status)) {
        // Worker can accept, schedule, start, and complete
      } else {
        throw new ForbiddenException('Workers cannot perform this action');
      }
    } else if (role === Role.CUSTOMER) {
      if (['CONFIRMED', 'CANCELLED'].includes(dto.status)) {
        // Customer can confirm or cancel
      } else {
        throw new ForbiddenException('Customers cannot perform this action');
      }
    }

    const updateData: any = { status: dto.status };

    if (dto.status === JobStatus.SCHEDULED && dto.scheduledAt) {
      updateData.scheduledAt = new Date(dto.scheduledAt);
    }
    if (dto.status === JobStatus.COMPLETED) {
      updateData.completedAt = new Date();
    }

    // If worker accepts and job has no workerId, assign them
    if (dto.status === JobStatus.ACCEPTED && !job.workerId && role === Role.WORKER) {
      const worker = await this.prisma.worker.findUnique({ where: { userId } });
      if (worker) {
        updateData.workerId = worker.id;
      }
    }

    const updatedJob = await this.prisma.job.update({
      where: { id: jobId },
      data: updateData,
      include: {
        service: { include: { category: true } },
        customer: { select: { id: true, firstName: true, lastName: true } },
        worker: {
          include: { user: { select: { id: true, firstName: true, lastName: true } } },
        },
      },
    });

    // Create notification for the other party
    await this.createStatusNotification(updatedJob, dto.status);

    // Update worker stats on confirmation
    if (dto.status === JobStatus.CONFIRMED && updatedJob.workerId) {
      await this.prisma.worker.update({
        where: { id: updatedJob.workerId },
        data: { totalJobs: { increment: 1 } },
      });
    }

    return updatedJob;
  }

  private async createStatusNotification(job: any, status: JobStatus) {
    const notifMap: Record<string, { userId: string; type: any; title: string; message: string }> = {
      ACCEPTED: {
        userId: job.customerId,
        type: 'JOB_ACCEPTED',
        title: 'Job Accepted',
        message: `Your job "${job.title}" has been accepted.`,
      },
      SCHEDULED: {
        userId: job.customerId,
        type: 'JOB_SCHEDULED',
        title: 'Job Scheduled',
        message: `Your job "${job.title}" has been scheduled.`,
      },
      COMPLETED: {
        userId: job.customerId,
        type: 'JOB_COMPLETED',
        title: 'Job Completed',
        message: `The worker has completed "${job.title}". Please confirm.`,
      },
      CONFIRMED: {
        userId: job.worker?.user?.id,
        type: 'JOB_CONFIRMED',
        title: 'Job Confirmed',
        message: `"${job.title}" has been confirmed by the customer.`,
      },
      CANCELLED: {
        userId: job.worker?.user?.id || job.customerId,
        type: 'JOB_CANCELLED',
        title: 'Job Cancelled',
        message: `"${job.title}" has been cancelled.`,
      },
    };

    const notif = notifMap[status];
    if (notif && notif.userId) {
      await this.prisma.notification.create({ data: notif });
    }
  }
}

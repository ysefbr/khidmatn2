import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateReviewDto } from './dto/review.dto.js';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async create(customerId: string, dto: CreateReviewDto) {
    const job = await this.prisma.job.findUnique({
      where: { id: dto.jobId },
      include: { review: true },
    });

    if (!job) throw new NotFoundException('Job not found');
    if (job.customerId !== customerId) {
      throw new BadRequestException('You can only review your own jobs');
    }
    if (job.status !== 'CONFIRMED') {
      throw new BadRequestException('Job must be confirmed before reviewing');
    }
    if (job.review) {
      throw new BadRequestException('Review already exists for this job');
    }
    if (!job.workerId) {
      throw new BadRequestException('Job has no assigned worker');
    }

    const review = await this.prisma.review.create({
      data: {
        jobId: dto.jobId,
        customerId,
        workerId: job.workerId,
        rating: dto.rating,
        comment: dto.comment,
      },
      include: {
        customer: {
          select: { firstName: true, lastName: true, avatar: true },
        },
      },
    });

    // Update worker's average rating
    const workerReviews = await this.prisma.review.findMany({
      where: { workerId: job.workerId },
    });

    const avgRating =
      workerReviews.reduce((sum, r) => sum + r.rating, 0) /
      workerReviews.length;

    await this.prisma.worker.update({
      where: { id: job.workerId },
      data: {
        avgRating: Math.round(avgRating * 10) / 10,
        totalReviews: workerReviews.length,
      },
    });

    // Create notification for worker
    const worker = await this.prisma.worker.findUnique({
      where: { id: job.workerId },
    });
    if (worker) {
      await this.prisma.notification.create({
        data: {
          userId: worker.userId,
          type: 'NEW_REVIEW',
          title: 'New Review',
          message: `You received a ${dto.rating}-star review for "${job.title}".`,
        },
      });
    }

    return review;
  }

  async findByWorker(workerId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [reviews, total] = await Promise.all([
      this.prisma.review.findMany({
        where: { workerId },
        skip,
        take: limit,
        include: {
          customer: {
            select: { firstName: true, lastName: true, avatar: true },
          },
          job: {
            select: { title: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.review.count({ where: { workerId } }),
    ]);
    return { reviews, total, page, limit };
  }
}

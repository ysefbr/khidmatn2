import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { UpdateWorkerDto, AddWorkerServiceDto } from './dto/worker.dto.js';

@Injectable()
export class WorkersService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: {
    category?: string;
    city?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const { category, city, search, page = 1, limit = 20 } = query;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (city) {
      where.city = { contains: city, mode: 'insensitive' };
    }

    if (search) {
      where.OR = [
        { user: { firstName: { contains: search, mode: 'insensitive' } } },
        { user: { lastName: { contains: search, mode: 'insensitive' } } },
        { bio: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (category) {
      where.workerServices = {
        some: {
          service: {
            category: { slug: category },
          },
        },
      };
    }

    const [workers, total] = await Promise.all([
      this.prisma.worker.findMany({
        where,
        skip,
        take: limit,
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              avatar: true,
              phone: true,
            },
          },
          workerServices: {
            include: {
              service: {
                include: { category: true },
              },
            },
          },
          portfolio: true,
        },
        orderBy: { avgRating: 'desc' },
      }),
      this.prisma.worker.count({ where }),
    ]);

    return { workers, total, page, limit };
  }

  async findById(id: string) {
    const worker = await this.prisma.worker.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            avatar: true,
            phone: true,
          },
        },
        workerServices: {
          include: {
            service: {
              include: { category: true },
            },
          },
        },
        portfolio: true,
        reviewsReceived: {
          include: {
            customer: {
              select: { firstName: true, lastName: true, avatar: true },
            },
            job: {
              select: { title: true },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!worker) throw new NotFoundException('Worker not found');
    return worker;
  }

  async updateProfile(userId: string, dto: UpdateWorkerDto) {
    const worker = await this.prisma.worker.findUnique({
      where: { userId },
    });
    if (!worker) throw new NotFoundException('Worker profile not found');

    return this.prisma.worker.update({
      where: { id: worker.id },
      data: dto,
      include: {
        user: {
          select: { id: true, firstName: true, lastName: true, email: true, avatar: true },
        },
        workerServices: { include: { service: true } },
      },
    });
  }

  async addService(userId: string, dto: AddWorkerServiceDto) {
    const worker = await this.prisma.worker.findUnique({
      where: { userId },
    });
    if (!worker) throw new NotFoundException('Worker profile not found');

    return this.prisma.workerService.create({
      data: {
        workerId: worker.id,
        serviceId: dto.serviceId,
        price: dto.price,
        priceUnit: dto.priceUnit,
      },
      include: { service: true },
    });
  }

  async addPortfolio(userId: string, imageUrl: string, caption?: string) {
    const worker = await this.prisma.worker.findUnique({
      where: { userId },
    });
    if (!worker) throw new NotFoundException('Worker profile not found');

    return this.prisma.portfolio.create({
      data: {
        workerId: worker.id,
        imageUrl,
        caption,
      },
    });
  }
}

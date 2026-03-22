import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class ServicesService {
  constructor(private prisma: PrismaService) {}

  async findAllCategories() {
    return this.prisma.category.findMany({
      include: {
        services: true,
        _count: { select: { services: true } },
      },
      orderBy: { name: 'asc' },
    });
  }

  async findServicesByCategory(categorySlug: string) {
    return this.prisma.service.findMany({
      where: { category: { slug: categorySlug } },
      include: {
        category: true,
        _count: { select: { workerServices: true } },
      },
    });
  }

  async findServiceById(id: string) {
    return this.prisma.service.findUnique({
      where: { id },
      include: {
        category: true,
        workerServices: {
          include: {
            worker: {
              include: {
                user: {
                  select: { firstName: true, lastName: true, avatar: true },
                },
              },
            },
          },
        },
      },
    });
  }

  async findAll() {
    return this.prisma.service.findMany({
      include: {
        category: true,
        _count: { select: { workerServices: true } },
      },
      orderBy: { name: 'asc' },
    });
  }
}

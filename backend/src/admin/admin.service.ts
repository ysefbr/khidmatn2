import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getStats() {
    const [
      totalUsers,
      totalWorkers,
      verifiedWorkers,
      totalJobs,
      pendingJobs,
      completedJobs,
      totalCategories,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.worker.count(),
      this.prisma.worker.count({ where: { verified: true } }),
      this.prisma.job.count(),
      this.prisma.job.count({ where: { status: 'PENDING' } }),
      this.prisma.job.count({ where: { status: 'CONFIRMED' } }),
      this.prisma.category.count(),
    ]);

    // Jobs per category
    const categories = await this.prisma.category.findMany({
      include: {
        services: {
          include: {
            _count: { select: { jobs: true } },
          },
        },
      },
    });

    const jobsPerCategory = categories.map((cat) => ({
      category: cat.name,
      jobs: cat.services.reduce((sum, s) => sum + s._count.jobs, 0),
    }));

    // Monthly growth (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const recentUsers = await this.prisma.user.findMany({
      where: { createdAt: { gte: sixMonthsAgo } },
      select: { createdAt: true },
    });

    const monthlyGrowth: Record<string, number> = {};
    recentUsers.forEach((u) => {
      const key = `${u.createdAt.getFullYear()}-${String(u.createdAt.getMonth() + 1).padStart(2, '0')}`;
      monthlyGrowth[key] = (monthlyGrowth[key] || 0) + 1;
    });

    return {
      totalUsers,
      totalWorkers,
      verifiedWorkers,
      totalJobs,
      pendingJobs,
      completedJobs,
      totalCategories,
      jobsPerCategory,
      monthlyGrowth,
    };
  }

  async getAllUsers(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        skip,
        take: limit,
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          phone: true,
          isActive: true,
          createdAt: true,
          worker: { select: { id: true, verified: true, avgRating: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count(),
    ]);
    return { users, total, page, limit };
  }

  async verifyWorker(workerId: string) {
    const worker = await this.prisma.worker.update({
      where: { id: workerId },
      data: { verified: true },
    });

    await this.prisma.notification.create({
      data: {
        userId: worker.userId,
        type: 'WORKER_VERIFIED',
        title: 'Account Verified',
        message: 'Your worker account has been verified! You can now receive job requests.',
      },
    });

    return worker;
  }

  async suspendUser(userId: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { isActive: false },
    });
  }

  async activateUser(userId: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { isActive: true },
    });
  }
}

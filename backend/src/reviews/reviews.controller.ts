import { Controller, Get, Post, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ReviewsService } from './reviews.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { CreateReviewDto } from './dto/review.dto.js';

@Controller('reviews')
export class ReviewsController {
  constructor(private reviewsService: ReviewsService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('CUSTOMER' as any)
  @Post()
  create(
    @CurrentUser('id') customerId: string,
    @Body() dto: CreateReviewDto,
  ) {
    return this.reviewsService.create(customerId, dto);
  }

  @Get('worker/:workerId')
  findByWorker(
    @Param('workerId') workerId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.reviewsService.findByWorker(
      workerId,
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 20,
    );
  }
}

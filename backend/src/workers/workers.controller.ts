import {
  Controller, Get, Patch, Post, Param, Body, Query, UseGuards,
} from '@nestjs/common';
import { WorkersService } from './workers.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { UpdateWorkerDto, AddWorkerServiceDto } from './dto/worker.dto.js';

@Controller('workers')
export class WorkersController {
  constructor(private workersService: WorkersService) {}

  @Get()
  findAll(
    @Query('category') category?: string,
    @Query('city') city?: string,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.workersService.findAll({
      category,
      city,
      search,
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 20,
    });
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.workersService.findById(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('WORKER' as any)
  @Patch('profile')
  updateProfile(
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateWorkerDto,
  ) {
    return this.workersService.updateProfile(userId, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('WORKER' as any)
  @Post('services')
  addService(
    @CurrentUser('id') userId: string,
    @Body() dto: AddWorkerServiceDto,
  ) {
    return this.workersService.addService(userId, dto);
  }
}

import { Controller, Get, Param, Query } from '@nestjs/common';
import { ServicesService } from './services.service.js';

@Controller()
export class ServicesController {
  constructor(private servicesService: ServicesService) {}

  @Get('categories')
  getCategories() {
    return this.servicesService.findAllCategories();
  }

  @Get('categories/:slug/services')
  getServicesByCategory(@Param('slug') slug: string) {
    return this.servicesService.findServicesByCategory(slug);
  }

  @Get('services')
  getAllServices() {
    return this.servicesService.findAll();
  }

  @Get('services/:id')
  getServiceById(@Param('id') id: string) {
    return this.servicesService.findServiceById(id);
  }
}

import { Body, Controller, Get, Post } from '@nestjs/common';
import { AdminService } from '../admin.service';

@Controller('api/admin/category')
export class CategoryController {
  constructor(private readonly adminService: AdminService) {}

  @Get('/categories')
  async getAllCategories() {
    return await this.adminService.getAllCategory({ limit: 100, offset: 0 });
  }

  @Post('/create-category')
  async createCategory(@Body('name') name: string) {
    return await this.adminService.createCategory(name);
  }
}

import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  ParseIntPipe,
  NotFoundException,
  Body,
  Param,
  UseInterceptors,
  UploadedFiles,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AdminService } from '../admin.service';
import { CreateProductDto } from '../dto/create-product.dto';
import { FastifyFilesInterceptor } from 'src/common/interceptors/fastify-files.interceptor';
import { JWTAuthGuard } from 'src/auth/jwt-auth.guard';
import type { FastifyRequest } from 'fastify';

@Controller('api/admin/product')
@UseGuards(JWTAuthGuard)
export class ProductController {
  constructor(private readonly adminService: AdminService) {}

  @Get('/products')
  async getAllProducts() {
    return await this.adminService.getAllProducts({ limit: 100, offset: 0 });
  }

  @Get('/product/:id')
  async getProduct(@Param('id', ParseIntPipe) id: number) {
    const product = await this.adminService.getProduct(id);

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  @Post('/create-products')
  @UseInterceptors(new FastifyFilesInterceptor('images', 10))
  async createProduct(
    @Req() request: FastifyRequest,
    @Body() dto: CreateProductDto,
  ) {
    const files = (request as any).files as Express.Multer.File[];

    return this.adminService.createProduct(dto, files);
  }

  @Put('/:id/update-product')
  async updateProduct(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateProductDto,
  ) {
    return this.adminService.updateProduct(id, dto);
  }

  @Delete('/:id/delete-product')
  async deleteProduct(@Param('id', ParseIntPipe) id: number) {
    return this.adminService.deleteProduct(id);
  }
}

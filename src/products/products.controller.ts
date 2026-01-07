import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  NotFoundException,
  ParseIntPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { Param } from '@nestjs/common';
import { ProductsService } from './products.service';
import { AdminService } from 'src/admin/admin.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { IsPositivePipe } from 'src/pipes/is-positive.pipe';

@Controller('api/products')
export class ProductsController {
  constructor(
    private productsService: ProductsService,
    private adminService: AdminService,
  ) {}

  @Get()
  getAllProducts(
    @Query('page', new DefaultValuePipe(100), ParseIntPipe, IsPositivePipe)
    page: number,
  ) {
    return this.productsService.getAllProducts();
  }

  @Get('/:id')
  async getProductDetail(@Param('id', ParseIntPipe) id: number) {
    const product = await this.adminService.getProduct(id);

    if (!product) {
      // lempar NotFoundException dengan pesan yang sesuai
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  @Post()
  makeProduct(@Body() dto: CreateProductDto) {
    return this.productsService.makeProduct(dto);
  }

  @Put(':id')
  async updateProduct(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductDto,
  ) {
    return await this.productsService.updateProduct(id, dto);
  }
}

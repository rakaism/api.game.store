import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { ProductsModule } from 'src/products/products.module';
import { ProductsService } from 'src/products/products.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { CategoryController } from './category/category.controller';
import { ProductController } from './product/product.controller';

@Module({
  imports: [PrismaModule, ProductsModule],
  controllers: [AdminController, CategoryController, ProductController],
  providers: [AdminService, ProductsService, PrismaService],
  exports: [AdminService],
})
export class AdminModule {}

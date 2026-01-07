import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from 'src/admin/dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  getAllProducts() {
    return this.prisma.product.findMany({
      include: {
        category: true,
        productMedia: {
          include: {
            media: true,
          },
          orderBy: {
            isPrimary: 'desc',
          },
        },
      },
    });
  }

  getProductDetail(id: number) {
    return this.prisma.product.findUnique({
      where: { id },
    });
  }

  makeProduct(dto: CreateProductDto) {
    return this.prisma.product.create({
      data: dto,
    });
  }

  updateProduct(id: number, dto: UpdateProductDto) {
    return this.prisma.product.update({
      where: { id },
      data: dto,
    });
  }
}

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { ProductsService } from '../products/products.service';
import { PaginationDto } from './dto/pagination.dto';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class AdminService {
  constructor(
    private readonly productsService: ProductsService,
    private prisma: PrismaService,
  ) {}

  // get semua produk
  async getAllProducts(paginationDto?: PaginationDto) {
    const { limit = 100, offset = 0 } = paginationDto || {};

    return await this.prisma.product.findMany({
      take: limit,
      skip: offset,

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

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // get detail produk
  async getProduct(id: number) {
    return await this.prisma.product.findUnique({
      where: { id },
    });
  }

  // create produk baru
  async createProduct(
    productDto: CreateProductDto,
    files: Express.Multer.File[],
  ) {
    try {
      // Validate DTO
      if (!productDto.name || !productDto.categoryId || productDto.price <= 0) {
        throw new Error(
          'Invalid product data: name, categoryId, and price are required',
        );
      }

      const product = await this.prisma.product.create({
        data: {
          name: productDto.name,
          price: productDto.price,
          categoryId: productDto.categoryId,
          description: productDto.description || '',
        },
      });

      if (files && files.length > 0) {
        const primary = productDto.primary || 0;

        for (let i = 0; i < files.length; i++) {
          const file = files[i];

          const media = await this.prisma.media.create({
            data: {
              filename: file.filename,
              path: file.path,
              mimetype: file.mimetype,
            },
          });

          await this.prisma.productMedia.create({
            data: {
              productId: product.id,
              mediaId: media.id,
              isPrimary: i == primary,
            },
          });
        }
      }

      return await this.prisma.product.findUnique({
        where: { id: product.id },
        include: {
          productMedia: {
            include: {
              media: true,
            },
          },
        },
      });
    } catch (error) {
      throw error;
    }
  }

  // update produk
  async updateProduct(id: number, dto: UpdateProductDto) {
    const product = await this.productsService.getProductDetail(id);
    if (!product) throw new NotFoundException('Product not found');

    return this.productsService.updateProduct(id, dto);
  }

  // delete produk
  async deleteProduct(id: number) {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) throw new NotFoundException('Product not found');

    return this.prisma.product.delete({ where: { id } });
  }

  // get semua category
  async getAllCategory(paginationDto: PaginationDto) {
    const { limit = 100, offset = 0 } = paginationDto || {};

    return this.prisma.category.findMany({
      take: limit,
      skip: offset,
      orderBy: {
        name: 'asc',
      },
    });
  }

  //create category
  async createCategory(name: string) {
    return await this.prisma.category.create({
      data: { name },
    });
  }
}

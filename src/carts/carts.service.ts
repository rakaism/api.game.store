import { Get, Injectable } from '@nestjs/common';
import { Product } from 'src/products/entity/products.entity';

@Injectable()
export class CartsService {
  private products: Product[] = [];

  @Get()
  getProducts() {
    console.log('All products on cart retrieved');
    return this.products;
  }
}

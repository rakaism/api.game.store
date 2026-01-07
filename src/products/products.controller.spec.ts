import { Test, TestingModule } from '@nestjs/testing';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';

describe('ProductsController', () => {
  let controller: ProductsController;

  const mockProductsService = {
    getAllProducts: jest.fn().mockResolvedValue([
      {
        id: 'id',
        name: 'Test Product',
        price: 10000,
        description: 'Test Description',
      },
    ]),
    getProductDetail: jest
      .fn()
      .mockResolvedValue({ id: 'id', name: 'Test Product' }),
    makeProduct: jest.fn().mockResolvedValue({
      id: 'id',
      name: 'Test Product',
      price: 10000,
      description: 'Test Description',
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductsController],
      providers: [{ provide: ProductsService, useValue: mockProductsService }],
    }).compile();

    controller = module.get<ProductsController>(ProductsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getAllProducts', () => {
    it('should return an array of products', async () => {
      const result = await controller.getAllProducts();
      expect(result).toEqual([
        {
          id: 'id',
          name: 'Test Product',
          price: 10000,
          description: 'Test Description',
        },
      ]);
      expect(mockProductsService.getAllProducts).toHaveBeenCalled();
    });
  });

  describe('getProductDetail', () => {
    describe('if product is founded', () => {
      it('should return a product detail', async () => {
        const result = await controller.getProductDetail('id');
        expect(result).toEqual({
          id: 'id',
          name: 'Test Product',
        });
        expect(mockProductsService.getProductDetail).toHaveBeenCalledWith('id');
      });
    });

    describe('if product is not founded', () => {
      const productId = 'id3';

      it('should throw an error', async () => {
        mockProductsService.getProductDetail.mockResolvedValueOnce(null);
        await expect(controller.getProductDetail(productId)).rejects.toThrow(
          'Product not found',
        );
      });
    });
  });

  describe('makeProduct', () => {
    it('should create a new product', async () => {
      const dto = {
        name: 'Test Product',
        price: 10000,
        description: 'Test Description',
      };
      const result = await controller.makeProduct(dto);
      expect(result).toEqual({
        id: 'id',
        name: 'Test Product',
        price: 10000,
        description: 'Test Description',
      });
      expect(mockProductsService.makeProduct).toHaveBeenCalledWith(dto);
    });
  });
});

import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductsService } from '../src/products/products.service';
import { Product } from '../src/database/entities/product.entity';
import { Category } from '../src/database/entities/category.entity';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('ProductsService', () => {
  let service: ProductsService;
  let productRepository: Repository<Product>;
  let categoryRepository: Repository<Category>;

  const mockProduct = {
    id: 1,
    name: 'Test Product',
    price: 99.99,
    uniqueId: 'test-uuid',
    categoryId: 1,
    createdById: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockCategory = {
    id: 1,
    name: 'Test Category',
    uniqueId: 'category-uuid',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockProductRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    createQueryBuilder: jest.fn(() => ({
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      getCount: jest.fn(),
      getMany: jest.fn(),
    })),
    remove: jest.fn(),
  };

  const mockCategoryRepository = {
    findOne: jest.fn(),
    find: jest.fn(),
    findByIds: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          provide: getRepositoryToken(Product),
          useValue: mockProductRepository,
        },
        {
          provide: getRepositoryToken(Category),
          useValue: mockCategoryRepository,
        },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
    productRepository = module.get<Repository<Product>>(getRepositoryToken(Product));
    categoryRepository = module.get<Repository<Category>>(getRepositoryToken(Category));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    const createProductDto = {
      name: 'New Product',
      price: 199.99,
      categoryId: 1,
      image: 'test.jpg',
    };

    it('should create a product successfully', async () => {
      mockCategoryRepository.findOne.mockResolvedValue(mockCategory);
      mockProductRepository.create.mockReturnValue(mockProduct);
      mockProductRepository.save.mockResolvedValue(mockProduct);

      const result = await service.create(createProductDto, 1);

      expect(mockCategoryRepository.findOne).toHaveBeenCalledWith({
        where: { id: createProductDto.categoryId },
      });
      expect(mockProductRepository.create).toHaveBeenCalledWith({
        ...createProductDto,
        createdById: 1,
      });
      expect(result).toEqual(mockProduct);
    });

    it('should throw NotFoundException if category does not exist', async () => {
      mockCategoryRepository.findOne.mockResolvedValue(null);

      await expect(service.create(createProductDto, 1)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findAll', () => {
    it('should return paginated products', async () => {
      const queryDto = { page: 1, limit: 10 };
      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getCount: jest.fn().mockResolvedValue(1),
        getMany: jest.fn().mockResolvedValue([mockProduct]),
      };

      mockProductRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const result = await service.findAll(queryDto);

      expect(result).toEqual({
        data: [mockProduct],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      });
    });
  });

  describe('findOne', () => {
    it('should return a product by id', async () => {
      mockProductRepository.findOne.mockResolvedValue(mockProduct);

      const result = await service.findOne(1);

      expect(mockProductRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: ['category', 'createdBy'],
      });
      expect(result).toEqual(mockProduct);
    });

    it('should throw NotFoundException if product not found', async () => {
      mockProductRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(1)).rejects.toThrow(NotFoundException);
    });
  });

  describe('bulkCreate', () => {
    it('should create products in batches', async () => {
      const products = [
        { name: 'Product 1', price: 10, categoryId: 1 },
        { name: 'Product 2', price: 20, categoryId: 1 },
      ];

      mockCategoryRepository.findByIds.mockResolvedValue([mockCategory]);
      mockProductRepository.create.mockImplementation((data) => data);
      mockProductRepository.save.mockResolvedValue(products);

      const result = await service.bulkCreate(products, 1);

      expect(mockCategoryRepository.findByIds).toHaveBeenCalledWith([1]);
      expect(mockProductRepository.save).toHaveBeenCalled();
      expect(result).toEqual(products);
    });

    it('should throw BadRequestException if categories not found', async () => {
      const products = [{ name: 'Product 1', price: 10, categoryId: 999 }];

      mockCategoryRepository.findByIds.mockResolvedValue([]);

      await expect(service.bulkCreate(products, 1)).rejects.toThrow(
        BadRequestException,
      );
    });
  });
});
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { Product } from '../database/entities/product.entity';
import { Category } from '../database/entities/category.entity';
import { User } from '../database/entities/user.entity';
import { CreateProductDto, UpdateProductDto, ProductQueryDto, ProductSortBy } from './dto/product.dto';

/**
 * Interface for paginated product results
 */
export interface PaginatedProducts {
  data: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/**
 * Products Service
 * Handles all product-related business logic with advanced querying capabilities
 * Optimized for high-performance operations with proper indexing and caching
 */
@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
  ) {}

  /**
   * Creates a new product with category validation
   * @param createProductDto - Product creation data
   * @param userId - ID of the user creating the product
   * @returns Created product with category information
   * @throws NotFoundException if category doesn't exist
   */
  async create(createProductDto: CreateProductDto, userId: number): Promise<Product> {
    const { categoryId, ...productData } = createProductDto;

    // Validate category exists
    const category = await this.categoryRepository.findOne({
      where: { id: categoryId },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    // Create product with user association
    const product = this.productRepository.create({
      ...productData,
      categoryId,
      createdById: userId,
    });

    return this.productRepository.save(product);
  }

  /**
   * Retrieves products with advanced filtering, sorting, and pagination
   * Optimized for high-performance queries with proper indexing
   * @param queryDto - Query parameters for filtering and pagination
   * @returns Paginated product results with metadata
   */
  async findAll(queryDto: ProductQueryDto): Promise<PaginatedProducts> {
    const { page, limit, search, category, sortBy, minPrice, maxPrice } = queryDto;

    // Build dynamic query with proper joins and conditions
    const queryBuilder = this.createProductQueryBuilder();

    // Apply search filters
    this.applySearchFilters(queryBuilder, search, category, minPrice, maxPrice);

    // Apply sorting
    this.applySorting(queryBuilder, sortBy);

    // Get total count for pagination
    const total = await queryBuilder.getCount();

    // Apply pagination
    const offset = (page - 1) * limit;
    queryBuilder.skip(offset).take(limit);

    // Execute query
    const products = await queryBuilder.getMany();

    return {
      data: products,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Retrieves a single product by ID with full details
   * @param id - Product ID
   * @returns Product with category and creator information
   * @throws NotFoundException if product doesn't exist
   */
  async findOne(id: number): Promise<Product> {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: ['category', 'createdBy'],
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  /**
   * Retrieves a product by unique ID
   * @param uniqueId - Product unique ID
   * @returns Product with full details
   * @throws NotFoundException if product doesn't exist
   */
  async findByUniqueId(uniqueId: string): Promise<Product> {
    const product = await this.productRepository.findOne({
      where: { uniqueId },
      relations: ['category', 'createdBy'],
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  /**
   * Updates an existing product with validation
   * @param id - Product ID
   * @param updateProductDto - Updated product data
   * @param userId - ID of the user updating the product
   * @returns Updated product
   * @throws NotFoundException if product or category doesn't exist
   */
  async update(id: number, updateProductDto: UpdateProductDto, userId: number): Promise<Product> {
    const product = await this.findOne(id);

    // Validate category if being updated
    if (updateProductDto.categoryId) {
      const category = await this.categoryRepository.findOne({
        where: { id: updateProductDto.categoryId },
      });

      if (!category) {
        throw new NotFoundException('Category not found');
      }
    }

    // Update product
    Object.assign(product, updateProductDto);
    return this.productRepository.save(product);
  }

  /**
   * Deletes a product
   * @param id - Product ID
   * @throws NotFoundException if product doesn't exist
   */
  async remove(id: number): Promise<void> {
    const product = await this.findOne(id);
    await this.productRepository.remove(product);
  }

  /**
   * Creates optimized query builder with proper joins and eager loading
   * @returns Configured query builder
   */
  private createProductQueryBuilder(): SelectQueryBuilder<Product> {
    return this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.createdBy', 'createdBy');
  }

  /**
   * Applies search and filter conditions to query builder
   * @param queryBuilder - Query builder instance
   * @param search - Search term for product name
   * @param category - Category name filter
   * @param minPrice - Minimum price filter
   * @param maxPrice - Maximum price filter
   */
  private applySearchFilters(
    queryBuilder: SelectQueryBuilder<Product>,
    search?: string,
    category?: string,
    minPrice?: number,
    maxPrice?: number,
  ): void {
    // Product name search (case-insensitive)
    if (search) {
      queryBuilder.andWhere('LOWER(product.name) LIKE LOWER(:search)', {
        search: `%${search}%`,
      });
    }

    // Category filter (case-insensitive)
    if (category) {
      queryBuilder.andWhere('LOWER(category.name) LIKE LOWER(:category)', {
        category: `%${category}%`,
      });
    }

    // Price range filters
    if (minPrice !== undefined) {
      queryBuilder.andWhere('product.price >= :minPrice', { minPrice });
    }

    if (maxPrice !== undefined) {
      queryBuilder.andWhere('product.price <= :maxPrice', { maxPrice });
    }

    // Validate price range
    if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
      throw new BadRequestException('Minimum price cannot be greater than maximum price');
    }
  }

  /**
   * Applies sorting to query builder based on sort option
   * @param queryBuilder - Query builder instance
   * @param sortBy - Sort option from ProductSortBy enum
   */
  private applySorting(queryBuilder: SelectQueryBuilder<Product>, sortBy: ProductSortBy): void {
    switch (sortBy) {
      case ProductSortBy.PRICE_ASC:
        queryBuilder.orderBy('product.price', 'ASC');
        break;
      case ProductSortBy.PRICE_DESC:
        queryBuilder.orderBy('product.price', 'DESC');
        break;
      case ProductSortBy.NAME_ASC:
        queryBuilder.orderBy('product.name', 'ASC');
        break;
      case ProductSortBy.NAME_DESC:
        queryBuilder.orderBy('product.name', 'DESC');
        break;
      case ProductSortBy.CREATED_ASC:
        queryBuilder.orderBy('product.createdAt', 'ASC');
        break;
      case ProductSortBy.CREATED_DESC:
      default:
        queryBuilder.orderBy('product.createdAt', 'DESC');
        break;
    }
  }

  /**
   * Bulk creates products for upload functionality
   * Optimized for large datasets with batch processing
   * @param products - Array of product data
   * @param userId - ID of the user creating products
   * @returns Array of created products
   */
  async bulkCreate(products: CreateProductDto[], userId: number): Promise<Product[]> {
    // Validate all categories exist
    const categoryIds = [...new Set(products.map(p => p.categoryId))];
    const categories = await this.categoryRepository.findByIds(categoryIds);
    
    if (categories.length !== categoryIds.length) {
      throw new BadRequestException('One or more categories not found');
    }

    // Create products in batches for better performance
    const batchSize = 1000;
    const createdProducts: Product[] = [];

    for (let i = 0; i < products.length; i += batchSize) {
      const batch = products.slice(i, i + batchSize);
      const productEntities = batch.map(productData => 
        this.productRepository.create({
          ...productData,
          createdById: userId,
        })
      );

      const savedBatch = await this.productRepository.save(productEntities);
      createdProducts.push(...savedBatch);
    }

    return createdProducts;
  }
}
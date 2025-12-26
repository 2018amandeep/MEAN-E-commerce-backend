import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam, ApiQuery } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { CreateProductDto, UpdateProductDto, ProductQueryDto } from './dto/product.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { User } from '../database/entities/user.entity';

/**
 * Products Controller
 * Handles HTTP requests for product management with advanced filtering and search
 * Provides comprehensive CRUD functionality with proper authentication and validation
 */
@ApiTags('Products')
@Controller('products')
@UseGuards(JwtAuthGuard)
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  /**
   * Create new product endpoint
   * Requires authentication and associates product with current user
   */
  @Post()
  @ApiBearerAuth()
  @ApiOperation({ 
    summary: 'Create new product',
    description: 'Creates a new product with auto-generated unique ID and user association'
  })
  @ApiResponse({
    status: 201,
    description: 'Product successfully created',
    schema: {
      example: {
        id: 1,
        name: 'iPhone 15 Pro',
        image: 'path/to/image.jpg',
        price: 999.99,
        uniqueId: '123e4567-e89b-12d3-a456-426614174000',
        categoryId: 1,
        createdById: 1,
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z',
        category: {
          id: 1,
          name: 'Electronics',
          uniqueId: '456e7890-e89b-12d3-a456-426614174000'
        }
      }
    }
  })
  @ApiResponse({
    status: 404,
    description: 'Category not found'
  })
  create(@Body() createProductDto: CreateProductDto, @CurrentUser() user: User) {
    return this.productsService.create(createProductDto, user.id);
  }

  /**
   * Get products with advanced filtering and pagination
   * Public access for product browsing with comprehensive search capabilities
   */
  @Get()
  @Public()
  @ApiOperation({ 
    summary: 'Get products with filtering and pagination',
    description: 'Retrieves products with server-side pagination, sorting, and advanced filtering options'
  })
  @ApiQuery({ name: 'page', required: false, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page (default: 10, max: 100)' })
  @ApiQuery({ name: 'search', required: false, description: 'Search term for product name' })
  @ApiQuery({ name: 'category', required: false, description: 'Filter by category name' })
  @ApiQuery({ name: 'sortBy', required: false, description: 'Sort by: price_asc, price_desc, name_asc, name_desc, created_asc, created_desc' })
  @ApiQuery({ name: 'minPrice', required: false, description: 'Minimum price filter' })
  @ApiQuery({ name: 'maxPrice', required: false, description: 'Maximum price filter' })
  @ApiResponse({
    status: 200,
    description: 'Products retrieved successfully with pagination metadata',
    schema: {
      example: {
        data: [
          {
            id: 1,
            name: 'iPhone 15 Pro',
            image: 'path/to/image.jpg',
            price: 999.99,
            uniqueId: '123e4567-e89b-12d3-a456-426614174000',
            category: {
              id: 1,
              name: 'Electronics'
            }
          }
        ],
        total: 100,
        page: 1,
        limit: 10,
        totalPages: 10
      }
    }
  })
  findAll(@Query() queryDto: ProductQueryDto) {
    return this.productsService.findAll(queryDto);
  }

  /**
   * Get product by ID endpoint
   * Public access for product details viewing
   */
  @Get(':id')
  @Public()
  @ApiOperation({ 
    summary: 'Get product by ID',
    description: 'Retrieves a specific product with full details including category and creator information'
  })
  @ApiParam({ name: 'id', description: 'Product ID', type: 'number' })
  @ApiResponse({
    status: 200,
    description: 'Product retrieved successfully'
  })
  @ApiResponse({
    status: 404,
    description: 'Product not found'
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.findOne(id);
  }

  /**
   * Update product endpoint
   * Requires authentication for product management
   */
  @Patch(':id')
  @ApiBearerAuth()
  @ApiOperation({ 
    summary: 'Update product',
    description: 'Updates an existing product with new information and validation'
  })
  @ApiParam({ name: 'id', description: 'Product ID', type: 'number' })
  @ApiResponse({
    status: 200,
    description: 'Product updated successfully'
  })
  @ApiResponse({
    status: 404,
    description: 'Product or category not found'
  })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateProductDto: UpdateProductDto, @CurrentUser() user: User) {
    return this.productsService.update(id, updateProductDto, user.id);
  }

  /**
   * Delete product endpoint
   * Requires authentication for product management
   */
  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ 
    summary: 'Delete product',
    description: 'Deletes a product from the system'
  })
  @ApiParam({ name: 'id', description: 'Product ID', type: 'number' })
  @ApiResponse({
    status: 200,
    description: 'Product deleted successfully'
  })
  @ApiResponse({
    status: 404,
    description: 'Product not found'
  })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.remove(id);
  }
}
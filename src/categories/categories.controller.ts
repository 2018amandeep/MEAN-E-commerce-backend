import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Public } from '../common/decorators/public.decorator';

/**
 * Categories Controller
 * Handles HTTP requests for category management operations
 * Provides comprehensive CRUD functionality with proper authentication
 */
@ApiTags('Categories')
@Controller('categories')
@UseGuards(JwtAuthGuard) // Protect all routes by default
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  /**
   * Create new category endpoint
   * Requires authentication for category management
   */
  @Post()
  @ApiBearerAuth()
  @ApiOperation({ 
    summary: 'Create new category',
    description: 'Creates a new product category with auto-generated unique ID'
  })
  @ApiResponse({
    status: 201,
    description: 'Category successfully created',
    schema: {
      example: {
        id: 1,
        name: 'Electronics',
        uniqueId: '123e4567-e89b-12d3-a456-426614174000',
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z'
      }
    }
  })
  @ApiResponse({
    status: 409,
    description: 'Category name already exists'
  })
  create(@Body() createCategoryDto: CreateCategoryDto) {
    return this.categoriesService.create(createCategoryDto);
  }

  /**
   * Get all categories endpoint
   * Public access for browsing categories
   */
  @Get()
  @Public() // Allow public access for category browsing
  @ApiOperation({ 
    summary: 'Get all categories',
    description: 'Retrieves all product categories with product counts'
  })
  @ApiResponse({
    status: 200,
    description: 'Categories retrieved successfully',
    schema: {
      example: [
        {
          id: 1,
          name: 'Electronics',
          uniqueId: '123e4567-e89b-12d3-a456-426614174000',
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-01T00:00:00.000Z',
          products: []
        }
      ]
    }
  })
  findAll() {
    return this.categoriesService.findAll();
  }

  /**
   * Get category by ID endpoint
   * Public access for category details
   */
  @Get(':id')
  @Public()
  @ApiOperation({ 
    summary: 'Get category by ID',
    description: 'Retrieves a specific category with its products'
  })
  @ApiParam({ name: 'id', description: 'Category ID', type: 'number' })
  @ApiResponse({
    status: 200,
    description: 'Category retrieved successfully'
  })
  @ApiResponse({
    status: 404,
    description: 'Category not found'
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.categoriesService.findOne(id);
  }

  /**
   * Update category endpoint
   * Requires authentication for category management
   */
  @Patch(':id')
  @ApiBearerAuth()
  @ApiOperation({ 
    summary: 'Update category',
    description: 'Updates an existing category with new information'
  })
  @ApiParam({ name: 'id', description: 'Category ID', type: 'number' })
  @ApiResponse({
    status: 200,
    description: 'Category updated successfully'
  })
  @ApiResponse({
    status: 404,
    description: 'Category not found'
  })
  @ApiResponse({
    status: 409,
    description: 'Category name already exists'
  })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateCategoryDto: UpdateCategoryDto) {
    return this.categoriesService.update(id, updateCategoryDto);
  }

  /**
   * Delete category endpoint
   * Requires authentication and checks for associated products
   */
  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ 
    summary: 'Delete category',
    description: 'Deletes a category if it has no associated products'
  })
  @ApiParam({ name: 'id', description: 'Category ID', type: 'number' })
  @ApiResponse({
    status: 200,
    description: 'Category deleted successfully'
  })
  @ApiResponse({
    status: 404,
    description: 'Category not found'
  })
  @ApiResponse({
    status: 409,
    description: 'Cannot delete category with associated products'
  })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.categoriesService.remove(id);
  }
}
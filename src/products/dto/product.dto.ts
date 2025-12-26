import { IsString, IsNotEmpty, IsNumber, IsPositive, IsOptional, Min, Max, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';

/**
 * Data Transfer Object for creating new products
 * Validates all required product fields with proper constraints
 */
export class CreateProductDto {
  @ApiProperty({ 
    example: 'iPhone 15 Pro',
    description: 'Product name (required, max 255 characters)',
    maxLength: 255
  })
  @IsString()
  @IsNotEmpty({ message: 'Product name is required' })
  name: string;

  @ApiPropertyOptional({ 
    example: 'path/to/image.jpg',
    description: 'Product image path (optional)'
  })
  @IsOptional()
  @IsString()
  image?: string;

  @ApiProperty({ 
    example: 999.99,
    description: 'Product price (required, must be positive)',
    minimum: 0.01
  })
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Price must be a valid number with max 2 decimal places' })
  @IsPositive({ message: 'Price must be positive' })
  @Type(() => Number)
  price: number;

  @ApiProperty({ 
    example: 1,
    description: 'Category ID (required, must exist)',
    minimum: 1
  })
  @IsNumber({}, { message: 'Category ID must be a number' })
  @IsPositive({ message: 'Category ID must be positive' })
  @Type(() => Number)
  categoryId: number;
}

/**
 * Data Transfer Object for updating existing products
 * All fields are optional for partial updates
 */
export class UpdateProductDto {
  @ApiPropertyOptional({ 
    example: 'Updated iPhone 15 Pro',
    description: 'Updated product name (optional, max 255 characters)'
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Product name cannot be empty' })
  name?: string;

  @ApiPropertyOptional({ 
    example: 'path/to/updated-image.jpg',
    description: 'Updated product image path (optional)'
  })
  @IsOptional()
  @IsString()
  image?: string;

  @ApiPropertyOptional({ 
    example: 899.99,
    description: 'Updated product price (optional, must be positive)'
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Price must be a valid number with max 2 decimal places' })
  @IsPositive({ message: 'Price must be positive' })
  @Type(() => Number)
  price?: number;

  @ApiPropertyOptional({ 
    example: 2,
    description: 'Updated category ID (optional, must exist)'
  })
  @IsOptional()
  @IsNumber({}, { message: 'Category ID must be a number' })
  @IsPositive({ message: 'Category ID must be positive' })
  @Type(() => Number)
  categoryId?: number;
}

/**
 * Enum for product sorting options
 */
export enum ProductSortBy {
  PRICE_ASC = 'price_asc',
  PRICE_DESC = 'price_desc',
  NAME_ASC = 'name_asc',
  NAME_DESC = 'name_desc',
  CREATED_ASC = 'created_asc',
  CREATED_DESC = 'created_desc',
}

/**
 * Data Transfer Object for product list queries
 * Supports pagination, sorting, and filtering
 */
export class ProductQueryDto {
  @ApiPropertyOptional({ 
    example: 1,
    description: 'Page number (default: 1)',
    minimum: 1
  })
  @IsOptional()
  @Type(() => Number)
  @Min(1, { message: 'Page must be at least 1' })
  page?: number = 1;

  @ApiPropertyOptional({ 
    example: 10,
    description: 'Items per page (default: 10, max: 100)',
    minimum: 1,
    maximum: 100
  })
  @IsOptional()
  @Type(() => Number)
  @Min(1, { message: 'Limit must be at least 1' })
  @Max(100, { message: 'Limit cannot exceed 100' })
  limit?: number = 10;

  @ApiPropertyOptional({ 
    example: 'iPhone',
    description: 'Search term for product name'
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim())
  search?: string;

  @ApiPropertyOptional({ 
    example: 'Electronics',
    description: 'Filter by category name'
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim())
  category?: string;

  @ApiPropertyOptional({ 
    example: ProductSortBy.PRICE_ASC,
    description: 'Sort products by specified field and order',
    enum: ProductSortBy
  })
  @IsOptional()
  @IsEnum(ProductSortBy, { message: 'Invalid sort option' })
  sortBy?: ProductSortBy = ProductSortBy.CREATED_DESC;

  @ApiPropertyOptional({ 
    example: 100,
    description: 'Minimum price filter'
  })
  @IsOptional()
  @Type(() => Number)
  @Min(0, { message: 'Minimum price cannot be negative' })
  minPrice?: number;

  @ApiPropertyOptional({ 
    example: 1000,
    description: 'Maximum price filter'
  })
  @IsOptional()
  @Type(() => Number)
  @Min(0, { message: 'Maximum price cannot be negative' })
  maxPrice?: number;
}
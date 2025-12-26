import { IsString, IsNotEmpty, MaxLength, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Data Transfer Object for creating new categories
 * Validates category name with length constraints
 */
export class CreateCategoryDto {
  @ApiProperty({ 
    example: 'Electronics',
    description: 'Category name (required, max 255 characters)',
    maxLength: 255
  })
  @IsString()
  @IsNotEmpty({ message: 'Category name is required' })
  @MaxLength(255, { message: 'Category name cannot exceed 255 characters' })
  name: string;
}

/**
 * Data Transfer Object for updating existing categories
 * All fields are optional for partial updates
 */
export class UpdateCategoryDto {
  @ApiPropertyOptional({ 
    example: 'Updated Electronics',
    description: 'Updated category name (optional, max 255 characters)',
    maxLength: 255
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Category name cannot be empty' })
  @MaxLength(255, { message: 'Category name cannot exceed 255 characters' })
  name?: string;
}
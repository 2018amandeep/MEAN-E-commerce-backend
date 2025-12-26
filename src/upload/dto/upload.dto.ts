import { IsOptional, IsString, IsNumber, IsPositive, ValidateNested, IsArray } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for bulk product upload validation
 */
export class BulkProductDto {
  @ApiProperty({ example: 'Product Name' })
  @IsString()
  name: string;

  @ApiProperty({ example: 999.99 })
  @IsNumber()
  @IsPositive()
  @Type(() => Number)
  price: number;

  @ApiProperty({ example: 'Electronics' })
  @IsString()
  categoryName: string;

  @ApiProperty({ example: 'image.jpg', required: false })
  @IsOptional()
  @IsString()
  image?: string;
}

export class BulkUploadResponseDto {
  @ApiProperty({ example: 'Upload completed successfully' })
  message: string;

  @ApiProperty({ example: 150 })
  processed: number;

  @ApiProperty({ example: 5 })
  failed: number;

  @ApiProperty({ example: ['Row 2: Invalid price', 'Row 5: Category not found'] })
  @IsOptional()
  errors?: string[];
}
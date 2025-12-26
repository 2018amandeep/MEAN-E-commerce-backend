import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { Product } from '../database/entities/product.entity';
import { Category } from '../database/entities/category.entity';

/**
 * Products Module
 * Configures product management functionality with advanced querying capabilities
 * Provides CRUD operations, search, filtering, and pagination for products
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([Product, Category]), // Register entities
  ],
  controllers: [ProductsController],
  providers: [ProductsService],
  exports: [ProductsService], // Export for use in other modules
})
export class ProductsModule {}
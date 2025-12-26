import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoriesService } from './categories.service';
import { CategoriesController } from './categories.controller';
import { Category } from '../database/entities/category.entity';

/**
 * Categories Module
 * Configures category management functionality
 * Provides CRUD operations for product categories
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([Category]), // Register Category entity
  ],
  controllers: [CategoriesController],
  providers: [CategoriesService],
  exports: [CategoriesService], // Export for use in other modules
})
export class CategoriesModule {}
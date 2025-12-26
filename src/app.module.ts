import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { AuthModule } from './auth/auth.module';
import { CategoriesModule } from './categories/categories.module';
import { ProductsModule } from './products/products.module';
import { UploadModule } from './upload/upload.module';
import { ReportsModule } from './reports/reports.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { databaseConfig } from './database/database.config';

/**
 * Main Application Module
 * Configures all feature modules, database connection, and global settings
 * Optimized for high-performance e-commerce operations
 */
@Module({
  imports: [
    // Environment configuration
    ConfigModule.forRoot({
      isGlobal: true, // Make config available globally
      envFilePath: ['.env.local', '.env'], // Load environment files
    }),

    // Database configuration with connection pooling
    TypeOrmModule.forRoot(databaseConfig),

    // Feature modules
    AuthModule,
    CategoriesModule,
    ProductsModule,
    UploadModule,
    ReportsModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard, // Apply JWT guard globally
    },
  ],
})
export class AppModule {}
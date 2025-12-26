import { Injectable, BadRequestException} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as csv from 'csv-parser';
import * as XLSX from 'xlsx';
import * as fs from 'fs';
import { Readable } from 'stream';
import { Product } from '../database/entities/product.entity';
import { Category } from '../database/entities/category.entity';
import { CreateProductDto } from '../products/dto/product.dto';
import { BulkUploadResponseDto } from './dto/upload.dto';

@Injectable()
export class UploadService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
  ) {}

  async processBulkUpload(filePath: string, userId: number): Promise<BulkUploadResponseDto> {
    const fileExtension = filePath.split('.').pop()?.toLowerCase();
    let products: any[] = [];

    try {
      if (fileExtension === 'csv') {
        products = await this.parseCSV(filePath);
      } else if (fileExtension === 'xlsx') {
        products = await this.parseXLSX(filePath);
      } else {
        throw new BadRequestException('Unsupported file format');
      }

      const result = await this.processProducts(products, userId);
      
      // Clean up uploaded file
      fs.unlinkSync(filePath);
      
      return result;
    } catch (error) {
      // Clean up file on error
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      throw error;
    }
  }

  private async parseCSV(filePath: string): Promise<any[]> {
    return new Promise((resolve, reject) => {
      const results: any[] = [];
      (fs.createReadStream(filePath) as any)
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', () => resolve(results))
        .on('error', reject);
    });
  }

  private async parseXLSX(filePath: string): Promise<any[]> {
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    return XLSX.utils.sheet_to_json(worksheet);
  }

  private async processProducts(products: any[], userId: number): Promise<BulkUploadResponseDto> {
    const categories = await this.categoryRepository.find();
    const categoryMap = new Map(categories.map(cat => [cat.name.toLowerCase(), cat.id]));
    
    const validProducts: CreateProductDto[] = [];
    const errors: string[] = [];
    
    products.forEach((product, index) => {
      const rowNum = index + 2; // Account for header row
      
      try {
        const categoryId = categoryMap.get(product.categoryName?.toLowerCase());
        if (!categoryId) {
          errors.push(`Row ${rowNum}: Category '${product.categoryName}' not found`);
          return;
        }

        if (!product.name || !product.price) {
          errors.push(`Row ${rowNum}: Missing required fields (name, price)`);
          return;
        }

        const price = parseFloat(product.price);
        if (isNaN(price) || price <= 0) {
          errors.push(`Row ${rowNum}: Invalid price`);
          return;
        }

        validProducts.push({
          name: product.name.trim(),
          price,
          categoryId,
          image: product.image?.trim() || null,
        });
      } catch (error) {
        errors.push(`Row ${rowNum}: ${error.message}`);
      }
    });

    // Batch insert valid products
    let processed = 0;
    if (validProducts.length > 0) {
      const batchSize = 1000;
      for (let i = 0; i < validProducts.length; i += batchSize) {
        const batch = validProducts.slice(i, i + batchSize);
        const productEntities = batch.map(productData => 
          this.productRepository.create({
            ...productData,
            createdById: userId,
          })
        );
        await this.productRepository.save(productEntities);
        processed += batch.length;
      }
    }

    return {
      message: `Upload completed. ${processed} products processed successfully.`,
      processed,
      failed: errors.length,
      errors: errors.length > 0 ? errors : undefined,
    };
  }
}
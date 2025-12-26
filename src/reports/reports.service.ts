import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as XLSX from 'xlsx';
import { Product } from '../database/entities/product.entity';
import { ProductQueryDto } from '../products/dto/product.dto';
import { Response } from 'express';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) {}

  async generateProductReport(queryDto: ProductQueryDto, format: 'csv' | 'xlsx', res: Response) {
    const queryBuilder = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.createdBy', 'createdBy');

    // Apply filters
    if (queryDto.search) {
      queryBuilder.andWhere('LOWER(product.name) LIKE LOWER(:search)', {
        search: `%${queryDto.search}%`,
      });
    }

    if (queryDto.category) {
      queryBuilder.andWhere('LOWER(category.name) LIKE LOWER(:category)', {
        category: `%${queryDto.category}%`,
      });
    }

    if (queryDto.minPrice !== undefined) {
      queryBuilder.andWhere('product.price >= :minPrice', { minPrice: queryDto.minPrice });
    }

    if (queryDto.maxPrice !== undefined) {
      queryBuilder.andWhere('product.price <= :maxPrice', { maxPrice: queryDto.maxPrice });
    }

    // Get all products for report
    const products = await queryBuilder.getMany();

    // Transform data for export
    const reportData = products.map(product => ({
      'Product ID': product.uniqueId,
      'Product Name': product.name,
      'Price': product.price,
      'Category': product.category?.name || 'N/A',
      'Image': product.image || 'N/A',
      'Created By': product.createdBy?.email || 'N/A',
      'Created At': new Date(product.createdAt).toISOString(),
    }));

    if (format === 'csv') {
      this.generateCSV(reportData, res);
    } else {
      this.generateXLSX(reportData, res);
    }
  }

  private generateCSV(data: any[], res: Response) {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const csv = XLSX.utils.sheet_to_csv(worksheet);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="products-${Date.now()}.csv"`);
    res.send(csv);
  }

  private generateXLSX(data: any[], res: Response) {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Products');

    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="products-${Date.now()}.xlsx"`);
    res.send(buffer);
  }
}
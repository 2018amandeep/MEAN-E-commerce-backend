import { Controller, Get, Query, Res, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { Response } from 'express';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { ProductQueryDto } from '../products/dto/product.dto';

@ApiTags('Reports')
@Controller('reports')
@UseGuards(JwtAuthGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('products/csv')
  @ApiBearerAuth()
  @ApiOperation({ 
    summary: 'Download products report as CSV',
    description: 'Generates and downloads a CSV report of products with applied filters'
  })
  @ApiResponse({
    status: 200,
    description: 'CSV file download',
    headers: {
      'Content-Type': { description: 'text/csv' },
      'Content-Disposition': { description: 'attachment; filename="products.csv"' }
    }
  })
  async downloadProductsCSV(
    @Query() queryDto: ProductQueryDto,
    @Res() res: Response
  ) {
    return this.reportsService.generateProductReport(queryDto, 'csv', res);
  }

  @Get('products/xlsx')
  @ApiBearerAuth()
  @ApiOperation({ 
    summary: 'Download products report as XLSX',
    description: 'Generates and downloads an Excel report of products with applied filters'
  })
  @ApiResponse({
    status: 200,
    description: 'XLSX file download',
    headers: {
      'Content-Type': { description: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
      'Content-Disposition': { description: 'attachment; filename="products.xlsx"' }
    }
  })
  async downloadProductsXLSX(
    @Query() queryDto: ProductQueryDto,
    @Res() res: Response
  ) {
    return this.reportsService.generateProductReport(queryDto, 'xlsx', res);
  }
}
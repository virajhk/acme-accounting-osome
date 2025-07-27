import { Controller, Get, Post, HttpCode } from '@nestjs/common';
import { ReportsService } from './reports.service';

@Controller('api/v1/reports')
export class ReportsController {
  constructor(private reportsService: ReportsService) {}

  @Get()
  report() {
    return {
      'accounts.csv': this.reportsService.state('accounts'),
      'yearly.csv': this.reportsService.state('yearly'),
      'fs.csv': this.reportsService.state('fs'),
      'metrics': this.reportsService.getMetrics(),
    };
  }

  @Post()
  @HttpCode(202) // Changed from 201 to 202 (Accepted) to indicate async processing
  async generate() {
    // Start all processes asynchronously without waiting
    this.reportsService.generateAsync();
    
    return { 
      message: 'Report generation started',
      status: 'processing',
      timestamp: new Date().toISOString()
    };
  }
}

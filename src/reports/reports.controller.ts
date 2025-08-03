import { Controller, Get, Post, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ReportsService } from './reports.service';

@ApiTags('reports')
@Controller('api/v1/reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get()
  @ApiOperation({ summary: 'Get report generation status and metrics' })
  @ApiResponse({ 
    status: 200, 
    description: 'Report status and metrics',
    schema: {
      type: 'object',
      properties: {
        'accounts.csv': { type: 'string' },
        'yearly.csv': { type: 'string' },
        'fs.csv': { type: 'string' },
        metrics: {
          type: 'object',
          properties: {
            lastRun: { type: 'string', nullable: true },
            totalRuns: { type: 'number' },
            averageTime: { type: 'number' },
            lastProcessingTime: { type: 'number' },
            errors: { type: 'number' },
          },
        },
      },
    },
  })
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
  @ApiOperation({ summary: 'Start report generation process' })
  @ApiResponse({ 
    status: 202, 
    description: 'Report generation started successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
        status: { type: 'string' },
        timestamp: { type: 'string', format: 'date-time' },
      },
    },
  })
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

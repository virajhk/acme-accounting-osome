import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { User } from '../../db/models/User';
import { HealthStatusDto } from '../common/dto/health-status.dto';
import * as fs from 'fs';
import * as os from 'os';

@Injectable()
export class HealthcheckService {
  private readonly logger = new Logger(HealthcheckService.name);

  constructor(
    @InjectModel(User)
    private readonly userModel: typeof User,
  ) {}

  async getHealth(): Promise<HealthStatusDto> {
    const startTime = Date.now();
    
    // Check database connectivity
    const databaseStatus = await this.checkDatabase();
    
    // Check filesystem
    const filesystemStatus = this.checkFilesystem();
    
    // Get memory usage
    const memoryStatus = this.getMemoryStatus();
    
    const overallStatus = databaseStatus.status === 'connected' && 
                         filesystemStatus.tmpDir && 
                         filesystemStatus.outputDir
                         ? 'healthy' : 'unhealthy';

    return {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      database: databaseStatus,
      filesystem: filesystemStatus,
      memory: memoryStatus,
      version: process.env.npm_package_version || '1.0.0',
    };
  }

  private async checkDatabase(): Promise<{ status: 'connected' | 'disconnected'; responseTime?: number }> {
    try {
      const startTime = Date.now();
      await this.userModel.findOne({ limit: 1 });
      const responseTime = Date.now() - startTime;
      
      this.logger.debug(`Database health check passed in ${responseTime}ms`);
      return { status: 'connected', responseTime };
    } catch (error) {
      this.logger.error('Database health check failed', error);
      return { status: 'disconnected' };
    }
  }

  private checkFilesystem(): { tmpDir: boolean; outputDir: boolean } {
    try {
      const tmpDirExists = fs.existsSync('tmp');
      const outputDirExists = fs.existsSync('out');
      
      // Create directories if they don't exist
      if (!tmpDirExists) {
        fs.mkdirSync('tmp', { recursive: true });
      }
      if (!outputDirExists) {
        fs.mkdirSync('out', { recursive: true });
      }
      
      return {
        tmpDir: fs.existsSync('tmp'),
        outputDir: fs.existsSync('out'),
      };
    } catch (error) {
      this.logger.error('Filesystem health check failed', error);
      return { tmpDir: false, outputDir: false };
    }
  }

  private getMemoryStatus() {
    const totalMemory = os.totalmem();
    const freeMemory = os.freemem();
    const usedMemory = totalMemory - freeMemory;
    const memoryPercentage = (usedMemory / totalMemory) * 100;

    return {
      used: Math.round(usedMemory / 1024 / 1024), // MB
      free: Math.round(freeMemory / 1024 / 1024), // MB
      total: Math.round(totalMemory / 1024 / 1024), // MB
      percentage: Math.round(memoryPercentage * 100) / 100,
    };
  }
} 
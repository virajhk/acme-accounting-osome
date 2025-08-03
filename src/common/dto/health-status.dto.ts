import { ApiProperty } from '@nestjs/swagger';

export class DatabaseHealthDto {
  @ApiProperty({ enum: ['connected', 'disconnected'] })
  status: 'connected' | 'disconnected';

  @ApiProperty({ required: false })
  responseTime?: number;
}

export class FilesystemHealthDto {
  @ApiProperty()
  tmpDir: boolean;

  @ApiProperty()
  outputDir: boolean;
}

export class MemoryStatusDto {
  @ApiProperty()
  used: number;

  @ApiProperty()
  free: number;

  @ApiProperty()
  total: number;

  @ApiProperty()
  percentage: number;
}

export class HealthStatusDto {
  @ApiProperty({ enum: ['healthy', 'unhealthy'] })
  status: 'healthy' | 'unhealthy';

  @ApiProperty()
  timestamp: string;

  @ApiProperty()
  uptime: number;

  @ApiProperty({ type: DatabaseHealthDto })
  database: DatabaseHealthDto;

  @ApiProperty({ type: FilesystemHealthDto })
  filesystem: FilesystemHealthDto;

  @ApiProperty({ type: MemoryStatusDto })
  memory: MemoryStatusDto;

  @ApiProperty()
  version: string;
} 
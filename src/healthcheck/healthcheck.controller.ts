import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { HealthcheckService } from './healthcheck.service';
import { HealthStatusDto } from '../common/dto/health-status.dto';

@ApiTags('healthcheck')
@Controller('api/v1/healthcheck')
export class HealthcheckController {
  constructor(private readonly healthcheckService: HealthcheckService) {}

  @Get()
  @ApiOperation({ summary: 'Get application health status' })
  @ApiResponse({ 
    status: 200, 
    description: 'Application health information',
    type: HealthStatusDto,
  })
  async ping(): Promise<HealthStatusDto> {
    return this.healthcheckService.getHealth();
  }
}

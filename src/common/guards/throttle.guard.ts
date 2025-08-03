import { Injectable, ExecutionContext } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { Request } from 'express';

@Injectable()
export class CustomThrottlerGuard extends ThrottlerGuard {
  protected async getTracker(req: Request): Promise<string> {
    // Track by IP address and user agent for better identification
    return `${req.ip}-${req.get('User-Agent') || 'unknown'}`;
  }

  protected async shouldSkip(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    
    // Skip throttling for health check endpoints
    if (request.url.includes('/healthcheck')) {
      return true;
    }

    return false;
  }
} 
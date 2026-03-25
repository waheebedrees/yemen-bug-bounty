// src/common/guards/rate-limit.guard.ts
import { Injectable, ExecutionContext } from '@nestjs/common';
import {
  ThrottlerGuard,
  ThrottlerException,
  ThrottlerRequest,
} from '@nestjs/throttler';
import { Reflector } from '@nestjs/core';
import {
  RATE_LIMIT_KEY,
  RateLimitOptions,
} from '../decorators/rate-limit.decorator';

@Injectable()
export class RateLimitGuard extends ThrottlerGuard {
  constructor(
    protected readonly options: any,
    protected readonly storageService: any,
    protected readonly reflector: Reflector,
  ) {
    super(options, storageService, reflector);
  }

  async handleRequest(requestProps: ThrottlerRequest): Promise<boolean> {
    const { context, limit, ttl, throttler } = requestProps;

    // Get custom rate limit options from decorator
    const options = this.reflector.getAllAndOverride<RateLimitOptions>(
      RATE_LIMIT_KEY,
      [context.getHandler(), context.getClass()],
    );

    let finalLimit = limit;
    let finalTtl = ttl;

    // If custom options exist, use them instead
    if (options) {
      finalLimit = options.limit;
      finalTtl = options.ttl;
    }

    const { req, res } = this.getRequestResponse(context);
    const tracker = this.getTracker(req);

    try {
      // Use the storage service to increment the counter
      const record = await this.storageService.increment(
        `${throttler.name}:${tracker}`,
        finalTtl,
        finalLimit,
        finalTtl,
        throttler.name,
      );

      if (record.totalHits > finalLimit) {
        res.header('Retry-After', Math.ceil(record.timeToExpire / 1000));
        throw new ThrottlerException(this.errorMessage);
      }

      // Add rate limit headers
      res.header('X-RateLimit-Limit', finalLimit);
      res.header(
        'X-RateLimit-Remaining',
        Math.max(0, finalLimit - record.totalHits),
      );
      res.header('X-RateLimit-Reset', record.timeToExpire);

      return true;
    } catch (error) {
      if (error instanceof ThrottlerException) {
        throw error;
      }
      // Log error but allow request to proceed
      console.error('Rate limiting error:', error);
      return true;
    }
  }
}

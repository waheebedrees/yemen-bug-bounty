// import { Injectable } from '@nestjs/common';
// import { InjectRedis } from '@nestjs-modules/ioredis';
// import Redis from 'ioredis';
// import { ConfigService } from '@nestjs/config';

// @Injectable()
// export class RateLimiterService {
//   constructor(
//     @InjectRedis() private readonly redis: Redis,
//     private configService: ConfigService,
//   ) {}

//   async isRateLimited(
//     key: string,
//     ttlSeconds: number = 60,
//     maxRequests: number = 10,
//   ): Promise<boolean> {
//     const current = await this.redis.get(key);
//     const currentCount = current ? parseInt(current, 10) : 0;

//     if (currentCount >= maxRequests) {
//       return true;
//     }

//     if (currentCount === 0) {
//       await this.redis.setex(key, ttlSeconds, '1');
//     } else {
//       await this.redis.incr(key);
//     }

//     return false;
//   }

//   async increment(key: string, ttlSeconds: number = 300): Promise<void> {
//     const exists = await this.redis.exists(key);

//     if (exists) {
//       await this.redis.incr(key);
//     } else {
//       await this.redis.setex(key, ttlSeconds, '1');
//     }
//   }

//   async reset(key: string): Promise<void> {
//     await this.redis.del(key);
//   }

//   async getRemainingAttempts(
//     key: string,
//     maxRequests: number = 10,
//   ): Promise<number> {
//     const current = await this.redis.get(key);
//     const currentCount = current ? parseInt(current, 10) : 0;

//     return Math.max(0, maxRequests - currentCount);
//   }

//   async getTimeToReset(key: string): Promise<number> {
//     const ttl = await this.redis.ttl(key);
//     return ttl > 0 ? ttl : 0;
//   }
// }

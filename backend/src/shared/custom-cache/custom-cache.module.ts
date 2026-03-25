// custom-cache.module.ts
import { Module, Global, DynamicModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';
import { RedisService } from './redis.service';
import { CacheService } from './cache.service';
import { CacheModule } from '@nestjs/cache-manager';

export const REDIS_CLIENT = 'REDIS_CLIENT';
export const REDIS_OPTIONS = 'REDIS_OPTIONS';

export interface RedisModuleOptions {
  host: string;
  port: number;
  password?: string;
  db?: number;
  keyPrefix?: string;
  ttl?: number;
}

@Global()
@Module({})
export class CustomCacheModule {
  static forRootAsync(options: {
    useFactory: (
      ...args: any[]
    ) => RedisModuleOptions | Promise<RedisModuleOptions>;
    inject?: any[];
  }): DynamicModule {
    return {
      module: CustomCacheModule,
      imports: [
        ConfigModule,
        CacheModule.register({
          ttl: 300, // seconds
          max: 100, // maximum number of items in cache
        }),
      ],
      providers: [
        {
          provide: REDIS_OPTIONS,
          useFactory: options.useFactory,
          inject: options.inject || [],
        },
        {
          provide: REDIS_CLIENT,
          useFactory: async (redisOptions: RedisModuleOptions) => {
            const client = new Redis({
              host: redisOptions.host,
              port: redisOptions.port,
              // password: redisOptions.password,
              db: redisOptions.db,
              keyPrefix: redisOptions.keyPrefix,
              lazyConnect: true,
              retryStrategy: (times) => {
                return Math.min(times * 50, 2000);
              },
            });

            // Test the connection
            await client.ping();
            return client;
          },
          inject: [REDIS_OPTIONS],
        },
        RedisService,
        CacheService,
      ],
      exports: [RedisService, CacheService, REDIS_CLIENT],
    };
  }
}

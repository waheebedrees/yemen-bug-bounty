import { Injectable, Inject, Logger, OnModuleDestroy } from '@nestjs/common';
import { Redis } from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);

  constructor(@Inject('REDIS_CLIENT') private readonly redisClient: Redis) {}

  async onModuleDestroy() {
    await this.redisClient.quit();
  }

  /**
   * Get a value by key.
   */
  async get(key: string): Promise<string | null> {
    return this.redisClient.get(key);
  }

  /**
   * Set a key-value pair with optional expiration (seconds).
   */
  async set(key: string, value: string, ttl?: number): Promise<'OK'> {
    if (ttl) {
      return this.redisClient.set(key, value, 'EX', ttl);
    }
    return this.redisClient.set(key, value);
  }

  /**
   * Delete a key.
   */
  async del(key: string): Promise<number> {
    return this.redisClient.del(key);
  }

  /**
   * Set expiration on an existing key.
   */
  async expire(key: string, ttl: number): Promise<number> {
    return this.redisClient.expire(key, ttl);
  }

  /**
   * Get multiple keys.
   */
  async mget(keys: string[]): Promise<(string | null)[]> {
    return this.redisClient.mget(keys);
  }

  /**
   * Increment a value.
   */
  async incr(key: string): Promise<number> {
    return this.redisClient.incr(key);
  }

  /**
   * Check if a key exists.
   */
  async exists(key: string): Promise<number> {
    return this.redisClient.exists(key);
  }

  /**
   * Get all keys matching a pattern.
   */
  async keys(pattern: string): Promise<string[]> {
    return this.redisClient.keys(pattern);
  }

  /**
   * Flush all data (use with caution).
   */
  async flushall(): Promise<'OK'> {
    return this.redisClient.flushall();
  }

  /**
   * Get the underlying Redis client for advanced usage.
   */
  getClient(): Redis {
    return this.redisClient;
  }
}

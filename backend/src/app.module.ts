import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD, APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { ThrottlerStorageRedisService } from '@nest-lab/throttler-storage-redis';
import Redis from 'ioredis';

import { DatabaseModule } from './database/database.module';
import { databaseConfig } from './database/config/database.config';
import { RequestLoggerMiddleware } from './common/request-logger/request-logger.middleware';
import { AuthGuard } from './common/guards/auth.guard';
import { SessionMiddleware } from './common/middleware/session.middleware';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { RateLimitGuard } from './common/guards/rate-limit.guard';
import { AuditModule } from './shared/audit/audit.module';
import { JobModule } from './shared/job/job.module';
import { NotificationModule } from './shared/notification/notification.module';
import { FileModule } from './shared/file/file.module';
import { SystemModule } from './shared/system/system.module';
import { VerificationModule } from './modules/verification/verification.module';
import { InstitutionModule } from './modules/institution/institution.module';
import { ProgramModule } from './modules/program/program.module';
import { ReportModule } from './modules/report/report.module';
import { BountyModule } from './modules/bounty/bounty.module';
import { PaymentModule } from './modules/payment/payment.module';
import { AuthModule } from './modules/auth/auth.module';
import { SessionModule } from './modules/session/session.module';
import { RbacModule } from './modules/rbac/rbac.module';
import { UserModule } from './modules/user/user.module';
import { MfaModule } from './modules/auth/mfa/mfa.module';
import { CustomCacheModule } from './shared/custom-cache/custom-cache.module';
import { MessagingModule } from './shared/messaging/messaging.module';
import { DeviceModule } from './shared/device/device.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig],
      expandVariables: true,
      envFilePath: ['.env'],
    }),

    // ThrottlerModule with Redis
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const redisPassword = configService.get('REDIS_PASSWORD');

        const redis = new Redis({
          host: configService.get('REDIS_HOST', 'localhost'),
          port: configService.get('REDIS_PORT', 6379),
          password: '',
          // password: redisPassword || undefined, // Only set if exists
          db: configService.get('REDIS_DB', 0),
          keyPrefix: 'throttle:',
          retryStrategy: (times) => Math.min(times * 50, 2000),
          // Add connection timeout
          connectTimeout: 10000,
          // Enable ready check
          enableReadyCheck: true,
          // Add max retries
          maxRetriesPerRequest: 3,
        });

        // Handle Redis connection errors
        redis.on('error', (error) => {
          console.error('Redis connection error (Throttler):', error.message);
        });

        redis.on('connect', () => {
          console.log('✅ Redis connected successfully (Throttler)');
        });

        return {
          throttlers: [
            {
              name: 'default',
              limit: configService.get('THROTTLE_LIMIT', 60),
              ttl: configService.get('THROTTLE_TTL', 60) * 1000,
            },
          ],
          storage: new ThrottlerStorageRedisService(redis),
        };
      },
    }),

    // CustomCacheModule with Redis
    CustomCacheModule.forRootAsync({
      useFactory: (configService: ConfigService) => ({
        host: configService.get('REDIS_HOST', 'localhost'),
        port: configService.get('REDIS_PORT', 6379),
        password: '',
        db: configService.get('REDIS_DB', 0),
        keyPrefix: configService.get('REDIS_KEY_PREFIX', 'ybb:'),
        ttl: configService.get('REDIS_DEFAULT_TTL', 3600),
        // Add retry strategy
        retryStrategy: (times: number) => {
          if (times > 3) {
            console.error('Redis connection failed after 3 retries');
            return null; // Stop retrying
          }
          return Math.min(times * 100, 3000);
        },
      }),
      inject: [ConfigService],
    }),

    DatabaseModule,
    RbacModule,
    UserModule,
    AuthModule,
    AuditModule,
    JobModule,
    NotificationModule,
    FileModule,
    SystemModule,
    VerificationModule,
    InstitutionModule,
    ProgramModule,
    ReportModule,
    BountyModule,
    PaymentModule,
    SessionModule,
    MfaModule,
    DeviceModule,
    MessagingModule,
  ],

  providers: [
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RateLimitGuard,
    },
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestLoggerMiddleware).forRoutes('*');
    // consumer.apply(RequestLoggerMiddleware, SessionMiddleware).forRoutes('*');
  }
}

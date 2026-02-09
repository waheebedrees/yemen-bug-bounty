import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { User } from 'src/database/entities/user.entity';
import { Session } from 'src/database/entities/user-session.entity';
import { SessionService } from './services/session.service';
import { CookieService } from './services/cookie.service';
import { DeviceFingerprintService } from './services/device-fingerprint.service';
import { SessionCleanupService } from './services/session-cleanup.service';
import { APP_GUARD, APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Session]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret:
          configService.get<string>('JWT_ACCESS_SECRET') ||
          'default-secret-key',
        signOptions: {},
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    SessionService,
    CookieService,
    DeviceFingerprintService,
    SessionCleanupService,
  ],
  exports: [
    AuthService,
    SessionService,
    CookieService,
    TypeOrmModule, // Export TypeOrmModule if needed by other modules
  ],
})
export class AuthModule {}

import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { User } from 'src/database/entities/user.entity';
import { UserSession } from 'src/database/entities/UserSession.entity';
import { SessionService } from './services/session.service';
import { CookieService } from './services/cookie.service';
import { DeviceFingerprintService } from './services/device-fingerprint.service';
import { SessionCleanupService } from './services/session-cleanup.service';
import { RBACService } from './services/rbac.service';
import { CryptoModule } from 'src/security/crypto/crypto.module';
import { OtpServices } from './services/otp.service';
import { MfaService } from './services/mfa.service';
import { JwtModule } from '@nestjs/jwt';
import { CacheModule } from '@nestjs/cache-manager';
import { RolePermission, SystemRole, UserRole } from 'src/database/entities';

@Module({
  imports: [

    CacheModule.register({
      ttl: 300, // seconds
      max: 100, // maximum number of items in cache
    }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_ACCESS_SECRET'),
        signOptions: {
          expiresIn: 10,
          issuer: 'yemen-bug-bounty',
          audience: 'yemen-bug-bounty-users',
        },
      }),
    }),
    CryptoModule,
    TypeOrmModule.forFeature([User, UserSession, UserRole, SystemRole, RolePermission]),
  ],
  controllers: [AuthController],
  providers: [
    MfaService,
    OtpServices,
    AuthService,
    SessionService,
    CookieService,
    DeviceFingerprintService,
    SessionCleanupService,
    CacheModule,
    RBACService,
  ],
  exports: [AuthService, SessionService, CookieService, TypeOrmModule, CacheModule],
})
export class AuthModule {}

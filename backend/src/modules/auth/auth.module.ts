// auth.module.ts
import { forwardRef, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { CookieService } from './services/cookie.service';
import { DeviceFingerprintService } from './services/device-fingerprint.service';
import { SessionCleanupService } from '../session/session-cleanup.service';
import { CryptoModule } from 'src/security/crypto/crypto.module';
import { MfaService } from './services/mfa.service';
import { JwtModule } from '@nestjs/jwt';
import { SessionModule } from '../session/session.module';
import {
  PasswordResetToken,
  RolePermission,
  SessionActivity,
  SystemRole,
  User,
  UserRole,
  UserSession,
} from 'src/database/entities';
import { UserModule } from 'src/modules/user/user.module';
import { UserToken } from 'src/database/entities/user/user-token.entity';
import { NotificationModule } from 'src/shared/notification/notification.module';
import { RbacModule } from '../rbac/rbac.module';
import { MfaModule } from './mfa/mfa.module';
import { AuditModule } from 'src/shared/audit/audit.module';
import { AuthMapper } from './mappers/auth.mapper';

@Module({
  imports: [
    forwardRef(() => UserModule),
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
    TypeOrmModule.forFeature([
      User,
      UserSession,
      PasswordResetToken,
      UserRole,
      SessionActivity,
      SystemRole,
      RolePermission,
      UserToken,
    ]),
    SessionModule,
    AuditModule,
    MfaModule,
    NotificationModule,
    RbacModule,
  ],
  controllers: [AuthController],
  providers: [
    MfaService,
    AuthMapper,
    CookieService,
    DeviceFingerprintService,
    SessionCleanupService,
    AuthService,
  ],
  exports: [AuthService],
})
export class AuthModule {}

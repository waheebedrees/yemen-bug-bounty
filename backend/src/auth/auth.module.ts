import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { SessionService } from './services/session.service';
import { CookieService } from './services/cookie.service';
import { DeviceFingerprintService } from './services/device-fingerprint.service';
import { SessionCleanupService } from './services/session-cleanup.service';
import { CryptoModule } from 'src/security/crypto/crypto.module';
import { OtpServices } from './services/otp.service';
import { MfaService } from './services/mfa.service';
import { JwtModule } from '@nestjs/jwt';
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

@Module({
  imports: [
    UserModule,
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
      UserSession,
      SystemRole,
      RolePermission,
    ]),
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
  ],
  exports: [AuthService, SessionService, CookieService, TypeOrmModule],
})
export class AuthModule {}

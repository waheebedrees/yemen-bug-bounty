// src/auth/mfa/mfa.module.ts
import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CryptoModule } from 'src/security/crypto/crypto.module';
import { MfaService } from './mfa.service';
import { MfaController } from './mfa.controller';
import { TotpMfaProvider } from './providers/totp-mfa.provider';
import { SmsMfaProvider } from './providers/sms-mfa.provider';
import { EmailMfaProvider } from './providers/email-mfa.provider';
import { BackupCodeMfaProvider } from './providers/backup-code.provider';
import { CustomCacheModule } from 'src/shared/custom-cache/custom-cache.module';
import { User, UserMfaMethod, UserToken } from 'src/database/entities';
import { SessionModule } from 'src/modules/session/session.module';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JobModule } from 'src/shared/job/job.module';
import { NotificationModule } from 'src/shared/notification/notification.module';
@Module({
  imports: [
    forwardRef(() => JobModule),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET'),
        signOptions: {
          expiresIn: configService.get('JWT_MFA_EXPIRES_IN', '5m'),
        },
      }),
      inject: [ConfigService],
    }),
    TypeOrmModule.forFeature([User, UserMfaMethod, UserToken]),
    CryptoModule,
    CustomCacheModule,
    SessionModule,
    NotificationModule,
  ],
  controllers: [MfaController],
  providers: [
    MfaService,
    TotpMfaProvider,
    SmsMfaProvider,
    EmailMfaProvider,
    BackupCodeMfaProvider,
  ],
  exports: [MfaService],
})
export class MfaModule {}

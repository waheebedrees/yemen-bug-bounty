import { Module } from '@nestjs/common';
import { NotificationController } from './notification.controller';
import { NotificationService } from './notification.service';
import { OtpServices } from './service/otp.service';
import { FirebasePushProvider } from './providers/push.provider';
import { NodemailerEmailProvider } from './providers/email.provider';
import { TwilioSmsProvider } from './providers/sms.provider';
import { AxiosWebhookProvider } from './providers/webhook.provider';
import { InAppProvider } from './providers/in-app.provider';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  NotificationEntity,
  NotificationMessageEntity,
  NotificationTemplateEntity,
} from 'src/database/entities';
import { SessionModule } from 'src/modules/session/session.module';
import { RbacModule } from 'src/modules/rbac/rbac.module';
import { TemplateCache } from './service/templateCache';
import { ConfigService } from '@nestjs/config';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      NotificationMessageEntity,
      NotificationEntity,
      NotificationTemplateEntity,
    ]),

    SessionModule,
    RbacModule,
  ],
  controllers: [NotificationController],
  providers: [
    {
      provide: TemplateCache,
      useFactory: (configService: ConfigService) => {
        const maxSize = configService.get<number>(
          'TEMPLATE_CACHE_MAX_SIZE',
          100,
        );
        const ttl = configService.get<number>('TEMPLATE_CACHE_TTL'); // optional
        return new TemplateCache({ maxSize, ttl });
      },
      inject: [ConfigService],
    },
    OtpServices,
    NodemailerEmailProvider,
    TwilioSmsProvider,
    FirebasePushProvider,
    AxiosWebhookProvider,
    InAppProvider,
    NotificationService,
  ],

  exports: [NotificationService, OtpServices],
})
export class NotificationModule {}

import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as admin from 'firebase-admin';

export interface PushOptions {
  token: string; // device push token
  title: string;
  body: string;
  data?: Record<string, string>;
  imageUrl?: string;
}

export interface IPushProvider {
  sendPush(
    options: PushOptions,
  ): Promise<{ success: boolean; messageId?: string; error?: string }>;
}

@Injectable()
export class FirebasePushProvider implements IPushProvider {
  private readonly logger = new Logger(FirebasePushProvider.name);

  constructor(private configService: ConfigService) {
    if (!admin.apps.length) {
      const serviceAccount = this.configService.get('FIREBASE_SERVICE_ACCOUNT');
      if (serviceAccount) {
        admin.initializeApp({
          credential: admin.credential.cert(JSON.parse(serviceAccount)),
        });
      } else {
        this.logger.warn(
          'Firebase credentials missing – push notifications will be logged only',
        );
      }
    }
  }

  async sendPush(
    options: PushOptions,
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    if (!admin.apps.length) {
      this.logger.log(
        `[MOCK PUSH] To: ${options.token}, Title: ${options.title}, Body: ${options.body}`,
      );
      return { success: true };
    }

    try {
      const message: admin.messaging.Message = {
        token: options.token,
        notification: {
          title: options.title,
          body: options.body,
          imageUrl: options.imageUrl,
        },
        data: options.data,
      };
      const response = await admin.messaging().send(message);
      this.logger.log(`Push sent: ${response}`);
      return { success: true, messageId: response };
    } catch (error) {
      this.logger.error(`Push send failed: ${error.message}`, error.stack);
      return { success: false, error: error.message };
    }
  }
}

import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import twilio from 'twilio';

export interface SmsOptions {
  to: string;
  body: string;
  from?: string;
}

export interface ISmsProvider {
  sendSms(
    options: SmsOptions,
  ): Promise<{ success: boolean; messageId?: string; error?: string }>;
}

@Injectable()
export class TwilioSmsProvider implements ISmsProvider {
  private readonly logger = new Logger(TwilioSmsProvider.name);
  private readonly twilioClient;

  constructor(private configService: ConfigService) {
    const accountSid = this.configService.get('TWILIO_ACCOUNT_SID');
    const authToken = this.configService.get('TWILIO_AUTH_TOKEN');
    this.twilioClient = twilio(accountSid, authToken);
  }

  async sendSms(
    options: SmsOptions,
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    if (!this.twilioClient) {
      this.logger.log(`[MOCK SMS] To: ${options.to}, Body: ${options.body}`);
      return { success: true };
    }

    try {
      const from =
        options.from || this.configService.get('TWILIO_PHONE_NUMBER');
      const message = await this.twilioClient.messages.create({
        body: options.body,
        to: options.to,
        from,
      });
      this.logger.log(`SMS sent: ${message.sid}`);
      return { success: true, messageId: message.sid };
    } catch (error) {
      this.logger.error(`SMS send failed: ${error.message}`, error.stack);
      return { success: false, error: error.message };
    }
  }
}

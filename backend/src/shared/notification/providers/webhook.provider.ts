import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

export interface WebhookOptions {
  url: string;
  payload: any;
  headers?: Record<string, string>;
  secret?: string; // for signing
}

export interface IWebhookProvider {
  sendWebhook(
    options: WebhookOptions,
  ): Promise<{ success: boolean; statusCode?: number; error?: string }>;
}

@Injectable()
export class AxiosWebhookProvider implements IWebhookProvider {
  private readonly logger = new Logger(AxiosWebhookProvider.name);

  async sendWebhook(
    options: WebhookOptions,
  ): Promise<{ success: boolean; statusCode?: number; error?: string }> {
    try {
      const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
      };
      // Optional: add signature using secret
      if (options.secret) {
        const signature = this.generateSignature(
          options.payload,
          options.secret,
        );
        headers['X-Signature'] = signature;
      }

      const response = await axios.post(options.url, options.payload, {
        headers,
        timeout: 10000,
      });

      this.logger.log(
        `Webhook sent to ${options.url}, status: ${response.status}`,
      );
      return { success: true, statusCode: response.status };
    } catch (error) {
      this.logger.error(
        `Webhook send failed to ${options.url}: ${error.message}`,
      );
      return { success: false, error: error.message };
    }
  }

  private generateSignature(payload: any, secret: string): string {
    const crypto = require('crypto');
    const hmac = crypto.createHmac('sha256', secret);
    const data =
      typeof payload === 'string' ? payload : JSON.stringify(payload);
    hmac.update(data);
    return hmac.digest('hex');
  }
}

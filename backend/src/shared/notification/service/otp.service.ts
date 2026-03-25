import * as nodemailer from 'nodemailer';
import { Injectable, Logger } from '@nestjs/common';
import twilio from 'twilio';
import { randomInt } from 'crypto';
import { ConfigService } from '@nestjs/config';
import * as handlebars from 'handlebars';
import path from 'path';
import * as fs from 'fs';

export interface EmailOptions {
  to: string | string[];
  subject: string;
  template?: string;
  context?: Record<string, any>;
  text?: string;
  html?: string;
  attachments?: Array<{
    filename: string;
    content?: Buffer | string;
    path?: string;
    contentType?: string;
  }>;
}

@Injectable()
export class OtpServices {
  private readonly twilioClient;
  private readonly transporter;
  private templatesDir: string;

  private readonly logger: Logger = new Logger(OtpServices.name);
  constructor(private configService: ConfigService) {
    this.templatesDir = path.join(__dirname, '..', '..', 'email-templates');
    this.twilioClient = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN,
    );

    const smtpConfig = {
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT),
      secure: process.env.EMAIL_PORT === '465', // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    };

    this.transporter = nodemailer.createTransport(smtpConfig);
    // Verify connection
    this.transporter.verify((error) => {
      if (error) {
        this.logger.error('SMTP connection error:', error);
      } else {
        this.logger.log('SMTP connection established successfully');
      }
    });
  }

  private generateOtp(): string {
    const otp = randomInt(100000, 999999).toString(); // Generate a 6-digit OTP
    return otp;
  }

  async sendOtpToMobile(phoneNumber: string, code?: string): Promise<string> {
    let otp;
    if (code) {
      otp = code;
    } else {
      otp = this.generateOtp();
    }
    try {
      // Send OTP via SMS using Twilio
      await this.twilioClient.messages.create({
        body: `Your OTP is ${otp}`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: phoneNumber,
      });
      return otp; // Return OTP to save it for verification
    } catch (error) {
      console.error('Error sending OTP via SMS', error);
      throw new Error('Failed to send OTP via SMS');
    }
  }

  async sendOtpToEmail(email: string, code?: string): Promise<string> {
    let otp;
    if (code) {
      otp = code;
    } else {
      otp = this.generateOtp();
    }

    try {
      // Send OTP via email
      await this.transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Your OTP Code',
        text: `Your OTP is ${otp}`,
        html: `<p>Your OTP is <strong>${otp}</strong></p>`,
      });

      return otp; // Return OTP to save it for verification
    } catch (error) {
      console.error('Error sending OTP via email', error);
      throw new Error('Failed to send OTP via email');
    }
  }

  async sendEmail(options: EmailOptions): Promise<boolean> {
    try {
      const from = this.configService.get(
        'EMAIL_FROM',
        'Yemen Bug Bounty <noreply@yemen-bug-bounty.com>',
      );
      const mailOptions: nodemailer.SendMailOptions = {
        from,
        to: Array.isArray(options.to) ? options.to.join(', ') : options.to,
        subject: options.subject,
        text: options.text,
        html: options.html,
        attachments: options.attachments,
      };

      // If template is specified, load and compile it
      if (options.template) {
        const { html, text } = await this.compileTemplate(
          options.template,
          options.context || {},
        );
        mailOptions.html = html;
        mailOptions.text = text;
      }

      const info = await this.transporter.sendMail(mailOptions);
      this.logger.log(`Email sent to ${options.to}: ${info.messageId}`);
      return true;
    } catch (error) {
      this.logger.error('Failed to send email:', error);
      return false;
    }
  }

  async sendVerificationEmail(to: string, token: string): Promise<boolean> {
    const verificationUrl = `${this.configService.get('FRONTEND_URL')}/verify-email?token=${token}`;
    this.logger.debug(`Verification URL for ${to}: ${verificationUrl}`); // Add this
    return this.sendEmail({
      to,
      subject: 'Verify Your Email - Yemen Bug Bounty',
      template: 'verify-email',
      context: {
        verificationUrl,
        year: new Date().getFullYear(),
      },
    });
  }
  async sendPasswordResetEmail(to: string, token: string): Promise<boolean> {
    const resetUrl = `${this.configService.get('FRONTEND_URL')}/reset-password?token=${token}`;
    return this.sendEmail({
      to,
      subject: 'Reset Your Password - Yemen Bug Bounty',
      template: 'reset-password',
      context: {
        resetUrl,
        expiryHours: 1,
        year: new Date().getFullYear(),
      },
    });
  }
  async sendWelcomeEmail(to: string, username: string): Promise<boolean> {
    return this.sendEmail({
      to,
      subject: 'Welcome to Yemen Bug Bounty!',
      template: 'welcome',
      context: {
        username,
        dashboardUrl: `${this.configService.get('FRONTEND_URL')}/dashboard`,
        year: new Date().getFullYear(),
      },
    });
  }
  async sendAccountLockedEmail(to: string): Promise<boolean> {
    return this.sendEmail({
      to,
      subject: 'your account has been locked',
      template: 'welcome',
      context: {
        dashboardUrl: `${this.configService.get('FRONTEND_URL')}/dashboard`,
        year: new Date().getFullYear(),
      },
    });
  }

  async sendMfaEnabledEmail(to: string): Promise<boolean> {
    return this.sendEmail({
      to,
      subject: 'MFA Enabled - Yemen Bug Bounty',
      template: 'mfa-enabled',
      context: {
        year: new Date().getFullYear(),
      },
    });
  }

  async sendSecurityAlertEmail(
    to: string,
    alertType: string,
    details: any,
  ): Promise<boolean> {
    return this.sendEmail({
      to,
      subject: `Security Alert: ${alertType} - Yemen Bug Bounty`,
      template: 'security-alert',
      context: {
        alertType,
        details: JSON.stringify(details, null, 2),
        timestamp: new Date().toISOString(),
        year: new Date().getFullYear(),
      },
    });
  }

  async sendYemenVerificationEmail(to: string, details: any): Promise<boolean> {
    return this.sendEmail({
      to,
      subject: 'Yemen Verification Required - Yemen Bug Bounty',
      template: 'yemen-verification',
      context: {
        ...details,
        year: new Date().getFullYear(),
      },
    });
  }

  private async compileTemplate(
    templateName: string,
    context: Record<string, any>,
  ): Promise<{ html: string; text: string }> {
    let html = '';
    let text = '';

    try {
      const htmlTemplatePath = path.join(
        this.templatesDir,
        `${templateName}.html`,
      );
      const textTemplatePath = path.join(
        this.templatesDir,
        `${templateName}.txt`,
      );

      // Load HTML template or use fallback
      if (fs.existsSync(htmlTemplatePath)) {
        const htmlSource = await fs.promises.readFile(htmlTemplatePath, 'utf8');
        const htmlTemplate = handlebars.compile(htmlSource);
        html = htmlTemplate(context);
      } else {
        this.logger.warn(
          `HTML template ${templateName}.html not found, using fallback`,
        );
        html = this.getFallbackHtml(templateName, context);
      }

      // Load text template or use fallback
      if (fs.existsSync(textTemplatePath)) {
        const textSource = await fs.promises.readFile(textTemplatePath, 'utf8');
        const textTemplate = handlebars.compile(textSource);
        text = textTemplate(context);
      } else {
        this.logger.warn(
          `Text template ${templateName}.txt not found, using fallback`,
        );
        text = this.getFallbackText(templateName, context);
      }
    } catch (error) {
      this.logger.error(`Failed to compile template ${templateName}:`, error);
      html = this.getFallbackHtml(templateName, context);
      text = this.getFallbackText(templateName, context);
    }

    return { html, text };
  }

  private getFallbackHtml(
    templateName: string,
    context: Record<string, any>,
  ): string {
    const templates: Record<string, string> = {
      'verify-email': `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .button { display: inline-block; padding: 12px 24px; background-color: #007bff; 
                     color: white; text-decoration: none; border-radius: 4px; }
            .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; 
                     color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <h2>Verify Your Email</h2>
            <p>Please click the button below to verify your email address:</p>
            <p><a href="{{verificationUrl}}" class="button">Verify Email</a></p>
            <p>Or copy and paste this link in your browser:</p>
            <p><code>{{verificationUrl}}</code></p>
            <p>This link will expire in 24 hours.</p>
            <div class="footer">
              <p>&copy; {{year}} Yemen Bug Bounty Platform. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      'reset-password': `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .button { display: inline-block; padding: 12px 24px; background-color: #28a745; 
                     color: white; text-decoration: none; border-radius: 4px; }
            .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; 
                     color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <h2>Reset Your Password</h2>
            <p>You requested to reset your password. Click the button below to proceed:</p>
            <p><a href="{{resetUrl}}" class="button">Reset Password</a></p>
            <p>Or copy and paste this link in your browser:</p>
            <p><code>{{resetUrl}}</code></p>
            <p>This link will expire in {{expiryHours}} hour(s).</p>
            <p>If you didn't request this, please ignore this email.</p>
            <div class="footer">
              <p>&copy; {{year}} Yemen Bug Bounty Platform. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    const template =
      templates[templateName] ||
      `
      <!DOCTYPE html>
      <html>
      <body>
        <p>${JSON.stringify(context)}</p>
      </body>
      </html>
    `;

    return handlebars.compile(template)(context);
  }

  private getFallbackText(
    templateName: string,
    context: Record<string, any>,
  ): string {
    const templates: Record<string, string> = {
      'verify-email': `
        Verify Your Email
        
        Please use the following link to verify your email address:
        {{verificationUrl}}
        
        This link will expire in 24 hours.
        
        © {{year}} Yemen Bug Bounty Platform. All rights reserved.
      `,
      'reset-password': `
        Reset Your Password
        
        You requested to reset your password. Use the following link:
        {{resetUrl}}
        
        This link will expire in {{expiryHours}} hour(s).
        
        If you didn't request this, please ignore this email.
        
        © {{year}} Yemen Bug Bounty Platform. All rights reserved.
      `,
    };

    const template =
      templates[templateName] || JSON.stringify(context, null, 2);
    return handlebars.compile(template)(context);
  }
}

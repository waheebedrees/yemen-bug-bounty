import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CryptoService } from 'src/security/crypto/crypto.service';
import {
  MfaProvider,
  MfaSetupOptions,
} from '../interfaces/mfa-method.interface';
import { User, UserMfaMethod, UserToken } from 'src/database/entities';
import { RedisService } from 'src/shared/custom-cache/redis.service';
import { JobService } from 'src/shared/job/job.service';
import { JobType } from 'src/common/enums';
import { OtpServices } from 'src/shared/notification/service/otp.service';

@Injectable()
export class SmsMfaProvider implements MfaProvider {
  readonly type = 'sms';
  private readonly CHALLENGE_TTL = 5 * 60; // 5 minutes in seconds

  constructor(
    private otpService: OtpServices,
    private redisService: RedisService,
    private cryptoService: CryptoService,
    private jobService: JobService, // <-- inject
  ) {}

  async setup(
    user: User,
    options?: MfaSetupOptions,
  ): Promise<{ phoneNumber: string }> {
    const phoneNumber = options?.contact || user.phoneNumberHash;
    if (!phoneNumber) {
      throw new BadRequestException('No phone number available for SMS MFA');
    }
    return { phoneNumber: this.maskContact(phoneNumber) };
  }

  async verifySetup(
    user: User,
    method: UserMfaMethod,
    code: string,
  ): Promise<boolean> {
    const key = `mfa:setup:sms:${user.id}`;
    const stored = await this.redisService.get(key);
    if (!stored) return false;
    const [codeHash, contact] = stored.split('|');
    const isValid = await this.cryptoService.verifyPassword(code, codeHash);

    if (isValid) {
      const encryptedContact = await this.cryptoService.encrypt(contact);
      method.encryptedContact = JSON.stringify(encryptedContact);
      method.verified = true;
      await this.redisService.del(key);
      return true;
    }

    return false;
  }
  // async generateChallenge(user: User, method: UserMfaMethod, context?: any): Promise<void> {
  // let contact: string;
  //   if (method.encryptedContact) {
  //     const encrypted = JSON.parse(method.encryptedContact);
  //     contact = await this.cryptoService.decryptField(encrypted);
  //   } else {
  //     if(!user.phoneNumberHash)
  //       throw new BadRequestException('No phone number configured');
  //       contact = user.phoneNumberHash ;
  //   }
  //   const rawCode = await this.otpService.sendOtpToMobile(contact);
  //   const codeHash = await this.cryptoService.hashPassword(rawCode);
  //   const key = context?.sessionId
  //     ? `mfa:challenge:sms:${user.id}:${context.sessionId}`
  //     : `mfa:challenge:sms:${user.id}`;
  //   await this.redisService.set(key, codeHash, this.CHALLENGE_TTL);

  // }

  async generateChallenge(
    user: User,
    method: UserMfaMethod,
    context?: any,
  ): Promise<void> {
    let contact: string;
    if (method.encryptedContact) {
      const encrypted = JSON.parse(method.encryptedContact);
      contact = await this.cryptoService.decryptField(encrypted);
    } else {
      if (!user.phoneNumberHash)
        throw new BadRequestException('No phone number configured');
      contact = user.phoneNumberHash;
    }
    if (!contact) throw new BadRequestException('No phone number configured');

    // Generate OTP synchronously
    const rawCode = this.generateNumericCode(); // e.g., 6-digit
    const codeHash = await this.cryptoService.hashPassword(rawCode);

    // Store hash in Redis for later verification
    const key = context?.sessionId
      ? `mfa:challenge:sms:${user.id}:${context.sessionId}`
      : `mfa:challenge:sms:${user.id}`;
    await this.redisService.set(key, codeHash, this.CHALLENGE_TTL);

    // Enqueue background job to send the actual SMS
    await this.jobService.enqueueJob({
      jobType: JobType.SEND_OTP,
      payload: {
        contact,
        code: rawCode,
        method: 'sms',
      },
      createdBy: user.id,
      priority: 1, // high priority
    });
  }

  async verify(
    user: User,
    method: UserMfaMethod,
    code: string,
    context?: any,
  ): Promise<boolean> {
    const key = context?.sessionId
      ? `mfa:challenge:sms:${user.id}:${context.sessionId}`
      : `mfa:challenge:sms:${user.id}`;

    const storedHash = await this.redisService.get(key);
    if (!storedHash) return false;

    const isValid = await this.cryptoService.verifyPassword(code, storedHash);
    if (isValid) {
      await this.redisService.del(key);
      return true;
    }
    return false;
  }

  private generateNumericCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString(); // 6 digits
  }

  private maskContact(contact: string): string {
    // Simple masking: show last 4 digits
    return contact.replace(/(\+\d{2})\d{7,}(\d{2})/, '$1******$2');
  }
}

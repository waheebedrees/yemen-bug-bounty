import { BadRequestException, Injectable } from '@nestjs/common';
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
export class EmailMfaProvider implements MfaProvider {
  readonly type = 'email';
  private readonly CHALLENGE_TTL = 5 * 60;

  constructor(
    private otpService: OtpServices,
    private redisService: RedisService,
    private cryptoService: CryptoService,
    private jobService: JobService, // <-- inject
  ) {}

  async setup(
    user: User,
    options?: MfaSetupOptions,
  ): Promise<{ email: string }> {
    const email = options?.contact || user.email;
    if (!email) {
      throw new BadRequestException('No email address available for Email MFA');
    }
    return { email: this.maskContact(email) };
  }

  async verifySetup(
    user: User,
    method: UserMfaMethod,
    code: string,
  ): Promise<boolean> {
    const key = `mfa:setup:email:${user.id}`;
    const stored = await this.redisService.get(key);
    if (!stored) return false;

    const [codeHash, contact] = stored.split('|');
    const isValid = await this.cryptoService.verifyPassword(code, codeHash);
    if (isValid) {
      const encryptedContact = await this.cryptoService.encryptField(contact);
      method.encryptedContact = JSON.stringify(encryptedContact);
      method.verified = true;
      await this.redisService.del(key);
      return true;
    }
    return false;
  }

  // async generateChallenge(user: User, method: UserMfaMethod, context?: any): Promise<void> {

  //   let email: string;
  //   if (method.encryptedContact) {
  //     const encrypted = JSON.parse(method.encryptedContact);
  //     email = await this.cryptoService.decryptField(encrypted);
  //   } else {
  //     email = user.email;
  //   }
  //   if (!email) throw new BadRequestException('No email configured');
  //   const rawCode = await this.otpService.sendOtpToEmail(email);
  //   const codeHash = await this.cryptoService.hashPassword(rawCode);

  //   const key = context?.sessionId
  //     ? `mfa:challenge:email:${user.id}:${context.sessionId}`
  //     : `mfa:challenge:email:${user.id}`;
  //   await this.redisService.set(key, codeHash, this.CHALLENGE_TTL);
  // }

  async generateChallenge(
    user: User,
    method: UserMfaMethod,
    context?: any,
  ): Promise<void> {
    let email: string;
    if (method.encryptedContact) {
      const encrypted = JSON.parse(method.encryptedContact);
      email = await this.cryptoService.decryptField(encrypted);
    } else {
      email = user.email;
    }
    if (!email) throw new BadRequestException('No email configured');

    const rawCode = this.generateNumericCode(); // reuse same generator
    const codeHash = await this.cryptoService.hashPassword(rawCode);

    const key = context?.sessionId
      ? `mfa:challenge:email:${user.id}:${context.sessionId}`
      : `mfa:challenge:email:${user.id}`;
    await this.redisService.set(key, codeHash, this.CHALLENGE_TTL);

    await this.jobService.enqueueJob({
      jobType: JobType.SEND_OTP,
      payload: {
        contact: email,
        code: rawCode,
        method: 'email',
      },
      createdBy: user.id,
      priority: 1,
    });
  }

  async verify(
    user: User,
    method: UserMfaMethod,
    code: string,
    context?: any,
  ): Promise<boolean> {
    const key = context?.sessionId
      ? `mfa:challenge:email:${user.id}:${context.sessionId}`
      : `mfa:challenge:email:${user.id}`;
    const storedHash = await this.redisService.get(key);
    if (!storedHash) return false;

    const isValid = await this.cryptoService.verifyPassword(code, storedHash);
    if (isValid) {
      await this.redisService.del(key);
      return true;
    }
    return false;
  }

  private maskContact(email: string): string {
    const [local, domain] = email.split('@');
    return local.slice(0, 2) + '****@' + domain;
  }

  private generateNumericCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString(); // 6 digits
  }
}

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CryptoService } from 'src/security/crypto/crypto.service';
import { User, UserMfaMethod, UserToken } from 'src/database/entities';
import { RedisService } from 'src/shared/custom-cache/redis.service';

import { TotpMfaProvider } from './providers/totp-mfa.provider';
import { SmsMfaProvider } from './providers/sms-mfa.provider';
import { EmailMfaProvider } from './providers/email-mfa.provider';
import { BackupCodeMfaProvider } from './providers/backup-code.provider';
import { MfaType, TokenType } from 'src/common/enums';
import { SetupResponse, SetupResult } from './interfaces/mfa-method.interface';

@Injectable()
export class MfaService {
  private providers: Map<
    MfaType,
    TotpMfaProvider | SmsMfaProvider | EmailMfaProvider
  >;
  private readonly SETUP_TTL = 10 * 60; // 10 minutes in seconds

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(UserMfaMethod)
    private mfaMethodRepository: Repository<UserMfaMethod>,
    @InjectRepository(UserToken)
    private userTokenRepository: Repository<UserToken>,
    private totpProvider: TotpMfaProvider,
    private smsProvider: SmsMfaProvider,
    private emailProvider: EmailMfaProvider,
    private backupCodeProvider: BackupCodeMfaProvider,
    private cryptoService: CryptoService,
    private redisService: RedisService,
    // private auditService: AuditService,
  ) {
    this.providers = new Map<
      MfaType,
      TotpMfaProvider | SmsMfaProvider | EmailMfaProvider
    >([
      [MfaType.TOTP, this.totpProvider],
      [MfaType.SMS, this.smsProvider],
      [MfaType.EMAIL, this.emailProvider],
    ]);
  }

  private getProvider(
    type: MfaType,
  ): TotpMfaProvider | SmsMfaProvider | EmailMfaProvider {
    const provider = this.providers.get(type);
    if (!provider)
      throw new BadRequestException(`Unsupported MFA type: ${type}`);
    return provider;
  }

  /**
   * Check if user has any enabled MFA methods
   */
  async hasMfaEnabled(userId: string): Promise<boolean> {
    const count = await this.mfaMethodRepository.count({
      where: { userId, verified: true },
    });
    return count > 0;
  }

  /**
   * Get all verified MFA methods for a user
   */
  async getUserMethods(userId: string): Promise<UserMfaMethod[]> {
    return this.mfaMethodRepository.find({
      where: { userId, verified: true },
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Get the primary MFA method for a user
   */
  async getPrimaryMethod(userId: string): Promise<UserMfaMethod | null> {
    return this.mfaMethodRepository.findOne({
      where: { userId, isPrimary: true, verified: true },
    });
  }

  /**
   * Start the setup process for a new MFA method
   */
  async startSetup(
    userId: string,
    type: MfaType,
    contact?: string,
    req?: any,
  ): Promise<{ setupId: string; data: SetupResponse }> {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) throw new NotFoundException('User not found');

    // Check if method already exists and is verified
    const existing = await this.mfaMethodRepository.findOne({
      where: { userId, type, verified: true },
    });
    if (existing) throw new BadRequestException('MFA method already enabled');

    // Get or create unverified method
    let method = await this.mfaMethodRepository.findOne({
      where: { userId, type },
    });
    if (!method) {
      method = this.mfaMethodRepository.create({ userId, type });
    }

    // Handle contact encryption for SMS/email
    if (contact && (type === MfaType.SMS || type === MfaType.EMAIL)) {
      const encryptedContact = await this.cryptoService.encryptField(contact);
      method.encryptedContact = JSON.stringify(encryptedContact);
      await this.mfaMethodRepository.save(method);
    } else {
      // Save method even if no contact (for TOTP)
      await this.mfaMethodRepository.save(method);
    }

    // Get setup data from provider
    const provider = this.getProvider(type);
    const setupData = await provider.setup(user, { contact });

    // Create setup session (generate setupId first)
    const setupId = this.cryptoService.generateUUID();
    await this.redisService.set(
      `mfa:setup:${setupId}`,
      JSON.stringify({ userId, methodId: method.id, type }),
      this.SETUP_TTL,
    );

    // Handle TOTP secret encryption
    if (type === MfaType.TOTP && 'secret' in setupData) {
      console.log('securet ', setupData.secret);
      const encrypted = await this.cryptoService.encryptField(setupData.secret);
      method.encryptedSecret = JSON.stringify(encrypted);
      await this.mfaMethodRepository.save(method);

      const responseData: SetupResponse = { qrCode: setupData.qrCode };
      return { setupId, data: responseData };
    }

    // For SMS/email, return the setup data as is
    return { setupId, data: setupData as SetupResponse };
  }

  /**
   * Verify and complete the MFA setup
   */
  async verifySetup(setupId: string, code: string, req?: any): Promise<void> {
    const data = await this.redisService.get(`mfa:setup:${setupId}`);
    if (!data)
      throw new BadRequestException('Setup session expired or invalid');

    const { userId, methodId, type } = JSON.parse(data);
    const method = await this.mfaMethodRepository.findOne({
      where: { id: methodId, userId },
    });
    if (!method) throw new NotFoundException('MFA method not found');
    if (method.verified) throw new BadRequestException('Already verified');

    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) throw new NotFoundException('User not found');

    const provider = this.getProvider(type as MfaType);

    const isValid = await provider.verifySetup(user, method, code);
    if (!isValid) throw new BadRequestException('Invalid verification code');

    // If this is the first verified method, make it primary
    const primaryCount = await this.mfaMethodRepository.count({
      where: { userId, isPrimary: true, verified: true },
    });

    if (primaryCount === 0) {
      method.isPrimary = true;
    }

    method.verified = true;
    await this.mfaMethodRepository.save(method);
    await this.redisService.del(`mfa:setup:${setupId}`);

    // TODO: Add audit log
    // this.auditService.log(AuditEvent.MFA_ENABLED, userId, { methodId, type, ip: req?.ip });
  }

  /**
   * Generate a challenge for an existing method (SMS/email)
   */
  async generateChallenge(
    userId: string,
    methodId: string,
    context?: any,
    req?: any,
  ): Promise<void> {
    const method = await this.mfaMethodRepository.findOne({
      where: { id: methodId, userId, verified: true },
    });
    if (!method) throw new NotFoundException('Verified MFA method not found');

    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) throw new NotFoundException('User not found');

    const provider = this.getProvider(method.type);

    await provider.generateChallenge(user, method, context);

    // TODO: Add audit log
    // this.auditService.log(AuditEvent.CHALLENGE_REQUESTED, userId, {
    //   methodId,
    //   methodType: method.type,
    //   sessionId: context?.sessionId,
    //   ip: req?.ip,
    // });
  }

  /**
   * Verify an MFA code for a specific method
   */
  async verify(
    userId: string,
    methodId: string,
    code: string,
    context?: any,
    req?: any,
  ): Promise<boolean> {
    const method = await this.mfaMethodRepository.findOne({
      where: { id: methodId, userId, verified: true },
    });
    if (!method) return false;

    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) return false;

    const provider = this.getProvider(method.type);

    const isValid = await provider.verify(user, method, code, context);

    if (isValid) {
      method.lastUsedAt = new Date();
      // Add useCount if it exists in your entity
      if ('useCount' in method) {
        (method as any).useCount = ((method as any).useCount || 0) + 1;
      }
      await this.mfaMethodRepository.save(method);

      // TODO: Add audit log
      // this.auditService.log(AuditEvent.MFA_VERIFIED, userId, {
      //   methodId,
      //   methodType: method.type,
      //   sessionId: context?.sessionId,
      //   ip: req?.ip,
      // });
    } else {
      // TODO: Add audit log
      // this.auditService.log(AuditEvent.MFA_FAILED, userId, {
      //   methodId,
      //   methodType: method.type,
      //   sessionId: context?.sessionId,
      //   ip: req?.ip,
      // });
    }

    return isValid;
  }

  /**
   * Generate new backup codes for a user
   */
  async generateBackupCodes(userId: string, req?: any): Promise<string[]> {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) throw new NotFoundException('User not found');

    // Optional: Invalidate existing unused backup codes
    await this.userTokenRepository.update(
      { userId, type: TokenType.MFA_BACKUP, used: false },
      { used: true, usedAt: new Date() },
    );

    // Setup returns { backupCodes: string[] }
    const result = await this.backupCodeProvider.setup(user);

    // TODO: Add audit log
    // this.auditService.log(AuditEvent.BACKUP_CODES_GENERATED, userId, { ip: req?.ip });

    return result.backupCodes;
  }

  /**
   * Verify a backup code
   */
  async verifyBackupCode(
    userId: string,
    code: string,
    context?: any,
    req?: any,
  ): Promise<boolean> {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) return false;

    const isValid = await this.backupCodeProvider.verify(user, null, code);

    if (isValid) {
      // TODO: Add audit log
      // this.auditService.log(AuditEvent.BACKUP_CODE_USED, userId, { ip: req?.ip });
    }

    return isValid;
  }

  /**
   * Disable an MFA method
   */
  async disableMethod(
    userId: string,
    methodId: string,
    req?: any,
  ): Promise<void> {
    const method = await this.mfaMethodRepository.findOne({
      where: { id: methodId, userId },
    });
    if (!method) throw new NotFoundException('MFA method not found');

    await this.mfaMethodRepository.remove(method);

    // If this method was primary, promote another verified method to primary
    if (method.isPrimary) {
      const remainingMethods = await this.mfaMethodRepository.find({
        where: { userId, verified: true },
        order: { createdAt: 'DESC' },
      });

      if (remainingMethods.length > 0) {
        remainingMethods[0].isPrimary = true;
        await this.mfaMethodRepository.save(remainingMethods[0]);
      }
    }

    // TODO: Add audit log
    // this.auditService.log(AuditEvent.MFA_DISABLED, userId, {
    //   methodId,
    //   methodType: method.type,
    //   ip: req?.ip,
    // });
  }

  /**
   * Set a method as the primary MFA method
   */
  async setPrimaryMethod(userId: string, methodId: string): Promise<void> {
    const method = await this.mfaMethodRepository.findOne({
      where: { id: methodId, userId, verified: true },
    });
    if (!method) throw new NotFoundException('Verified MFA method not found');

    // Remove primary flag from all other methods
    await this.mfaMethodRepository.update(
      { userId, isPrimary: true },
      { isPrimary: false },
    );

    // Set this method as primary
    method.isPrimary = true;
    await this.mfaMethodRepository.save(method);
  }

  /**
   * Get decrypted contact for a method (for display purposes)
   */
  async getDecryptedContact(method: UserMfaMethod): Promise<string | null> {
    if (!method.encryptedContact) return null;
    try {
      const encrypted = JSON.parse(method.encryptedContact);
      return await this.cryptoService.decryptField(encrypted);
    } catch {
      return null;
    }
  }
}

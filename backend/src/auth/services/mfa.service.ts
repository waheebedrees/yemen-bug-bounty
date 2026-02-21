import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { toDataURL } from 'qrcode';
import { ConfigService } from '@nestjs/config';
import { User } from '../../database/entities/user.entity';
import { CryptoService } from '../../security/crypto/crypto.service';

import * as otplib from 'otplib';
const authenticator = (otplib as any).authenticator;

@Injectable()
export class MfaService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private cryptoService: CryptoService,
    private configService: ConfigService,
  ) {}

  async generateSecret(user: User): Promise<{ secret: string; otpauthUrl: string }> {
    const appName = this.configService.get('APP_NAME', 'YemenBugBounty');
    const secret = authenticator.generateSecret();
    const otpauthUrl = authenticator.keyuri(user.email, appName, secret);
    return { secret, otpauthUrl };
  }

  async generateQrCodeDataURL(otpauthUrl: string): Promise<string> {
    return toDataURL(otpauthUrl);
  }

  verifyToken(token: string, secret: string): boolean {
    return authenticator.verify({ token, secret });
  }

  async enableMfa(user: User, secret: string, token: string): Promise<string[]> {
    const isValid = this.verifyToken(token, secret);
    if (!isValid) {
      throw new BadRequestException('Invalid verification code');
    }

    const rawBackupCodes = this.generateBackupCodes(10);
    const hashedBackupCodes = await Promise.all(
      rawBackupCodes.map(code => this.cryptoService.hashPassword(code)),
    );

    user.mfaEnabled = true;
    user.mfaSecret = secret;
    user.mfaType = 'totp';
    user.backupCodesHash = hashedBackupCodes;

    await this.userRepository.save(user);
    return rawBackupCodes;
  }

  async disableMfa(user: User): Promise<void> {
    user.mfaEnabled = false;
    user.mfaSecret = null;
    user.mfaType = null;
    user.backupCodesHash = null;
    await this.userRepository.save(user);
  }

  async validateMfa(user: User, token: string): Promise<boolean> {
    if (!user.mfaEnabled || !user.mfaSecret) return false;

    if (this.verifyToken(token, user.mfaSecret)) return true;

    if (user.backupCodesHash?.length) {
      for (let i = 0; i < user.backupCodesHash.length; i++) {
        if (await this.cryptoService.verifyPassword(token, user.backupCodesHash[i])) {
          user.backupCodesHash.splice(i, 1);
          await this.userRepository.save(user);
          return true;
        }
      }
    }
    return false;
  }

  private generateBackupCodes(count: number): string[] {
    const codes: string[] = [];
    for (let i = 0; i < count; i++) {
      const randomPart = this.cryptoService.generateSecureToken(6).toUpperCase();
      const formatted = randomPart.match(/.{1,4}/g)?.join('-') || randomPart;
      codes.push(formatted);
    }
    return codes;
  }
}
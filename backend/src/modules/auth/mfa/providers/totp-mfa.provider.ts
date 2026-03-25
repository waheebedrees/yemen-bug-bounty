import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CryptoService } from 'src/security/crypto/crypto.service';
import {
  MfaProvider,
  MfaSetupOptions,
  SetupResult,
} from '../interfaces/mfa-method.interface';
import { User, UserMfaMethod, UserToken } from 'src/database/entities';
import { ConfigService } from '@nestjs/config';
import { generateSecret, generateURI, verifySync } from 'otplib';
import { toDataURL } from 'qrcode';

@Injectable()
export class TotpMfaProvider implements MfaProvider {
  readonly type = 'totp';

  constructor(
    private configService: ConfigService,
    private cryptoService: CryptoService,
  ) {}

  async setup(
    user: User,
    options?: MfaSetupOptions,
  ): Promise<{ qrCode: string; secret }> {
    const appName = this.configService.get('APP_NAME', 'YemenBugBounty');
    const secret = generateSecret();
    const otpauthUrl = generateURI({
      strategy: 'totp',
      label: user.email,
      secret,
      issuer: appName,
    });

    const qrCode = await toDataURL(otpauthUrl);

    return { qrCode, secret };
  }

  async verifySetup(
    user: User,
    method: UserMfaMethod,
    code: string,
  ): Promise<boolean> {
    if (!method.encryptedSecret) {
      throw new BadRequestException('TOTP secret not stored');
    }
    const secret = await this.decryptSecret(method.encryptedSecret);
    const isValid = verifySync({ token: code, secret });
    if (isValid) {
      method.verified = true;
    }
    return isValid.valid;
  }

  async generateChallenge(
    user: User,
    method: UserMfaMethod,
    context?: any,
  ): Promise<void> {
    throw new Error('Method not implemented.');
  }

  async verify(
    user: User,
    method: UserMfaMethod,
    code: string,
  ): Promise<boolean> {
    if (method.encryptedSecret) {
      const secret = await this.decryptSecret(method.encryptedSecret);
      return verifySync({ token: code, secret }).valid;
    }
    return false;
  }

  private async decryptSecret(encrypted: string): Promise<string> {
    const encryptedObj = JSON.parse(encrypted);
    return await this.cryptoService.decryptField(encryptedObj);
  }
}

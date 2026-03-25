import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { toDataURL } from 'qrcode';
import { generateURI, verifySync, generateSecret } from 'otplib';
import { ConfigService } from '@nestjs/config';
import { User } from 'src/database/entities';
import { CryptoService } from 'src/security/crypto/crypto.service';

@Injectable()
export class MfaService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private cryptoService: CryptoService,
    private configService: ConfigService,
  ) {}

  async generateSecret(
    user: User,
  ): Promise<{ secret: string; otpauthUrl: string }> {
    const appName = this.configService.get('APP_NAME', 'YemenBugBounty');
    const secret = generateSecret();
    const otpauthUrl = generateURI({
      strategy: 'totp',
      label: user.email,
      secret: secret,
      issuer: appName,
    });
    return { secret, otpauthUrl };
  }

  async generateQrCodeDataURL(otpauthUrl: string): Promise<string> {
    return toDataURL(otpauthUrl);
  }

  verifyToken(token: string, secret: string): boolean {
    return verifySync({
      token,
      secret,
    }).valid;
  }

  async enableMfa(
    user: User,
    secret: string,
    token: string,
  ): Promise<string[]> {
    const isValid = this.verifyToken(token, secret);
    if (!isValid) {
      throw new BadRequestException('Invalid verification code');
    }
    const rawBackupCodes = this.generateBackupCodes(10);
    const hashedBackupCodes = await Promise.all(
      rawBackupCodes.map((code) => this.cryptoService.hashPassword(code)),
    );

    user.mfaEnabled = true;
    // user.mfaSecretHash = secret;
    // user.mfaType = 'totp';
    // user.mfaBackupCodesHash = hashedBackupCodes;

    await this.userRepository.save(user);
    return rawBackupCodes;
  }

  async disableMfa(user: User): Promise<void> {
    user.mfaEnabled = false;
    // user.mfaSecretHash = null;
    // user.mfaType = null;
    // user.mfaBackupCodesHash = null;
    await this.userRepository.save(user);
  }

  async validateMfa(user: User, token: string): Promise<boolean> {
    // if (!user.mfaEnabled || !user.mfaSecretHash) return false;

    // if (this.verifyToken(token, user.mfaSecretHash)) return true;

    // if (user.mfaBackupCodesHash?.length) {
    //   for (let i = 0; i < user.mfaBackupCodesHash.length; i++) {
    //     if (
    //       await this.cryptoService.verifyPassword(
    //         token,
    //         user.mfaBackupCodesHash[i],
    //       )
    //     ) {
    //       user.mfaBackupCodesHash.splice(i, 1);
    //       await this.userRepository.save(user);
    //       return true;
    //     }
    //   }
    // }
    return false;
  }

  private generateBackupCodes(count: number): string[] {
    const codes: string[] = [];
    for (let i = 0; i < count; i++) {
      const randomPart = this.cryptoService
        .generateSecureToken(6)
        .toUpperCase();
      const formatted = randomPart.match(/.{1,4}/g)?.join('-') || randomPart;
      codes.push(formatted);
    }
    return codes;
  }
}

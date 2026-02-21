import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { toDataURL } from 'qrcode';
import { ConfigService } from '@nestjs/config';
import { User } from '../../database/entities/user.entity';
import { CryptoService } from '../../security/crypto/crypto.service';
import { generateSecret, generate, verify, generateURI } from "otplib";

const { authenticator } = require('otplib');
const secret = authenticator.generateSecret();
const token = authenticator.generate(secret);

@Injectable()
export class MfaService {


  
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private cryptoService: CryptoService,
    private configService: ConfigService,
  ) {}

  /**
   * Generate a TOTP secret and otpauth URL for a user
   */
  async generateSecret(user: User): Promise<{ secret: string; otpauthUrl: string }> {
    const appName = this.configService.get('APP_NAME', 'YemenBugBounty');
    const secret = authenticator.generateSecret();
    const otpauthUrl = authenticator.keyuri(user.email, appName, secret);
    return { secret, otpauthUrl };
  }

  /**
   * Create a QR code data URL from an otpauth URL
   */
  async generateQrCodeDataURL(otpauthUrl: string): Promise<string> {
    return toDataURL(otpauthUrl);
  }

  /**
   * Verify a TOTP token against a secret
   */
  verifyToken(token: string, secret: string): boolean {
    return authenticator.verify({ token, secret });
  }

  /**
   * Enable MFA for a user after verifying the token.
   * Stores the encrypted secret, generates backup codes (bcrypt hashed),
   * and returns the raw backup codes to be shown to the user.
   */
  async enableMfa(user: User, secret: string, token: string): Promise<string[]> {
    // Verify the token with the new secret
    const isValid = this.verifyToken(token, secret);
    if (!isValid) {
      throw new BadRequestException('Invalid verification code');
    }

    // Generate backup codes (10 codes by default)
    const rawBackupCodes = this.generateBackupCodes(10);
    const hashedBackupCodes = await Promise.all(
      rawBackupCodes.map(code => this.cryptoService.hashPassword(code)),
    );

    // Update user entity – secret will be automatically encrypted by TypeORM
    user.mfaEnabled = true;
    user.mfaSecret = secret;          // stored encrypted
    user.mfaType = 'totp';
    user.backupCodesHash = hashedBackupCodes;

    await this.userRepository.save(user);

    return rawBackupCodes; // show these to the user exactly once
  }

  /**
   * Disable MFA for a user
   */
  async disableMfa(user: User): Promise<void> {
    user.mfaEnabled = false;
    user.mfaSecret = null;
    user.mfaType = null;
    user.backupCodesHash = null;
    await this.userRepository.save(user);
  }

  /**
   * Validate an MFA token during login.
   * Tries TOTP first, then checks backup codes (removing used ones).
   */
  async validateMfa(user: User, token: string): Promise<boolean> {
    if (!user.mfaEnabled || !user.mfaSecret) {
      // MFA not enabled – should not happen if called appropriately
      return false;
    }

    // 1. Try TOTP verification
    const secret = user.mfaSecret; // already decrypted by TypeORM
    if (this.verifyToken(token, secret)) {
      return true;
    }

    // 2. Try backup codes (if any)
    if (user.backupCodesHash && user.backupCodesHash.length > 0) {
      for (let i = 0; i < user.backupCodesHash.length; i++) {
        const hash = user.backupCodesHash[i];
        if (await this.cryptoService.verifyPassword(token, hash)) {
          // Remove the used backup code
          user.backupCodesHash.splice(i, 1);
          await this.userRepository.save(user);
          return true;
        }
      }
    }

    return false;
  }

  /**
   * Generate raw backup codes in format XXXX-XXXX-XXXX
   */
  private generateBackupCodes(count: number): string[] {
    const codes: string[] = [];
    for (let i = 0; i < count; i++) {
      const randomPart = this.cryptoService.generateSecureToken(6).toUpperCase();
      // Format as XXXX-XXXX-XXXX (12 characters split into 3 groups of 4)
      const formatted = randomPart.match(/.{1,4}/g)?.join('-') || randomPart;
      codes.push(formatted);
    }
    return codes;
  }
}
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CryptoService } from 'src/security/crypto/crypto.service';
import {
  MfaProvider,
  MfaSetupOptions,
  SetupResult,
} from '../interfaces/mfa-method.interface';
import { User, UserMfaMethod, UserToken } from 'src/database/entities';
import { TokenType } from 'src/common/enums';

@Injectable()
export class BackupCodeMfaProvider implements MfaProvider {
  readonly type = 'backup_code';

  constructor(
    @InjectRepository(UserToken)
    private tokenRepository: Repository<UserToken>,
    private cryptoService: CryptoService,
  ) {}

  async setup(user: User): Promise<{ backupCodes: string[] }> {
    const rawCodes: string[] = [];
    const tokens: UserToken[] = [];

    for (let i = 0; i < 10; i++) {
      const rawCode = this.cryptoService.generateSecureToken(8).toUpperCase();
      const lookupKey = this.cryptoService.generateLookupKey(rawCode);
      const tokenHash = await this.cryptoService.hashToken(rawCode);
      const token = this.tokenRepository.create({
        userId: user.id,
        type: TokenType.MFA_BACKUP,
        tokenHash,
        lookupKey,
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      });
      tokens.push(token);
      rawCodes.push(rawCode);
    }
    await this.tokenRepository.save(tokens);

    // Return as { backupCodes: string[] }
    return { backupCodes: rawCodes };
  }

  async verifySetup(
    user: User,
    method: UserMfaMethod,
    code: string,
  ): Promise<boolean> {
    // Optionally verify a backup code during setup. For simplicity, we accept any.
    return true;
  }
  generateChallenge(
    user: User,
    method: UserMfaMethod,
    context?: any,
  ): Promise<void> {
    throw new Error('Method not implemented.');
  }

  async verify(
    user: User,
    method: UserMfaMethod | null,
    code: string,
  ): Promise<boolean> {
    const lookupKey = this.cryptoService.generateLookupKey(code);
    // Atomic update: only mark as used if it was unused
    const result = await this.tokenRepository
      .createQueryBuilder()
      .update(UserToken)
      .set({ used: true, usedAt: new Date() })
      .where(
        'userId = :userId AND type = :type AND lookupKey = :lookupKey AND used = false',
        {
          userId: user.id,
          type: TokenType.MFA_BACKUP,
          lookupKey,
        },
      )
      .execute();

    if (result.affected === 0) return false;

    // Optionally verify the hash (already guaranteed by lookupKey, but for extra safety)
    const token = await this.tokenRepository.findOne({
      where: { userId: user.id, lookupKey },
    });
    if (token?.tokenHash) {
      const hash = token.tokenHash;
      return await this.cryptoService.verifyToken(code, hash);
    }
    return false;
  }
}

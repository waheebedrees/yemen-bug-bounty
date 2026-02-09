import {
  createHash,
  randomBytes,
  createHmac,
  scryptSync,
  timingSafeEqual,
} from 'crypto';

export class CryptoService {
  async hashPassword(password: string): Promise<{
    hash: string;
    salt: string;
  }> {
    const salt = randomBytes(16).toString('hex');
    const hash = scryptSync(password, salt, 64).toString('hex');
    return {
      salt,
      hash,
    };
  }

  async verifyPassword(
    password: string,
    hash: string,
    salt: string,
  ): Promise<boolean> {
    const hashedBuffer = scryptSync(password, salt, 64);
    const storedBuffer = Buffer.from(hash, 'hex');
    return (
      hashedBuffer.length === storedBuffer.length &&
      timingSafeEqual(hashedBuffer, storedBuffer)
    );
  }

  generateSecureToken(length: number = 32): string {
    return randomBytes(length).toString('hex');
  }

  createHmacSignature(data: string, secret: string): string {
    return createHmac('sha256', secret).update(data).digest('hex');
  }
}

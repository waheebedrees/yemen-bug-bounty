import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

// Internal services
import { EncryptionService } from './encryption.service';
import { HashingService } from './hashing.service';
import { EncodingService } from './encoding.service';
import { KeyManagementService } from './key-management.service';
// Types
import {
  EncryptionAlgorithm,
  HashingAlgorithm,
  KeyType,
  EncryptionResult,
  HashingResult,
  KeyPair,
  CryptoOptions,
} from './crypto.types';

@Injectable()
export class CryptoService implements OnModuleInit {
  private readonly logger = new Logger(CryptoService.name);
  private readonly defaultEncryptionAlgorithm: EncryptionAlgorithm =
    'aes-256-gcm';
  private readonly defaultKeyRotationDays: number = 90;
  private readonly defaultHashingAlgorithm: HashingAlgorithm = 'sha256';

  constructor(
    private readonly configService: ConfigService,
    private readonly encryptionService: EncryptionService,
    private readonly hashingService: HashingService,
    private readonly encodingService: EncodingService,
    private readonly keyManagementService: KeyManagementService,
  ) {}
  async onModuleInit() {
    await this.initializeCrypto();
  }

  /**
   * Initialize crypto services
   */
  async initializeCrypto() {
    try {
      this.logger.log('Crypto services initialized successfully');
    } catch (error) {
      this.logger.error('Failed to initialize crypto services', error);
    }
  }

  /**
   * Encrypt data with specified algorithm
   */
  async encrypt(
    plaintext: string | Buffer,
    options?: CryptoOptions,
  ): Promise<EncryptionResult> {
    const algorithm =
      options?.encryptionAlgorithm || this.defaultEncryptionAlgorithm;
    const keyId = options?.keyId || 'default';
    return this.encryptionService.encrypt(plaintext, algorithm, keyId);
  }

  /**
   * Decrypt data
   */
  async decrypt(
    cipherText: string,
    iv: string,
    authTag?: string,
    options?: CryptoOptions,
  ): Promise<string> {
    const algorithm =
      options?.encryptionAlgorithm || this.defaultEncryptionAlgorithm;
    const keyId = options?.keyId || 'default';
    return this.encryptionService.decrypt(
      cipherText,
      iv,
      authTag,
      algorithm,
      keyId,
    );
  }

  async hash(
    data: string | Buffer,
    options?: CryptoOptions,
  ): Promise<HashingResult> {
    const algorithm = options?.hashingAlgorithm || this.defaultHashingAlgorithm;
    const salt = options?.salt;
    return this.hashingService.hash(data, algorithm, salt);
  }

  /**
   * Verify hash
   */
  async verifyHash(
    data: string | Buffer,
    hash: string,
    options?: CryptoOptions,
  ): Promise<boolean> {
    const algorithm = options?.hashingAlgorithm || this.defaultHashingAlgorithm;
    const salt = options?.salt;
    return this.hashingService.verify(data, hash, algorithm, salt);
  }

  /**
   * Generate Key pair
   */
  async generateKeyPair(
    type: KeyType = 'rsa',
    options?: CryptoOptions,
  ): Promise<KeyPair> {
    return this.keyManagementService.generateKeyPair(type, options);
  }
  /**
   *
   */
  generateRandomBytes(length: number): Buffer {
    return crypto.randomBytes(length);
  }

  /**
   * Generate secure random string
   */
  generateRandomString(
    length: number = 32,
    encoding: 'hex' | 'base64' | 'base64url' = 'hex',
  ): string {
    const bytes = this.generateRandomBytes(length);
    return this.encodingService.encode(bytes, encoding);
  }

  /**
   * Generate UUID v4
   */
  generateUUID(): string {
    return crypto.randomUUID();
  }

  /**
   * Generate session ID
   */
  generateSessionId(): string {
    return `sess_${this.generateRandomString(32, 'hex')}`;
  }

  /**
   * Generate API key
   */
  generateAPIKey(prefix: string = 'ybb'): string {
    const randomPart = this.generateRandomString(32, 'base64url');
    return `${prefix}_${randomPart}`;
  }

  /**
   * Generate secure token for password reset, email verification, etc.
   */
  generateSecureToken(length: number = 64): string {
    return this.generateRandomString(length, 'hex');
  }

  generateSessionToken(): string {
    return crypto.randomBytes(64).toString('hex');
  }

  generateCSRFToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }
  /**
   * Generate TOTP secret
   */
  generateTOTPSecret(length: number = 20): string {
    return crypto.randomBytes(length).toString('base64');
  }

  /**
   * Generate backup codes
   */
  generateBackupCodes(count: number = 10): string[] {
    const codes: string[] = [];
    for (let i = 0; i < count; i++) {
      const code = this.generateRandomString(6, 'hex').toUpperCase();
      codes.push(
        `${code.slice(0, 4)}-${code.slice(4, 8)}-${code.slice(8, 12)}`,
      );
    }
    return codes;
  }

  /**
   * Hash password (with bcrypt)
   */
  async hashPassword(password: string): Promise<string> {
    return this.hashingService.hashPassword(password);
  }

  /**
   * Verify password
   */
  async verifyPassword(password: string, hash: string): Promise<boolean> {
    return this.hashingService.verifyPassword(password, hash);
  }

  /**
   * Hash token (for storage)
   */
  async hashToken(token: string): Promise<string> {
    return this.hashingService.hashToken(token);
  }

  generateLookupKey(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex').slice(0, 16);
  }

  /**
   * Verify token
   */
  async verifyToken(token: string, hash: string): Promise<boolean> {
    return this.hashingService.verifyToken(token, hash);
  }
  /**
   * Encrypt field for database storage
   */
  async encryptField(
    data: string,
    context: Record<string, any> = {},
    keyId: string = 'default',
  ): Promise<{ cipherText: string; iv: string; authTag?: string }> {
    return this.encryptionService.encryptField(data, keyId, context);
  }

  /**
   * Decrypt field from database
   */
  async decryptField(
    encryptedData: { cipherText: string; iv: string; authTag?: string },
    keyId: string = 'default',
  ): Promise<string> {
    return this.encryptionService.decryptField(encryptedData, keyId);
  }

  /**
   * Sign data with private key
   */
  async sign(
    data: string | Buffer,
    keyId: string = 'default',
    algorithm: string = 'RSA-SHA256',
  ): Promise<string> {
    return this.keyManagementService.sign(data, keyId, algorithm);
  }

  /**
   * Verify signature with public key
   */
  async verify(
    data: string | Buffer,
    signature: string,
    keyId: string = 'default',
    algorithm: string = 'RSA-SHA256',
  ): Promise<boolean> {
    return this.keyManagementService.verify(data, signature, keyId, algorithm);
  }

  /**
   * Derive key from password
   */
  async deriveKeyFromPassword(
    password: string,
    salt: string,
    iterations: number = 100000,
    keyLength: number = 32,
    algorithm: string = 'sha256',
  ): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      crypto.pbkdf2(
        password,
        salt,
        iterations,
        keyLength,
        algorithm,
        (err, derivedKey) => {
          if (err) reject(err);
          else resolve(derivedKey);
        },
      );
    });
  }

  /**
   * Calculate HMAC
   */
  calculateHMAC(
    data: string | Buffer,
    key: string | Buffer,
    algorithm: string = 'sha256',
  ): string {
    const hmac = crypto.createHmac(algorithm, key);
    hmac.update(data);
    return hmac.digest('hex');
  }

  /**
   * Time-based one-time password
   */
  generateTOTP(secret: string, window: number = 0): string {
    const time = Math.floor(Date.now() / 30000) + window; // 30-second intervals
    const key = Buffer.from(secret, 'base64');

    const hmac = crypto.createHmac('sha1', key);
    const timeBuffer = Buffer.alloc(8);
    timeBuffer.writeBigInt64BE(BigInt(time), 0);
    hmac.update(timeBuffer);
    const digest = hmac.digest();

    const offset = digest[digest.length - 1] & 0xf;
    const code =
      (((digest[offset] & 0x7f) << 24) |
        ((digest[offset + 1] & 0xff) << 16) |
        ((digest[offset + 2] & 0xff) << 8) |
        (digest[offset + 3] & 0xff)) %
      1000000;

    return code.toString().padStart(6, '0');
  }

  /**
   * Verify TOTP
   */
  verifyTOTP(token: string, secret: string, window: number = 1): boolean {
    for (let i = -window; i <= window; i++) {
      const generatedToken = this.generateTOTP(secret, i);
      if (generatedToken === token) {
        return true;
      }
    }
    return false;
  }

  /**
   * Generate secure nonce
   */
  generateNonce(length: number = 16): string {
    return this.generateRandomString(length, 'base64url');
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<{
    status: 'healthy' | 'degraded' | 'unhealthy';
    details: Record<string, any>;
  }> {
    const checks = {
      encryption: await this.encryptionService.healthCheck(),
      hashing: await this.hashingService.healthCheck(),
      keyManagement: await this.keyManagementService.healthCheck(),
    };
    const unhealthy = Object.values(checks).filter(
      (c) => c.status !== 'healthy',
    ).length;

    return {
      status:
        unhealthy === 0
          ? 'healthy'
          : unhealthy === 3
            ? 'unhealthy'
            : 'degraded',
      details: checks,
    };
  }
}

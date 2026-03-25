import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import { promisify } from 'util';
// Types
import {
  EncryptionAlgorithm,
  HashingAlgorithm,
  KeyType,
  EncryptionResult,
  HashingResult,
  KeyPair,
  CryptoOptions,
  AlgorithmInfo,
} from './crypto.types';

// Constants
import {
  ENCRYPTION_ALGORITHMS,
  IV_LENGTHS,
  KEY_LENGTHS,
  AUTH_TAG_LENGTH,
} from './.crypto.constants';

// Internal services
import { KeyManagementService } from './key-management.service';
import { EncodingService } from './encoding.service';

const randomBytes = promisify(crypto.randomBytes);

@Injectable()
export class EncryptionService {
  private readonly logger = new Logger(EncryptionService.name);
  private readonly defaultAlgorithm: EncryptionAlgorithm = 'aes-256-gcm';
  private readonly metrics = {
    encryptionCount: 0,
    decryptionCount: 0,
    errors: 0,
    lastError: null as Error | null,
  };
  constructor(
    private readonly configService: ConfigService,
    private readonly keyManagementService: KeyManagementService,
    private readonly encodingService: EncodingService,
  ) {}

  /**
   * Encrypt data
   */
  async encrypt(
    plaintext: string | Buffer,
    algorithm: EncryptionAlgorithm = this.defaultAlgorithm,
    keyId: string = 'default',
  ): Promise<EncryptionResult> {
    try {
      this.metrics.encryptionCount++;
      if (!this.isAlgorithmSupported(algorithm)) {
        throw new Error(`Unsupported encryption algorithm: ${algorithm}`);
      }
      const key = await this.keyManagementService.getEncryptionKey(keyId);
      const ivLength = IV_LENGTHS[algorithm] || 10;
      const iv = await randomBytes(ivLength);
      // Create cipher
      const cipher = crypto.createCipheriv(algorithm, key, iv);
      // Handle plaintext
      const input =
        typeof plaintext === 'string'
          ? Buffer.from(plaintext, 'utf8')
          : plaintext;

      let cipherText = cipher.update(input);
      cipherText = Buffer.concat([cipherText, cipher.final()]);
      let authTag: Buffer | undefined;
      if (algorithm.includes('gcm') || algorithm.includes('ccm')) {
        authTag = (cipher as any).getAuthTag();
      }
      return {
        cipherText: this.encodingService.encode(cipherText, 'base64'),
        iv: this.encodingService.encode(iv, 'base64'),
        authTag: authTag
          ? this.encodingService.encode(authTag, 'base64')
          : undefined,
        algorithm: algorithm,
        keyId: keyId,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      this.metrics.errors++;
      this.metrics.lastError = error as Error;
      this.logger.error('Encryption failed', error);
      throw error;
    }
  }

  /**
   * Decrypt data
   */
  async decrypt(
    cipherText: string,
    iv: string,
    authTag?: string,
    algorithm: EncryptionAlgorithm = this.defaultAlgorithm,
    keyId: string = 'default',
  ): Promise<string> {
    try {
      this.metrics.decryptionCount++;
      // Validate algorithm
      if (!this.isAlgorithmSupported(algorithm)) {
        throw new Error(`Unsupported encryption algorithm: ${algorithm}`);
      }
      const key = await this.keyManagementService.getEncryptionKey(keyId);
      // Decode inputs
      const cipherTextBuffer = this.encodingService.decode(
        cipherText,
        'base64',
      );
      const ivBuffer = this.encodingService.decode(iv, 'base64');

      // Create decipher

      const decipher = crypto.createDecipheriv(algorithm, key, ivBuffer);

      // Set auth tag for authenticated algorithms
      if (authTag && (algorithm.includes('gcm') || algorithm.includes('ccm'))) {
        const authTagBuffer = this.encodingService.decode(authTag, 'base64');
        (decipher as any).setAuthTag(authTagBuffer);
      }
      // Decrypt
      let decrypted = decipher.update(cipherTextBuffer);
      decrypted = Buffer.concat([decrypted, decipher.final()]);
      return decrypted.toString('utf8');
    } catch (error) {
      this.metrics.errors++;
      this.metrics.lastError = error as Error;
      this.logger.error('Decryption failed', error);
      // Security: Don't leak decryption failure details
      if (
        error instanceof Error &&
        error.message.includes('decryption failed')
      ) {
        throw new Error('Decryption failed - invalid ciphertext or key');
      }
      throw error;
    }
  }

  /**
   * Encrypt field for database storage
   */
  async encryptField(
    data: string,
    keyId: string = 'default',
    context: Record<string, any> = {},
  ): Promise<{ cipherText: string; iv: string; authTag?: string }> {
    const dataWithContext = JSON.stringify({
      data,
      context,
      timestamp: Date.now(),
      random: crypto.randomBytes(8).toString('hex'),
    });
    const result = await this.encrypt(dataWithContext, 'aes-256-gcm', keyId);
    return {
      cipherText: result.cipherText,
      iv: result.iv,
      authTag: result.authTag,
    };
  }

  async decryptField(
    encryptedData: { cipherText: string; iv: string; authTag?: string },
    keyId: string = 'default',
  ): Promise<string> {
    const decrypted = await this.decrypt(
      encryptedData.cipherText,
      encryptedData.iv,
      encryptedData.authTag,
      'aes-256-gcm',
      keyId,
    );
    const parsed = JSON.parse(decrypted);
    return parsed.data;
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<{
    status: 'healthy' | 'degraded' | 'unhealthy';
    details: Record<string, any>;
  }> {
    try {
      // Test encryption/decryption
      const testData = 'crypto-health-check-' + Date.now();
      const encrypted = await this.encrypt(testData);
      const decrypted = await this.decrypt(
        encrypted.cipherText,
        encrypted.iv,
        encrypted.authTag,
        encrypted.algorithm,
        encrypted.keyId,
      );

      const success = decrypted === testData;

      return {
        status: success ? 'healthy' : 'unhealthy',
        details: {
          encryptionDecryptionTest: success ? 'passed' : 'failed',
          metrics: this.metrics,
          timestamp: new Date().toISOString(),
        },
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        details: {
          error: error instanceof Error ? error.message : 'Unknown error',
          timestamp: new Date().toISOString(),
        },
      };
    }
  }
  /**
   * Check if algorithm is supported
   */
  isAlgorithmSupported(algorithm: EncryptionAlgorithm): boolean {
    return algorithm in ENCRYPTION_ALGORITHMS;
  }

  /**
   * Get algorithm information
   */
  getAlgorithmInfo(algorithm: EncryptionAlgorithm): AlgorithmInfo {
    return ENCRYPTION_ALGORITHMS[algorithm];
  }
}

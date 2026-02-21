import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import * as bcrypt from 'bcrypt';
// import * as argon2 from 'argon2';
import { promisify } from 'util';

// Internal services
import { EncodingService } from './encoding.service';

// Types
import {
  HashingAlgorithm,
  HashingResult,
  SupportedAlgorithms,
  AlgorithmInfo,
} from './crypto.types';

// Constants
import {
  HASHING_ALGORITHMS,
  BCRYPT_SALT_ROUNDS,
  ARGON2_OPTIONS,
} from './.crypto.constants';

const randomBytes = promisify(crypto.randomBytes);

@Injectable()
export class HashingService {
  private readonly logger = new Logger(HashingService.name);
  private readonly defaultAlgorithm: HashingAlgorithm = 'sha256';
  private readonly defaultPasswordAlgorithm: 'bcrypt' | 'argon2' = 'argon2';
  private readonly metrics = {
    hashCount: 0,
    verifyCount: 0,
    bcryptCount: 0,
    argon2Count: 0,
    errors: 0,
    lastError: null as Error | null,
  };

  constructor(
    private readonly configService: ConfigService,
    private readonly encodingService: EncodingService,
  ) {
    // Load config
    this.defaultPasswordAlgorithm = this.configService.get(
      'PASSWORD_HASHING_ALGORITHM',
      'argon2',
    ) as 'bcrypt' | 'argon2';
  }

  /**
   * Hash data with specified algorithm
   */
  async hash(
    data: string | Buffer,
    algorithm: HashingAlgorithm = this.defaultAlgorithm,
    salt?: string,
  ): Promise<HashingResult> {
    try {
      this.metrics.hashCount++;

      // Validate algorithm
      if (!this.isAlgorithmSupported(algorithm)) {
        throw new Error(`Unsupported hashing algorithm: ${algorithm}`);
      }

      // Prepare input
      const input = typeof data === 'string' ? Buffer.from(data, 'utf8') : data;

      // Generate salt if not provided
      const saltBuffer = salt
        ? Buffer.from(salt, 'utf8')
        : await randomBytes(16);

      // Create hash
      const hash = crypto.createHash(algorithm);
      hash.update(saltBuffer);
      hash.update(input);

      const digest = hash.digest();

      return {
        hash: this.encodingService.encode(digest, 'hex'),
        salt: salt || this.encodingService.encode(saltBuffer, 'hex'),
        algorithm,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      this.metrics.errors++;
      this.metrics.lastError = error as Error;
      this.logger.error('Hashing failed', error);
      throw error;
    }
  }

  /**
   * Verify hash
   */
  async verify(
    data: string | Buffer,
    hash: string,
    algorithm: HashingAlgorithm = this.defaultAlgorithm,
    salt?: string,
  ): Promise<boolean> {
    try {
      this.metrics.verifyCount++;

      // Recompute hash
      const newHash = await this.hash(data, algorithm, salt);
      return this.timingSafeCompare(newHash.hash, hash);
    } catch (error) {
      this.metrics.errors++;
      this.metrics.lastError = error as Error;
      this.logger.error('Hash verification failed', error);
      return false;
    }
  }

  /**
   * Hash password (using bcrypt or argon2)
   */
  async hashPassword(password: string): Promise<string> {
    try {
      this.metrics.bcryptCount++;
      const salt = await bcrypt.genSalt(BCRYPT_SALT_ROUNDS);
      return await bcrypt.hash(password, salt);
    } catch (error) {
      this.metrics.errors++;
      this.metrics.lastError = error as Error;
      this.logger.error('Password hashing failed', error);
      throw error;
    }
  }

  /**
   * Verify password
   */
  async verifyPassword(password: string, hash: string): Promise<boolean> {
    try {
      return await bcrypt.compare(password, hash);
    } catch (error) {
      this.metrics.errors++;
      this.metrics.lastError = error as Error;
      this.logger.error('Password verification failed', error);
      return false;
    }
  }

  /**
   * Hash token for storage (using bcrypt)
   */
  async hashToken(token: string): Promise<string> {
    try {
      this.metrics.bcryptCount++;
      const salt = await bcrypt.genSalt(BCRYPT_SALT_ROUNDS);
      return await bcrypt.hash(token, salt);
    } catch (error) {
      this.metrics.errors++;
      this.metrics.lastError = error as Error;
      this.logger.error('Token hashing failed', error);
      throw error;
    }
  }

  /**
   * Verify token
   */
  async verifyToken(token: string, hash: string): Promise<boolean> {
    try {
      return await bcrypt.compare(token, hash);
    } catch (error) {
      this.metrics.errors++;
      this.metrics.lastError = error as Error;
      this.logger.error('Token verification failed', error);
      return false;
    }
  }

  /**
   * Generate HMAC
   */
  generateHMAC(
    data: string | Buffer,
    key: string | Buffer,
    algorithm: HashingAlgorithm = 'sha256',
  ): string {
    const hmac = crypto.createHmac(algorithm, key);
    hmac.update(data);
    return hmac.digest('hex');
  }

  /**
   * Generate PBKDF2 key
   */
  async generatePBKDF2(
    password: string,
    salt: string,
    iterations: number = 100000,
    keyLength: number = 32,
    algorithm: HashingAlgorithm = 'sha256',
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      crypto.pbkdf2(
        password,
        salt,
        iterations,
        keyLength,
        algorithm,
        (err, derivedKey) => {
          if (err) reject(err);
          else resolve(this.encodingService.encode(derivedKey, 'hex'));
        },
      );
    });
  }

  /**
   * Timing-safe compare (to prevent timing attacks)
   */
  timingSafeCompare(a: string, b: string): boolean {
    try {
      return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
    } catch {
      return false;
    }
  }

  /**
   * Generate secure salt
   */
  async generateSalt(length: number = 32): Promise<string> {
    const salt = await randomBytes(length);
    return this.encodingService.encode(salt, 'hex');
  }

  /**
   * Hash file (streaming)
   */
  async hashFile(
    filePath: string,
    algorithm: HashingAlgorithm = 'sha256',
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      const hash = crypto.createHash(algorithm);
      const fs = require('fs');
      const stream = fs.createReadStream(filePath);

      stream.on('data', (data) => hash.update(data));
      stream.on('end', () => resolve(hash.digest('hex')));
      stream.on('error', reject);
    });
  }

  /**
   * Check if algorithm is supported
   */
  isAlgorithmSupported(algorithm: HashingAlgorithm): boolean {
    return algorithm in HASHING_ALGORITHMS;
  }

  /**
   * Get algorithm information
   */
  getAlgorithmInfo(algorithm: HashingAlgorithm): AlgorithmInfo {
    return HASHING_ALGORITHMS[algorithm];
  }

  /**
   * Get supported algorithms
   */
  getSupportedAlgorithms(): SupportedAlgorithms {
    return {
      hashing: Object.keys(HASHING_ALGORITHMS) as HashingAlgorithm[],
      password: ['bcrypt', 'argon2'],
    };
  }

  /**
   * Get metrics
   */
  getMetrics(): any {
    return {
      ...this.metrics,
      supportedAlgorithms: Object.keys(HASHING_ALGORITHMS).length,
      defaultAlgorithm: this.defaultAlgorithm,
      defaultPasswordAlgorithm: this.defaultPasswordAlgorithm,
    };
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<{
    status: 'healthy' | 'degraded' | 'unhealthy';
    details: Record<string, any>;
  }> {
    try {
      // Test hashing/verification
      const testData = 'hashing-health-check-' + Date.now();
      const hashed = await this.hash(testData);
      const verified = await this.verify(
        testData,
        hashed.hash,
        hashed.algorithm,
        hashed.salt,
      );

      // Test password hashing
      const testPassword = 'TestPassword123!';
      const passwordHash = await this.hashPassword(testPassword);
      const passwordVerified = await this.verifyPassword(
        testPassword,
        passwordHash,
      );

      const success = verified && passwordVerified;

      return {
        status: success ? 'healthy' : 'unhealthy',
        details: {
          hashVerifyTest: verified ? 'passed' : 'failed',
          passwordHashTest: passwordVerified ? 'passed' : 'failed',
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
}

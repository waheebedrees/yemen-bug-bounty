import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import { promisify } from 'util';

// Types
import {
  KeyType,
  KeyPair,
  EncryptionKey,
  KeyRotationSchedule,
  KeyMetadata,
} from './crypto.types';

// Constants
import {
  RSA_KEY_SIZE,
  ECDSA_CURVE,
  KEY_ROTATION_SCHEDULE,
} from './.crypto.constants';

const generateKeyPair = promisify(crypto.generateKeyPair);
const randomBytes = promisify(crypto.randomBytes);

@Injectable()
export class KeyManagementService {
  private readonly logger = new Logger(KeyManagementService.name);
  private readonly keyRotationDays: number = 90;
  private readonly masterKeyId: string = 'master';

  private keys = new Map<string, EncryptionKey>();
  private keyRotationTimers = new Map<string, NodeJS.Timeout>();

  constructor(private readonly configService: ConfigService) {
    this.keyRotationDays = this.configService.get('KEY_ROTATION_DAYS', 90);
  }
  async onModuleInit() {
    await this.initializeKeys();
  }

  private async initializeKeys(): Promise<void> {
    try {
      const masterKey = await this.loadOrGenerateKey(
        this.masterKeyId,
        'aes-256',
      );
      this.keys.set(this.masterKeyId, masterKey);

      const defaultKey = await this.loadOrGenerateKey('default', 'aes-256');
      this.keys.set('default', defaultKey);

      // Load or generate JWT signing key
      const jwtKey = await this.loadOrGenerateKeyPair('jwt-signing', 'rsa');
      this.keys.set('jwt-signing', jwtKey);
      // console.log("jwtkey", jwtKey)
    } catch (error) {
      this.logger.error('Failed to initialize encryption keys', error);
      throw error;
    }
  }

  private async loadOrGenerateKey(
    keyId: string,
    type: 'aes-256' | 'aes-192' | 'aes-128' = 'aes-256',
  ): Promise<EncryptionKey> {
    // Generate new key
    const keySize = type === 'aes-256' ? 32 : type === 'aes-192' ? 24 : 16;
    const key = await randomBytes(keySize);
    const encryptionKey: EncryptionKey = {
      id: keyId,
      type: 'asymmetric',
      algorithm: type,
      key: key.toString('base64'),
      createdAt: new Date(),
      expiresAt: new Date(
        Date.now() + this.keyRotationDays * 24 * 60 * 60 * 1000,
      ),
      version: 1,
      metadata: {
        generatedAt: new Date().toISOString(),
        source: 'system-generated',
      },
    };
    return encryptionKey;
  }

  private async loadOrGenerateKeyPair(
    keyId: string,
    type: KeyType = 'rsa',
  ): Promise<EncryptionKey> {
    const keyPair = await generateKeyPair('rsa', {
      modulusLength: RSA_KEY_SIZE,
      publicKeyEncoding: {
        type: 'spki',
        format: 'pem',
      },
      privateKeyEncoding: {
        type: 'pkcs8',
        format: 'pem',
      },
    });

    const encryptionKey: EncryptionKey = {
      id: keyId,
      type: 'symmetric',
      algorithm: type,
      publicKey: keyPair.publicKey,
      privateKey: keyPair.privateKey,
      createdAt: new Date(),
      expiresAt: new Date(
        Date.now() + this.keyRotationDays * 24 * 60 * 60 * 1000,
      ),
      version: 1,
      metadata: {
        generatedAt: new Date().toISOString(),
        source: 'system-generated',
      },
    };
    return encryptionKey;
  }

  private async rotateKey(keyId: string): Promise<EncryptionKey> {
    this.logger.log(`Rotating key: ${keyId}`);
    const oldKey = this.keys.get(keyId);
    if (!oldKey) {
      throw new Error('key not found');
    }
    let newKey: EncryptionKey;
    if (oldKey.type == 'symmetric') {
      newKey = await this.loadOrGenerateKey(keyId, oldKey.algorithm as any);
    } else {
      newKey = await this.loadOrGenerateKeyPair(
        keyId,
        oldKey.algorithm as KeyType,
      );
    }
    newKey.version = (oldKey.version || 1) + 1;
    newKey.previousKeyId = oldKey.id;
    this.keys.set(keyId, newKey);
    this.logger.log(`Key ${keyId} rotated successfully (v${newKey.version})`);
    return newKey;
  }

  async getEncryptionKey(keyId: string = 'default'): Promise<Buffer> {
    const key = this.keys.get(keyId);
    if (!key) {
      throw new Error(`Encryption key not found: ${keyId}`);
    }
    if (key.expiresAt < new Date()) {
      this.logger.warn(`Key ${keyId} has expired, rotating...`);
      await this.rotateKey(keyId);
      return this.getEncryptionKey(keyId);
    }
    return Buffer.from(key.key!, 'base64');
  }

  async getKeyPair(
    keyId: string,
  ): Promise<{ publicKey: string; privateKey: string }> {
    const key = this.keys.get(keyId);
    if (!key || key.type !== 'asymmetric') {
      throw new Error(`Key pair not found: ${keyId}`);
    }
    if (!key.publicKey || !key.privateKey) {
      throw new Error(`Key pair incomplete: ${keyId}`);
    }
    return {
      publicKey: key.publicKey,
      privateKey: key.privateKey,
    };
  }

  /**
   * Generate new key pair
   */
  async generateKeyPair(
    type: KeyType = 'rsa',
    options?: any,
  ): Promise<KeyPair> {
    let keyPair;
    if (type === 'rsa') {
      keyPair = await generateKeyPair('rsa', {
        modulusLength: RSA_KEY_SIZE,
        publicKeyEncoding: {
          type: 'spki',
          format: 'pem',
        },
        privateKeyEncoding: {
          type: 'pkcs8',
          format: 'pem',
          cipher: options?.cipher,
          passphrase: options?.passphrase,
        },
      });
    } else if (type === 'ec') {
      keyPair = await generateKeyPair('ec', {
        namedCurve: options?.curve || ECDSA_CURVE,
        publicKeyEncoding: { type: 'spki', format: 'pem' },
        privateKeyEncoding: {
          type: 'sec1',
          format: 'pem',
          cipher: options?.cipher,
          passphrase: options?.passphrase,
        },
      });
    } else if (type === 'ed25519') {
      keyPair = await generateKeyPair('ed25519', {
        publicKeyEncoding: { type: 'spki', format: 'pem' },
        privateKeyEncoding: {
          type: 'pkcs8',
          format: 'pem',
          cipher: options?.cipher,
          passphrase: options?.passphrase,
        },
      });
    } else {
      throw new Error(`Unsupported key type: ${type}`);
    }
    return {
      publicKey: keyPair.publicKey,
      privateKey: keyPair.privateKey,
      type,
      createdAt: new Date(),
      metadata: options?.metadata || {},
    };
  }

  async sign(
    data: string | Buffer,
    keyId: string = 'default',
    algorithm: string = 'RSA-SHA256',
  ): Promise<string> {
    const keyPair = await this.getKeyPair(keyId);

    const sign = crypto.createSign(algorithm);
    sign.update(data);
    sign.end();

    return sign.sign(keyPair.privateKey, 'base64');
  }

  async verify(
    data: string | Buffer,
    signature: string,
    keyId: string = 'default',
    algorithm: string = 'RSA-SHA256',
  ): Promise<boolean> {
    const keyPair = await this.getKeyPair(keyId);
    const verify = crypto.createVerify(algorithm);
    verify.update(data);
    verify.end();

    return verify.verify(keyPair.publicKey, signature, 'base64');
  }

  /**
   * Get key status
   */
  getKeyStatus(keyId: string): {
    active: boolean;
    expiresInDays: number;
    version: number;
    revoked?: boolean;
  } {
    const key = this.keys.get(keyId);

    if (!key) {
      return { active: false, expiresInDays: 0, version: 0 };
    }

    const expiresInDays = Math.ceil(
      (key.expiresAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
    );

    return {
      active: !key.revoked && expiresInDays > 0,
      expiresInDays,
      version: key.version || 1,
      revoked: key.revoked,
    };
  }

  /**
   * Get metrics
   */
  getMetrics(): any {
    return {
      totalKeys: this.keys.size,
      symmetricKeys: Array.from(this.keys.values()).filter(
        (k) => k.type === 'symmetric',
      ).length,
      asymmetricKeys: Array.from(this.keys.values()).filter(
        (k) => k.type === 'asymmetric',
      ).length,
      expiredKeys: Array.from(this.keys.values()).filter(
        (k) => k.expiresAt < new Date(),
      ).length,
      keyRotationDays: this.keyRotationDays,
    };
  }

  async healthCheck(): Promise<{
    status: 'healthy' | 'degraded' | 'unhealthy';
    details: Record<string, any>;
  }> {
    try {
      const keyStatuses: Record<string, any> = {};
      let healthy = true;

      for (const [keyId, key] of this.keys.entries()) {
        const status = this.getKeyStatus(keyId);
        keyStatuses[keyId] = status;

        if (!status.active || status.expiresInDays <= 0) {
          healthy = false;
        }
      }

      return {
        status: healthy ? 'healthy' : 'degraded',
        details: {
          keyStatuses,
          metrics: this.getMetrics(),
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

import { ValueTransformer } from 'typeorm';
import * as crypto from 'crypto';
// const kms = new KMS({ region: process.env.KMS_REGION });
// const keyId = process.env.ENCRYPTION_KEY_ID;

const ENCRYPTION_KEY =
  process.env.ENCRYPTION_KEY || '32_byte_key_for_data_encryption_change_me';
const keyBuffer = crypto.createHash('sha256').update(ENCRYPTION_KEY).digest(); // always 32 bytes
const ALGORITHM = 'aes-256-gcm';

export class EncryptionTransformer implements ValueTransformer {
  to(value: any): Buffer | null {
    if (value === null || value === undefined) return null;
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(ALGORITHM, keyBuffer, iv);

    const encrypted = Buffer.concat([
      cipher.update(String(value), 'utf8'),
      cipher.final(),
    ]);
    const authTag = cipher.getAuthTag();
    return Buffer.concat([iv, encrypted, authTag]);
  }

  from(value: Buffer): any {
    if (!value) return null;
    const iv = value.slice(0, 16);
    const authTag = value.slice(-16);
    const encrypted = value.slice(16, -16);
    const decipher = crypto.createDecipheriv(ALGORITHM, keyBuffer, iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([
      decipher.update(encrypted),
      decipher.final(),
    ]);
    return decrypted.toString('utf8');
  }
}

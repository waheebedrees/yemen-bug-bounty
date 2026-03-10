import * as crypto from 'crypto';
import { Column, ColumnOptions, ValueTransformer } from 'typeorm';

/** Encryption key – in production, use a KMS or secure environment variable. */
const ENCRYPTION_KEY =
  process.env.ENCRYPTION_KEY || '32_byte_key_for_data_encryption_change_me';
const keyBuffer = crypto.createHash('sha256').update(ENCRYPTION_KEY).digest(); // always 32 bytes
const ALGORITHM = 'aes-256-gcm';

/**
 * Value transformer that encrypts data when stored and decrypts when retrieved.
 * Automatically stringifies non‑string values to JSON before encryption.
 */
export class EncryptionTransformer implements ValueTransformer {
  /**
   * Encrypts a value before writing to the database.
   * @param value – any JavaScript value (string, object, array, etc.)
   * @returns Buffer containing IV + encrypted data + auth tag, or null if value is null/undefined.
   */
  to(value: any): Buffer | null {
    if (value === null || value === undefined) return null;
    const stringValue =
      typeof value === 'string' ? value : JSON.stringify(value);
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(ALGORITHM, keyBuffer, iv);
    const encrypted = Buffer.concat([
      cipher.update(stringValue, 'utf8'),
      cipher.final(),
    ]);
    const authTag = cipher.getAuthTag();
    return Buffer.concat([iv, encrypted, authTag]);
  }

  /**
   * Decrypts a value after reading from the database.
   * @param value – Buffer containing IV + encrypted data + auth tag
   * @returns Original value (parsed from JSON if applicable, otherwise string).
   */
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
    const stringValue = decrypted.toString('utf8');
    try {
      return JSON.parse(stringValue);
    } catch {
      return stringValue;
    }
  }
}

/**
 * Decorator that marks a property as encrypted using the EncryptionTransformer.
 * @param options – standard TypeORM column options (optional)
 */
export function EncryptedColumn(options?: ColumnOptions): PropertyDecorator {
  return Column({
    type: 'bytea',
    transformer: new EncryptionTransformer(),
    nullable: true,
    ...options,
  });
}

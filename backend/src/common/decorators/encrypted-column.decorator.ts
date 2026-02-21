import { Column, ColumnOptions } from 'typeorm';
import { EncryptionTransformer } from '../transformers/encryption.transformer';

export function EncryptedColumn(options?: ColumnOptions): PropertyDecorator {
  return Column({
    type: 'bytea',
    transformer: new EncryptionTransformer(),
    nullable: true,
    ...options,
  });
}

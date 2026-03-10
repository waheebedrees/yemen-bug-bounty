/**
 * Tracks encryption keys managed by a Key Management Service (KMS).
 * Used for key rotation and compliance with Yemeni encryption standards.
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  JoinColumn,
  Index,
  Unique,
  Check,
  ValueTransformer,
  ColumnOptions,
  PrimaryColumn,
} from 'typeorm';
import { BaseEntityExtended } from '../base.entity';
import { KeyState } from '../../../common/enums';

@Entity('encryption_key_references')
// @Index(['kmsKeyId'], { unique: true })
// @Index(['keyAlias'])
// @Index(['keyState'])
// @Index(['nextRotationAt'])
export class EncryptionKeyReference extends BaseEntityExtended {
  /** Unique identifier of the key in the KMS. */
  @Column({ unique: true, length: 255 })
  kmsKeyId: string;

  /** Human‑readable alias for the key. */
  @Column({ length: 255 })
  keyAlias: string;

  /** Optional description of the key's purpose. */
  @Column({ type: 'text', nullable: true })
  keyDescription: string;

  /** Specifications of the key (algorithm, size, origin, Yemeni approval status). */
  @Column({
    type: 'jsonb',
    default: {
      algorithm: 'AES-256-GCM',
      keySize: 256,
      origin: 'KMS',
      yemeniApproved: true,
    },
  })
  keySpec: any;

  /** Current state of the key (active, rotating, inactive, etc.). */
  @Column({ enum: KeyState, default: KeyState.ACTIVE })
  keyState: KeyState;

  /** Number of days between key rotations. */
  @Column({ default: 90 })
  rotationIntervalDays: number;

  /** Timestamp when the key was activated. */
  @Column({ type: 'timestamptz', nullable: true })
  activatedAt: Date;

  /** Timestamp of the last rotation. */
  @Column({ type: 'timestamptz', nullable: true })
  lastRotatedAt: Date;

  /** Generated column indicating the next scheduled rotation date. */
  // @Column({ type: 'timestamptz', generatedType: 'STORED', asExpression: `COALESCE(last_rotated_at, activated_at) + (rotation_interval_days || ' days')::INTERVAL` })
  // nextRotationAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  nextRotationAt: Date;

  /** List of database tables encrypted with this key. */
  @Column('simple-array', { nullable: true })
  encryptedTables: string[];

  /** Timestamp when the key was last used for encryption/decryption. */
  @Column({ type: 'timestamptz', nullable: true })
  lastUsedAt: Date;

  /** Yemeni certificate ID if the key is certified by Yemeni authorities. */
  @Column({ nullable: true, length: 100 })
  yemeniCertificateId: string;

  /** Entity that certified the key for use in Yemen. */
  @Column({ nullable: true, length: 255 })
  certifiedBy: string;

  /** Expiry date of the Yemeni certification. */
  @Column({ type: 'date', nullable: true })
  certificationExpiry: Date;
}

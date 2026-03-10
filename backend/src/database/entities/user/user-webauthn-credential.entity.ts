// modules/auth/entities/user-webauthn-credential.entity.ts
import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from './user.entity';

// Optional: Add to enums if you want to categorize authenticator type
export enum AuthenticatorType {
  PLATFORM = 'platform',
  ROAMING = 'roaming',
}

@Entity('user_webauthn_credentials')
@Index(['credentialId'], { unique: true })
@Index(['userId'])
export class UserWebAuthnCredential {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  /** WebAuthn credential ID (base64url encoded) */
  @Column({ length: 512, unique: true })
  credentialId: string;

  /** Public key in COSE format, base64url encoded */
  @Column({ type: 'text' })
  publicKey: string;

  /** Signature counter – used to detect cloned authenticators */
  @Column({ type: 'bigint', default: 0 })
  counter: number;

  /** Optional: user‑friendly name for the authenticator */
  @Column({ nullable: true, length: 255 })
  name: string;

  /** Optional: device information (e.g., "YubiKey 5C") */
  @Column({ nullable: true, length: 255 })
  deviceName: string;

  /** AAGUID – identifies the model of authenticator */
  @Column({ nullable: true, length: 36 })
  aaguid: string;

  /** Transports supported by the authenticator (e.g., ['usb', 'nfc']) */
  @Column({ type: 'jsonb', nullable: true })
  transports: string[];

  /** Type of authenticator (platform or roaming) – optional */
  @Column({ enum: AuthenticatorType, nullable: true })
  authenticatorType: AuthenticatorType;

  /** Whether the credential is active (not revoked) */
  @Column({ default: true })
  isActive: boolean;

  /** Last time this credential was used */
  @Column({ type: 'timestamptz', nullable: true })
  lastUsedAt: Date;

  /** Number of times used */
  @Column({ default: 0 })
  useCount: number;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => User, (user) => user.webauthnCredentials, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'userId' })
  user: User;
}

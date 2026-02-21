export type EncryptionAlgorithm =
  | 'aes-256-gcm'
  | 'aes-192-gcm'
  | 'aes-128-gcm'
  | 'aes-256-cbc'
  | 'aes-192-cbc'
  | 'aes-128-cbc'
  | 'chacha20-poly1305';

export type HashingAlgorithm =
  | 'sha256'
  | 'sha384'
  | 'sha512'
  | 'sha3-256'
  | 'sha3-384'
  | 'sha3-512'
  | 'blake2b512'
  | 'blake2s256';

export type KeyType = 'rsa' | 'ec' | 'ed25519';

export interface EncryptionResult {
  cipherText: string;
  iv: string;
  authTag?: string;
  algorithm: EncryptionAlgorithm;
  keyId: string;
  timestamp: string;
}

export interface HashingResult {
  hash: string;
  salt: string;
  algorithm: HashingAlgorithm;
  timestamp: string;
}

export interface KeyPair {
  publicKey: string;
  privateKey: string;
  type: KeyType;
  createdAt: Date;
  metadata: Record<string, any>;
}

export interface EncryptionKey {
  id: string;
  type: 'symmetric' | 'asymmetric';
  algorithm: string;
  key?: string; // For symmetric keys
  publicKey?: string; // For asymmetric keys
  privateKey?: string; // For asymmetric keys
  createdAt: Date;
  expiresAt: Date;
  version: number;
  previousKeyId?: string;
  loadedFromStorage?: boolean;
  revoked?: boolean;
  revokedAt?: Date;
  revocationReason?: string;
  metadata: KeyMetadata;
}

export interface KeyMetadata {
  generatedAt?: string;
  source?: 'system-generated' | 'user-provided' | 'hsm';
  keyUsage?: string[];
  owner?: string;
  tags?: string[];
}

export interface KeyRotationSchedule {
  interval: 'daily' | 'weekly' | 'monthly';
  time: string; // HH:mm format
  keys: string[];
}

export interface AlgorithmInfo {
  name: string;
  keyLength: number;
  ivLength: number;
  blockSize: number;
  mode: string;
  secure: boolean;
  recommended: boolean;
}

export interface SupportedAlgorithms {
  encryption?: EncryptionAlgorithm[];
  hashing?: HashingAlgorithm[];
  password?: string[];
}

export interface CryptoOptions {
  encryptionAlgorithm?: EncryptionAlgorithm;
  hashingAlgorithm?: HashingAlgorithm;
  keyId?: string;
  salt?: string;
  iterations?: number;
  keyLength?: number;
}

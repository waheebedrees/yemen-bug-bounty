import { AlgorithmInfo } from './crypto.types';

export const ENCRYPTION_ALGORITHMS: Record<string, AlgorithmInfo> = {
  'aes-256-gcm': {
    name: 'AES-256-GCM',
    keyLength: 32,
    ivLength: 12,
    blockSize: 16,
    mode: 'GCM',
    secure: true,
    recommended: true,
  },
  'aes-192-gcm': {
    name: 'AES-192-GCM',
    keyLength: 24,
    ivLength: 12,
    blockSize: 16,
    mode: 'GCM',
    secure: true,
    recommended: true,
  },
  'aes-128-gcm': {
    name: 'AES-128-GCM',
    keyLength: 16,
    ivLength: 12,
    blockSize: 16,
    mode: 'GCM',
    secure: true,
    recommended: true,
  },
  'aes-256-cbc': {
    name: 'AES-256-CBC',
    keyLength: 32,
    ivLength: 16,
    blockSize: 16,
    mode: 'CBC',
    secure: true,
    recommended: false,
  },
  'aes-192-cbc': {
    name: 'AES-192-CBC',
    keyLength: 24,
    ivLength: 16,
    blockSize: 16,
    mode: 'CBC',
    secure: true,
    recommended: false,
  },
  'aes-128-cbc': {
    name: 'AES-128-CBC',
    keyLength: 16,
    ivLength: 16,
    blockSize: 16,
    mode: 'CBC',
    secure: true,
    recommended: false,
  },
  'chacha20-poly1305': {
    name: 'ChaCha20-Poly1305',
    keyLength: 32,
    ivLength: 12,
    blockSize: 64,
    mode: 'stream',
    secure: true,
    recommended: true,
  },
};

export const HASHING_ALGORITHMS: Record<string, AlgorithmInfo> = {
  sha256: {
    name: 'SHA-256',
    keyLength: 0,
    ivLength: 0,
    blockSize: 64,
    mode: 'hash',
    secure: true,
    recommended: true,
  },
  sha384: {
    name: 'SHA-384',
    keyLength: 0,
    ivLength: 0,
    blockSize: 128,
    mode: 'hash',
    secure: true,
    recommended: true,
  },
  sha512: {
    name: 'SHA-512',
    keyLength: 0,
    ivLength: 0,
    blockSize: 128,
    mode: 'hash',
    secure: true,
    recommended: true,
  },
  sha3_256: {
    name: 'SHA3-256',
    keyLength: 0,
    ivLength: 0,
    blockSize: 136,
    mode: 'hash',
    secure: true,
    recommended: true,
  },
  sha3_384: {
    name: 'SHA3-384',
    keyLength: 0,
    ivLength: 0,
    blockSize: 104,
    mode: 'hash',
    secure: true,
    recommended: true,
  },
  sha3_512: {
    name: 'SHA3-512',
    keyLength: 0,
    ivLength: 0,
    blockSize: 72,
    mode: 'hash',
    secure: true,
    recommended: true,
  },
  blake2b512: {
    name: 'BLAKE2b-512',
    keyLength: 0,
    ivLength: 0,
    blockSize: 128,
    mode: 'hash',
    secure: true,
    recommended: true,
  },
  blake2s256: {
    name: 'BLAKE2s-256',
    keyLength: 0,
    ivLength: 0,
    blockSize: 64,
    mode: 'hash',
    secure: true,
    recommended: true,
  },
};

export const IV_LENGTHS: Record<string, number> = {
  'aes-256-gcm': 12,
  'aes-192-gcm': 12,
  'aes-128-gcm': 12,
  'aes-256-cbc': 16,
  'aes-192-cbc': 16,
  'aes-128-cbc': 16,
  'chacha20-poly1305': 12,
};

export const KEY_LENGTHS: Record<string, number> = {
  'aes-256-gcm': 32,
  'aes-192-gcm': 24,
  'aes-128-gcm': 16,
  'aes-256-cbc': 32,
  'aes-192-cbc': 24,
  'aes-128-cbc': 16,
  'chacha20-poly1305': 32,
};

export const AUTH_TAG_LENGTH = 16;
export const BCRYPT_SALT_ROUNDS = 12;
export const RSA_KEY_SIZE = 2048;
export const ECDSA_CURVE = 'prime256v1';

export const ARGON2_OPTIONS = {
  type: 2, // Argon2id
  memoryCost: 65536,
  timeCost: 3,
  parallelism: 4,
  hashLength: 32,
};

export const KEY_ROTATION_SCHEDULE = {
  daily: '0 4 * * *', // 4 AM daily
  weekly: '0 4 * * 0', // 4 AM every Sunday
  monthly: '0 4 1 * *', // 4 AM on 1st of month
};

export const ENCODING_TYPES = ['hex', 'base64', 'base64url', 'utf8'] as const;

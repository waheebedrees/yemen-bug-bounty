import { registerAs } from '@nestjs/config';

export default registerAs('crypto', () => ({
  // Encryption configuration
  defaultEncryptionAlgorithm:
    process.env.DEFAULT_ENCRYPTION_ALGORITHM || 'aes-256-gcm',
  defaultHashingAlgorithm: process.env.DEFAULT_HASHING_ALGORITHM || 'sha256',

  // Key management
  keyRotationDays: process.env.KEY_ROTATION_DAYS
    ? parseInt(process.env.KEY_ROTATION_DAYS, 10)
    : 10,
  masterKeyId: process.env.MASTER_KEY_ID || 'master',

  // Password hashing
  passwordHashingAlgorithm: process.env.PASSWORD_HASHING_ALGORITHM || 'argon2',
  bcryptSaltRounds: process.env.BCRYPT_SALT_ROUNDS
    ? parseInt(process.env.BCRYPT_SALT_ROUNDS, 10)
    : 12,

  // Argon2 configuration
  argon2MemoryCost: process.env.ARGON2_MEMORY_COST
    ? parseInt(process.env.ARGON2_MEMORY_COST, 10)
    : 65536,
  argon2TimeCost: process.env.ARGON2_TIME_COST
    ? parseInt(process.env.ARGON2_TIME_COST, 10)
    : 3,
  argon2Parallelism: process.env.ARGON2_PARALLELISM
    ? parseInt(process.env.ARGON2_PARALLELISM, 10)
    : 4,

  // Key generation
  rsaKeySize: process.env.RSA_KEY_SIZE
    ? parseInt(process.env.RSA_KEY_SIZE, 10)
    : 2048,
  ecdsaCurve: process.env.ECDSA_CURVE || 'prime256v1',

  // Security
  enforceKeyRotation: process.env.ENFORCE_KEY_ROTATION !== 'false',
  storeKeysInRedis: process.env.STORE_KEYS_IN_REDIS === 'true',

  // Monitoring
  enableCryptoMetrics: process.env.ENABLE_CRYPTO_METRICS === 'true',
  cryptoHealthCheckInterval: process.env.CRYPTO_HEALTH_CHECK_INTERVAL
    ? parseInt(process.env.CRYPTO_HEALTH_CHECK_INTERVAL, 10)
    : 300000, // 5 minutes
}));

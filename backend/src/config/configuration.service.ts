import { registerAs } from '@nestjs/config';
import * as Joi from 'joi';

export default registerAs('config', () => ({
  // App
  nodeEnv: process.env.NODE_ENV || 'development',
  port: process.env.PORT ? parseInt(process.env.PORT, 10) : 3000,
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',

  // Database
  database: {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 5432,
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    synchronize: process.env.DB_SYNC === 'true',
  },

  // Security
  security: {
    sessionSecret: process.env.SESSION_SECRET,
    bcryptSaltRounds: process.env.BCRYPT_SALT_ROUNDS
      ? parseInt(process.env.BCRYPT_SALT_ROUNDS, 10)
      : 12,
    tokenExpiry: process.env.TOKEN_EXPIRY || '1d',
    refreshTokenExpiry: process.env.REFRESH_TOKEN_EXPIRY || '7d',
  },

  // Rate Limiting
  rateLimit: {
    ttl: process.env.RATE_LIMIT_TTL
      ? parseInt(process.env.RATE_LIMIT_TTL, 10)
      : 60,
    max: process.env.RATE_LIMIT_MAX
      ? parseInt(process.env.RATE_LIMIT_MAX, 10)
      : 100,
    loginTtl: process.env.LOGIN_RATE_LIMIT_TTL
      ? parseInt(process.env.LOGIN_RATE_LIMIT_TTL, 10)
      : 300,
    loginMax: process.env.LOGIN_RATE_LIMIT_MAX
      ? parseInt(process.env.LOGIN_RATE_LIMIT_MAX, 10)
      : 5,
  },

  // Session
  session: {
    duration: process.env.SESSION_DURATION
      ? parseInt(process.env.SESSION_DURATION, 10)
      : 86400000,
    rememberMeDuration: process.env.REMEMBER_ME_DURATION
      ? parseInt(process.env.REMEMBER_ME_DURATION, 10)
      : 2592000000,
    rotationInterval: process.env.SESSION_ROTATION_INTERVAL
      ? parseInt(process.env.SESSION_ROTATION_INTERVAL, 10)
      : 3600000,
    inactiveSessionDays: process.env.INACTIVE_SESSION_DAYS
      ? parseInt(process.env.INACTIVE_SESSION_DAYS, 10)
      : 30,
  },

  // Cookies
  cookies: {
    secure: process.env.COOKIE_SECURE === 'true',
    sameSite:
      (process.env.COOKIE_SAME_SITE as 'lax' | 'strict' | 'none') || 'strict',
    domain: process.env.COOKIE_DOMAIN,
  },
}));

export const configurationValidationSchema = Joi.object({
  // Platform
  NODE_ENV: Joi.string()
    .valid('development', 'staging', 'production')
    .default('development'),

  APP_NAME: Joi.string().required(),
  APP_NAME_AR: Joi.string().required(),
  PORT: Joi.number().port().default(3000),
  TZ: Joi.string().default('Asia/Aden'),
  LOCALE: Joi.string().default('ar_YE'),
  DEFAULT_LANGUAGE: Joi.string().valid('ar', 'en').default('ar'),

  // Security
  JWT_SECRET: Joi.string().required().min(32),
  JWT_EXPIRATION: Joi.string().default('1d'),
  MAX_LOGIN_ATTEMPTS: Joi.number().min(1).max(10).default(5),
  MFA_REQUIRED: Joi.boolean().default(true),

  // Encryption
  ENCRYPTION_ALGORITHM: Joi.string()
    .valid('aes-256-gcm', 'aes-256-cbc')
    .default('aes-256-gcm'),
  KEY_ROTATION_DAYS: Joi.number().min(30).max(365).default(90),
  KMS_ENABLED: Joi.boolean().default(false),
  KMS_REGION: Joi.string()
    .valid('me-south-1', 'ap-south-1', 'eu-central-1')
    .when('KMS_ENABLED', { is: true, then: Joi.required() }),

  // Yemen Compliance
  YEMEN_NCA_API_URL: Joi.string().uri().required(),
  YEMEN_NCA_API_KEY: Joi.string().required(),
  YEMEN_NCA_CERTIFICATE_NUMBER: Joi.string().required(),
  YEMEN_NCA_NOTIFICATION_THRESHOLD: Joi.string()
    .valid('critical', 'high')
    .default('critical'),

  YEMEN_CB_API_URL: Joi.string().uri(),
  YEMEN_CB_API_KEY: Joi.string(),
  YEMEN_CB_LICENSE_NUMBER: Joi.string(),
  YEMEN_CB_APPROVAL_THRESHOLD: Joi.number().default(3000),

  DATA_RETENTION_DAYS: Joi.number().min(365).default(365),
  DATA_STORAGE_LOCATION: Joi.string(),
  CROSS_BORDER_TRANSFER: Joi.boolean().valid(false).default(false),

  // Database
  DB_HOST: Joi.string().required(),
  DB_PORT: Joi.number().port().default(5432),
  DB_USERNAME: Joi.string().required(),
  DB_PASSWORD: Joi.string().required(),
  DB_NAME: Joi.string().required(),
  DB_SSL: Joi.boolean().default(false),

  // Redis
  REDIS_HOST: Joi.string().required(),
  REDIS_PORT: Joi.number().port().default(6379),
  REDIS_PASSWORD: Joi.string(),

  // Storage
  STORAGE_PROVIDER: Joi.string().valid('s3', 'local', 'azure').default('local'),
  S3_REGION: Joi.string().when('STORAGE_PROVIDER', {
    is: 's3',
    then: Joi.required(),
  }),
  S3_BUCKET: Joi.string().when('STORAGE_PROVIDER', {
    is: 's3',
    then: Joi.required(),
  }),

  // Email
  EMAIL_PROVIDER: Joi.string().valid('smtp', 'ses', 'sendgrid').default('smtp'),
  SMTP_HOST: Joi.string().when('EMAIL_PROVIDER', {
    is: 'smtp',
    then: Joi.required(),
  }),
  SMTP_PORT: Joi.number().port().when('EMAIL_PROVIDER', {
    is: 'smtp',
    then: Joi.required(),
  }),
  EMAIL_FROM_ADDRESS: Joi.string().email().required(),

  // Payment
  DEFAULT_CURRENCY: Joi.string().valid('USD', 'YER', 'SAR').default('USD'),
  TAX_ENABLED: Joi.boolean().default(true),
  TAX_RATE: Joi.number().min(0).max(100).default(10),
  MINIMUM_BOUNTY: Joi.number().min(1).default(50),
  MAXIMUM_BOUNTY: Joi.number().min(100).default(10000),

  // Monitoring
  MONITORING_ENABLED: Joi.boolean().default(true),
  ALERTS_ENABLED: Joi.boolean().default(true),

  // Backup
  BACKUP_ENABLED: Joi.boolean().default(true),
  BACKUP_RETENTION_DAYS: Joi.number().min(7).default(30),
  YEMEN_STORAGE_REQUIRED: Joi.boolean().default(true),

  // Yemen-specific validation
  YEMEN_SPECIFIC: Joi.object({
    governorate: Joi.string()
      .valid(
        'Aden',
        'Amran',
        'Abyan',
        'Al_Bayda',
        'Al_Dhalee',
        'Al_Hudaydah',
        'Al_Jawf',
        'Al_Mahrah',
        'Al_Mahwit',
        'Amanat_Al_Asimah',
        'Dhamar',
        'Hadramaut',
        'Hajjah',
        'Ibb',
        'Lahij',
        'Marib',
        'Raymah',
        'Saada',
        'Sanaa',
        'Shabwah',
        'Socotra',
        'Taiz',
      )
      .required(),

    institution_type: Joi.string()
      .valid(
        'government_ministry',
        'government_agency',
        'military',
        'security_forces',
        'central_bank',
        'commercial_bank',
        'telecom',
        'energy_oil_gas',
        'water_sanitation',
        'health_hospital',
        'education_university',
        'transportation',
        'critical_infrastructure',
        'private_corporation',
        'ngo_international',
        'other',
      )
      .required(),

    compliance_officer: Joi.object({
      name: Joi.string().required(),
      email: Joi.string().email().required(),
      phone: Joi.string().required(),
    }).required(),
  }).optional(),
}).custom((value, helpers) => {
  // Yemen-specific cross-field validation

  // If in production, KMS must be enabled
  if (value.NODE_ENV === 'production' && !value.KMS_ENABLED) {
    return helpers.error('any.custom', {
      message: 'KMS must be enabled in production for Yemen compliance',
    });
  }

  // Cross-border transfer must always be false
  if (value.CROSS_BORDER_TRANSFER !== false) {
    return helpers.error('any.custom', {
      message: 'Cross-border data transfer is prohibited under Yemen law',
    });
  }

  // Data retention must be at least 365 days
  if (value.DATA_RETENTION_DAYS < 365) {
    return helpers.error('any.custom', {
      message: 'Data retention must be at least 365 days for Yemen compliance',
    });
  }

  // If S3 is used, region must be Yemen-compliant
  if (value.STORAGE_PROVIDER === 's3') {
    const allowedRegions = ['me-south-1', 'ap-south-1', 'eu-central-1'];
    if (!allowedRegions.includes(value.S3_REGION)) {
      return helpers.error('any.custom', {
        message: `S3 region must be one of: ${allowedRegions.join(', ')} for Yemen compliance`,
      });
    }
  }

  return value;
});

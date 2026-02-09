import { Module, Global, OnModuleDestroy } from '@nestjs/common';

import { ValidationService } from './validation.service';
import { CryptoService } from './crypto.service';
import { RateLimiterService } from './rate-limiter.service';
import { JwtService } from './jwt-native.service';
import { CsrfService } from './csrf.service';
import { AuditService } from './audit.service';

// import { FileUploadSecurityService } from './file-upload.service';
// import { SecurityHeadersService } from './headers.service';
// import { SecureSessionService } from './session.service';

// import { SecurityLogService } from './security-log.service';
@Global()
@Module({
  providers: [
    CryptoService,
    JwtService,
    ValidationService,
    CsrfService,
    RateLimiterService,
    AuditService,
    // SecurityLogService,
    // SecurityHeadersService,
    // FileUploadSecurityService,
    // SecureSessionService,
    {
      provide: 'SECURITY_CONFIG',
      useValue: {
        jwtSecret: process.env.JWT_SECRET,
        sessionDuration: 24 * 60 * 60 * 1000,
        rateLimitWindow: 15 * 60 * 1000,
        rateLimitMax: 100,
        allowedOrigins: JSON.parse(
          process.env.ALLOWED_ORIGINS || '["http://localhost:3000"]',
        ),
      },
    },
  ],
  exports: [
    CryptoService,
    JwtService,
    ValidationService,
    CsrfService,
    RateLimiterService,
    AuditService,
    // SecurityLogService,
    // SecurityHeadersService,
    // FileUploadSecurityService,
    // SecureSessionService,
  ],
})
export class SecurityModule implements OnModuleDestroy {
  constructor(
    private readonly rateLimiter: RateLimiterService,
    // private readonly sessionService: SecureSessionService
  ) {}
  onModuleDestroy() {
    this.rateLimiter.destroy();
    // this.sessionService.destroy();
  }
}

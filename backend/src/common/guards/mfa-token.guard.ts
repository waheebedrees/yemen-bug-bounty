// src/auth/guards/mfa-token.guard.ts
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { RedisService } from 'src/shared/custom-cache/redis.service';

@Injectable()
export class MfaTokenGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
    private redisService: RedisService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const authHeader = req.headers.authorization;
    if (!authHeader) throw new UnauthorizedException('Missing MFA token');

    const token = authHeader.split(' ')[1];
    try {
      const payload = this.jwtService.verify(token, {
        secret: this.configService.get('JWT_MFA_SECRET'),
      });
      if (payload.type !== 'mfa_required') throw new Error();

      // Check if jti is still valid (not used)
      const exists = await this.redisService.get(`mfa:jti:${payload.jti}`);
      if (!exists) throw new UnauthorizedException('Token already used');

      // Attach payload to request for later use
      req.mfaPayload = payload;
      return true;
    } catch (e) {
      throw new UnauthorizedException('Invalid or expired MFA token');
    }
  }
}

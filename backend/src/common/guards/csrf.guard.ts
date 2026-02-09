import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Request } from 'express';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { SessionService } from 'src/auth/services/session.service';
@Injectable()
export class CsrfGuard implements CanActivate {
  constructor(
    private sessionService: SessionService,
    private reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    // Skip CSRF check for safe methods
    const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
    if (safeMethods.includes(request.method)) {
      return true;
    }

    // Get CSRF token from cookie and header
    const csrfCookie = request.cookies?.csrf_token;
    const csrfHeader = request.headers['x-csrf-token'] as string;
    console.log('CSRF Cookie:', csrfCookie);
    console.log('CSRF Header:', csrfHeader);

    // Check if both tokens exist
    if (!csrfCookie || !csrfHeader) {
      console.log('CSRF tokens missing');
      throw new ForbiddenException('CSRF token missing');
    }

    // Verify CSRF token matches
    if (csrfCookie !== csrfHeader) {
      console.log('CSRF tokens do not match');
      throw new ForbiddenException('Invalid CSRF token');
    }

    // Additional validation with session
    if (request.session && request.session.id) {
      try {
        const session = await this.sessionService.sessionRepository.findOne({
          where: { id: request.session.id, isRevoked: false },
        });

        if (!session || session.csrfToken !== csrfHeader) {
          console.log('Session CSRF validation failed');
          throw new ForbiddenException('CSRF token validation failed');
        }
      } catch (error) {
          console.log('Session validation error:', error.message);
          throw new ForbiddenException('CSRF token validation failed');
      }
    }

    return true;
  }
}

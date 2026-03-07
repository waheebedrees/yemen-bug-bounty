// import {
//   Injectable,
//   CanActivate,
//   ExecutionContext,
//   UnauthorizedException,
// } from '@nestjs/common';
// import { Reflector } from '@nestjs/core';
// import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
// import { SessionService } from 'src/auth/services/session.service';

// @Injectable()
// export class AuthGuard implements CanActivate {
//   constructor(
//     private sessionService: SessionService,
//     private reflector: Reflector,
//   ) {}

//   async canActivate(context: ExecutionContext): Promise<boolean> {
//     const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
//       context.getHandler(),
//       context.getClass(),
//     ]);

//     if (isPublic) {
//       return true;
//     }

//     const request = context.switchToHttp().getRequest();
//     const response = context.switchToHttp().getResponse();

//     // Get session token from cookie
//     const sessionToken = request.cookies?.session_token;
//     // console.log("AuthGuard - sessionToken:", sessionToken);

//     if (!sessionToken) {
//       // Clear invalid cookies
//       response.clearCookie('session_token');
//       response.clearCookie('csrf_token');
//       throw new UnauthorizedException('Your Unauthorized');
//     }
//     try {
//       // Validate session
//       const sessionData =
//         await this.sessionService.validateSessionByToken(sessionToken);
//       if (!sessionData) {
//         throw new UnauthorizedException('Invalid');
//       }
//       request.user = sessionData.user;
//       request.session = sessionData.session;
//       // console.log("AuthGuard - User attached:", sessionData.user.email);
//       // console.log("AuthGuard - Session attached:", sessionData.session.id);
//       return true;

//       // Attach user and session to request
//     } catch (error) {
//       // Clear invalid cookies
//       response.clearCookie('session_token');
//       response.clearCookie('csrf_token');

//       if (error instanceof UnauthorizedException) {
//         throw error;
//       }
//       throw new UnauthorizedException('Invalid session');
//     }
//   }
// }

import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { SessionService } from 'src/auth/services/session.service';

@Injectable()
export class AuthGuard implements CanActivate {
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

    // Get session token from cookie
    const sessionToken = request.cookies?.session_token;
    if (!sessionToken) {
      this.clearCookies(response);
      throw new UnauthorizedException('Your Unauthorized');
    }

    try {
      // Validate session (this also optionally validates CSRF if provided)
      const sessionData =
        await this.sessionService.validateSessionByToken(sessionToken);

      if (!sessionData) {
        this.clearCookies(response);
        throw new UnauthorizedException(
          'Your session has expired. Please log in again.',
        );
      }

      if (sessionData.session.isExpired()) {
        this.clearCookies(response);
        throw new UnauthorizedException(
          'Your session has expired. Please log in again.',
        );
      }
      // Attach user and session to request
      request.user = sessionData.user;
      request.session = sessionData.session;

      console.log('AuthGuard - User attached:', sessionData.user.email);
      console.log('AuthGuard - Session attached:', sessionData.session.id);
      // CSRF check for non-safe methods
      const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
      if (!safeMethods.includes(request.method)) {
        const csrfCookie = request.cookies?.csrf_token;
        const csrfHeader = request.headers['x-csrf-token'] as string;

        if (!csrfCookie || !csrfHeader || csrfCookie !== csrfHeader) {
          throw new ForbiddenException('Session expired or invalid'); // generic
        }

        // Validate CSRF token against stored hash in session
        const isValidCsrf = await this.sessionService.validateCSRFToken(
          sessionData.session.id,
          csrfHeader,
        );

        if (!isValidCsrf) {
          throw new ForbiddenException('Session expired or invalid');
        }
      }

      return true;
    } catch (error) {
      this.clearCookies(response);
      if (
        error instanceof UnauthorizedException ||
        error instanceof ForbiddenException
      ) {
        throw error;
      }
      throw new UnauthorizedException('Authentication failed');
    }
  }

  private clearCookies(response: any) {
    response.clearCookie('session_token', { path: '/' });
    response.clearCookie('csrf_token', { path: '/' });
  }
}

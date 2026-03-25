import { Injectable } from '@nestjs/common';
import { Response } from 'express';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class CookieService {
  constructor(private configService: ConfigService) {}

  setSessionCookies(
    res: Response,
    sessionToken: string,
    csrfToken: string,
    isRememberMe: boolean = false,
  ) {
    const isProduction =
      this.configService.get<string>('NODE_ENV') === 'production';
    const maxAge = isRememberMe
      ? 30 * 24 * 60 * 60 * 1000 // 30 days
      : 24 * 60 * 60 * 1000; // 1 day

    // Session token cookie (HTTP-only, Secure)
    res.cookie('session_token', sessionToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'strict',
      maxAge,
      path: '/',
    });

    // CSRF token cookie (accessible to client for AJAX requests)
    res.cookie('csrf_token', csrfToken, {
      httpOnly: false, // Needs to be accessible to JavaScript
      secure: isProduction,
      sameSite: 'strict',
      maxAge,
      path: '/',
    });
  }

  clearSessionCookies(res: Response) {
    res.clearCookie('session_token', { path: '/' });
    res.clearCookie('csrf_token', { path: '/' });
  }
}

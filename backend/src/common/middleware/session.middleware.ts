import {
  Injectable,
  NestMiddleware,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { SessionService } from 'src/modules/session/session.service';
import { UAParser } from 'ua-parser-js';

@Injectable()
export class SessionMiddleware implements NestMiddleware {
  private readonly logger = new Logger(SessionMiddleware.name);
  constructor(private sessionService: SessionService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const sessionToken = req.cookies?.session_token;
    const { method, originalUrl, ip } = req;
    const userAgent = req.get('user-agent') || '';

    console.log('\n========== Middleware =============== ');
    console.log(
      `method=${method} url=${originalUrl} ip= ${ip} userAgent ${userAgent}`,
    );

    if (sessionToken) {
      try {
        const sessionData =
          await this.sessionService.validateSessionByToken(sessionToken);
        if (sessionData) {
          req.user = sessionData.user;
          req.session = sessionData.session;
          console.log(
            'Middleware - Session validated for user:',
            sessionData.user.email,
          );
        }
      } catch (error) {
        // Clear invalid cookies
        // res.clearCookie('session_token');
        // res.clearCookie('csrf_token');
        // this.logger.warn(`Invalid session: ${error.message}`);
      }
    }

    res.on('finish', () => {
      const { statusCode } = res;
      console.debug(`statusCode=${statusCode}\n`);
    });

    next();
  }
}

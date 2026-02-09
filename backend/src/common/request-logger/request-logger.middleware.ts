import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction } from 'express';

@Injectable()
export class RequestLoggerMiddleware implements NestMiddleware {
  use(req: any, res: any, next: () => void) {
    const { method, originalUrl, ip } = req;
    const userAgent = req.get('user-agent') || '';
    const start = Date.now();
    // console.log(`[${req.method}] ${req.url}`);
    // console.log('Headers:', req.headers);
    // console.log('Body:', req.body);
    // console.log('Request...', req.method, req.url);
    // res.on('finish', () => {
    //   const { statusCode } = res;
    //   const duration = Date.now() - start;
    //   console.debug(
    //     `[${method}] ${originalUrl} ${statusCode} - ${duration}ms - ${ip} - ${userAgent}`,
    //   );
    // });

    next();
  }
}

import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Response } from 'express';

@Injectable()
export class CsrfInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const response = context.switchToHttp().getResponse<Response>();
    const request = context.switchToHttp().getResponse<Request>();

    //  return next.handle().pipe(
    //   map((data) => {
    //     // Add CSRF token to response if it exists in cookies
    //     const csrfToken = response.req.cookies?.csrf_token;
    //     if (csrfToken && data && typeof data === 'object') {
    //       console.log("Add CSRF token to response if it exists in cookies", response.req.cookies)
    //       return {
    //         ...data,
    //         _csrf: csrfToken,
    //       };
    //     }
    //     return data;
    //   }),
    // );

    return next.handle();
  }
}

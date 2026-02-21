// rls.interceptor.ts
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { getConnection } from 'typeorm';

@Injectable()
export class RLSInterceptor implements NestInterceptor {
  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const userId = user?.id || null;
    const sessionId = user?.sessionId || null;
    await getConnection().query(
      `SELECT set_config('app.current_user_id', $1, true),
              set_config('app.current_session_id', $2, true)`,
      [userId, sessionId],
    );
    return next.handle();
  }
}

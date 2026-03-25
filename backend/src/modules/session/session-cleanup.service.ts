import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { SessionService } from './session.service';

@Injectable()
export class SessionCleanupService {
  private readonly logger = new Logger(SessionCleanupService.name);

  constructor(private sessionService: SessionService) {}

  @Cron(CronExpression.EVERY_HOUR)
  async cleanupExpiredSessions() {
    try {
      const deleted = await this.sessionService.cleanupExpiredSessions();
      if (deleted > 0) {
        this.logger.log(`Cleaned up ${deleted} expired sessions`);
      }
    } catch (error) {
      this.logger.error('Failed to cleanup expired sessions', error.stack);
    }
  }

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async cleanupInactiveSessions() {
    try {
      const revoked = await this.sessionService.revokeInactiveSessions();
      if (revoked > 0) {
        this.logger.log(`Revoked ${revoked} inactive sessions`);
      }
    } catch (error) {
      this.logger.error('Failed to revoke inactive sessions', error.stack);
    }
  }
}

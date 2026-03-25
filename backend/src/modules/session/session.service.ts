import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan, Not } from 'typeorm';
import { CryptoService } from 'src/security/crypto/crypto.service';
import { SessionActivity, User, UserSession } from 'src/database/entities';

@Injectable()
export class SessionService {
  private readonly logger = new Logger(SessionService.name);
  private readonly LAST_ACTIVE_UPDATE_INTERVAL = 5 * 60 * 1000; // 5 minutes

  constructor(
    @InjectRepository(UserSession)
    private sessionRepository: Repository<UserSession>,
    @InjectRepository(SessionActivity)
    private readonly activityRepository: Repository<SessionActivity>,
    private cryptoService: CryptoService,
  ) {}

  async createSession(
    user: User,
    deviceInfo: any,
    isRememberMe: boolean = false,
  ): Promise<{
    sessionToken: string;
    csrfToken: string;
  }> {
    const sessionToken = this.cryptoService.generateSessionToken();
    const csrfToken = this.cryptoService.generateCSRFToken();
    const sessionDuration = isRememberMe
      ? 30 * 24 * 60 * 60 * 1000 // 30 days
      : 24 * 60 * 60 * 1000; // 1 day

    const session = this.sessionRepository.create({
      sessionTokenHash: await this.cryptoService.hashToken(sessionToken),
      user,
      userId: user.id,
      deviceInfo,
      expiresAt: new Date(Date.now() + sessionDuration),
      lastRotatedAt: new Date(),
      lastActiveAt: new Date(),
      isRememberMe,
      lookupKey: this.cryptoService.generateLookupKey(sessionToken),
      csrfTokenHash: await this.cryptoService.hashToken(csrfToken),
    });

    await this.sessionRepository.save(session);
    return { sessionToken, csrfToken };
  }

  async getSessionByToken(sessionToken: string): Promise<UserSession | null> {
    const lookupKey = this.cryptoService.generateLookupKey(sessionToken);

    const session = await this.sessionRepository.findOne({
      where: { lookupKey, isRevoked: false },
      relations: ['user', 'user.roles', 'user.roles.role'],
    });

    if (!session) {
      return null;
    }

    const isValidToken = await this.cryptoService.verifyToken(
      sessionToken,
      session.sessionTokenHash,
    );

    if (!isValidToken || session.isExpired()) {
      return null;
    }

    return session;
  }

  async validateSessionByToken(
    sessionToken: string,
    csrfToken?: string,
  ): Promise<{ session: UserSession; user: User } | null> {
    const session = await this.getSessionByToken(sessionToken);
    if (!session) {
      return null;
    }

    if (
      csrfToken &&
      !(await this.cryptoService.verifyHash(csrfToken, session.csrfTokenHash))
    ) {
      return null;
    }

    // Throttle lastActiveAt updates
    if (
      !session.lastActiveAt ||
      Date.now() - session.lastActiveAt.getTime() >
        this.LAST_ACTIVE_UPDATE_INTERVAL
    ) {
      session.lastActiveAt = new Date();
      await this.sessionRepository.save(session);
    }

    return { session, user: session.user };
  }

  async rotateSession(
    session: UserSession,
  ): Promise<{ newSessionToken: string; newCsrfToken: string }> {
    const newSessionToken = this.cryptoService.generateSessionToken();
    const newCsrfToken = this.cryptoService.generateCSRFToken();

    session.sessionTokenHash =
      await this.cryptoService.hashToken(newSessionToken);
    session.csrfTokenHash = await this.cryptoService.hashToken(newCsrfToken);
    session.lastRotatedAt = new Date();

    // Extend expiration if it's close to expiring
    if (session.expiresAt.getTime() - Date.now() < 24 * 60 * 60 * 1000) {
      const extension = session.isRememberMe
        ? 30 * 24 * 60 * 60 * 1000
        : 24 * 60 * 60 * 1000;
      session.expiresAt = new Date(Date.now() + extension);
    }

    await this.sessionRepository.save(session);

    return { newSessionToken, newCsrfToken };
  }

  async revokeSession(sessionId: string, userId: string): Promise<void> {
    await this.sessionRepository.update(
      { id: sessionId, userId },
      {
        isRevoked: true,
        terminatedAt: new Date(),
        terminatedReason: 'user_revoked',
      },
    );
  }

  async revokeAllSessions(
    userId: string,
    excludeSessionId?: string,
  ): Promise<void> {
    const where: any = { userId, isRevoked: false };
    if (excludeSessionId) {
      where.id = Not(excludeSessionId);
    }
    await this.sessionRepository.update(where, {
      isRevoked: true,
      terminatedAt: new Date(),
      terminatedReason: 'all_revoked',
    });
  }

  async getUserSessions(userId: string): Promise<UserSession[]> {
    return this.sessionRepository.find({
      where: { userId, isRevoked: false },
      order: { lastActiveAt: 'DESC' },
    });
  }

  async cleanupExpiredSessions(): Promise<number> {
    const result = await this.sessionRepository.delete({
      expiresAt: LessThan(new Date()),
    });
    return result.affected || 0;
  }

  async revokeInactiveSessions(maxInactiveDays: number = 30): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - maxInactiveDays);

    const result = await this.sessionRepository.update(
      { lastActiveAt: LessThan(cutoffDate), isRevoked: false },
      {
        isRevoked: true,
        terminatedAt: new Date(),
        terminatedReason: 'inactive',
      },
    );

    return result.affected || 0;
  }

  async validateCSRFToken(
    sessionId: string,
    csrfToken: string,
  ): Promise<boolean> {
    const session = await this.sessionRepository.findOne({
      where: { id: sessionId, isRevoked: false },
    });

    if (!session) {
      return false;
    }
    return this.cryptoService.verifyToken(csrfToken, session.csrfTokenHash);
  }

  /**
   * Log session activity
   */
  async logActivity(
    sessionId: string,
    userId: string,
    activityType: string,
    endpoint: string,
    ipAddress: string,
    userAgent: string,
    metadata?: Record<string, any>,
  ): Promise<void> {
    // const activity = this.activityRepository.create({
    //   sessionId,
    //   userId,
    //   action: activityType,
    //   endpoint,
    //   ipAddress,
    //   userAgent,
    //   occurredAt: new Date(),
    //   requestMetadata: metadata,
    // });
    // await this.activityRepository.save(activity);
  }

  /**
   * Check for suspicious activity based on IP and device fingerprint.
   * Call this from the guard or interceptor.
   */
  async checkSuspiciousActivity(
    session: UserSession,
    currentIp: string,
    currentUserAgent: string,
  ): Promise<void> {
    const suspiciousReasons: string[] = [];

    if (session.deviceInfo.ip !== currentIp) {
      suspiciousReasons.push('IP address changed');
    }

    if (session.deviceInfo.userAgent !== currentUserAgent) {
      suspiciousReasons.push('User agent changed');
    }

    if (suspiciousReasons.length > 0) {
      session.isRisky = true;
      session.riskReasons = suspiciousReasons;
      session.riskScore = Math.min(
        100,
        session.riskScore + suspiciousReasons.length * 20,
      );
      await this.sessionRepository.save(session);

      this.logger.warn(
        `Suspicious activity detected for session ${session.id}: ${suspiciousReasons.join(', ')}`,
      );
    }
  }

  async terminateSession(userId: string, sessionId: string): Promise<void> {
    const session = await this.sessionRepository.findOne({
      where: { id: sessionId, userId },
    });
    if (!session) throw new NotFoundException('Session not found');

    session.isRevoked = true;
    session.terminatedAt = new Date();
    session.revocationReason = 'user terminated';
    await this.sessionRepository.save(session);
  }

  async terminateOtherSessions(
    userId: string,
    currentSessionId: string,
  ): Promise<void> {
    await this.sessionRepository.update(
      { userId, isRevoked: false, id: Not(currentSessionId) },
      {
        isRevoked: true,
        terminatedAt: new Date(),
        revocationReason: 'terminate others',
      },
    );
  }
}

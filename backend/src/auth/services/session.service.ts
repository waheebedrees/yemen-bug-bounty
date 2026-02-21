import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { User } from 'src/database/entities';
import { UserSession } from '../../database/entities/UserSession.entity';
import { CryptoService } from 'src/security/crypto/crypto.service';
import { SessionActivity } from 'src/database/entities';
@Injectable()
export class SessionService {
  private readonly logger = new Logger(SessionService.name);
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
    refreshToken: string;
    csrfToken: string;
  }> {
    const sessionToken = this.cryptoService.generateSessionToken();
    const refreshToken = this.cryptoService.generateSessionToken();
    const csrfToken = this.cryptoService.generateCSRFToken();
    const sessionDuration = isRememberMe
      ? 30 * 24 * 60 * 60 * 1000 // 30 days
      : // : 1000; // 1 day
        24 * 60 * 60 * 1000; // 1 day

    const session = this.sessionRepository.create({
      sessionTokenHash: await this.cryptoService.hashToken(sessionToken),
      refreshTokenHash: await this.cryptoService.hashToken(refreshToken),
      user,
      userId: user.id,
      deviceInfo,
      expiresAt: new Date(Date.now() + sessionDuration),
      lastRotatedAt: new Date(),
      lastActiveAt: new Date(),
      isRememberMe,
      lookupKey: this.cryptoService.generateLookupKey(sessionToken), // KEEP THIS ONE
      csrfTokenHash: await this.cryptoService.hashToken(csrfToken),
    });
    await this.sessionRepository.save(session);
    return { sessionToken, refreshToken, csrfToken };
  }

  async getSessionByToken(sessionToken: string): Promise<UserSession | null> {
    const lookupKey = this.cryptoService.generateLookupKey(sessionToken);

    const session = await this.sessionRepository.findOne({
      where: { lookupKey, isRevoked: false },
      relations: ['user'],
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

    session.lastActiveAt = new Date();
    await this.sessionRepository.save(session);

    // Rotate session if needed
    // if (session.shouldRotate()) {
    //   await this.rotateSession(session);
    // }

    return { session, user: session.user };
  }

  async rotateSession(
    session: UserSession,
  ): Promise<{ newSessionToken: string }> {
    const newSessionToken = this.cryptoService.generateSessionToken();

    session.sessionTokenHash =
      await this.cryptoService.hashToken(newSessionToken);
    session.lastRotatedAt = new Date();

    // Extend expiration if it's close to expiring
    if (session.expiresAt.getTime() - Date.now() < 24 * 60 * 60 * 1000) {
      const extension = session.isRememberMe
        ? 30 * 24 * 60 * 60 * 1000
        : 24 * 60 * 60 * 1000;
      session.expiresAt = new Date(Date.now() + extension);
    }

    await this.sessionRepository.save(session);

    return { newSessionToken };
  }

  async revokeSession(sessionId: string, userId: string): Promise<void> {
    await this.sessionRepository.update(
      { id: sessionId, userId },
      { isRevoked: true },
    );
  }
  async revokeAllSessions(
    userId: string,
    excludeSessionId?: string,
  ): Promise<void> {
    const query: any = { userId, isRevoked: false };
    if (excludeSessionId) {
      query.id = { $not: excludeSessionId };
    }
    await this.sessionRepository.update(query, { isRevoked: true });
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
      { isRevoked: true },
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
    activityType: string,
    endpoint: string,
    ipAddress: string,
    userAgent: string,
  ): Promise<void> {
    const activity = new SessionActivity();
    activity.sessionId = sessionId;
    activity.action = activityType;
    activity.endpoint = endpoint;
    activity.ipAddress = ipAddress;
    activity.userAgent = userAgent;
    activity.occurredAt = new Date();
    await this.activityRepository.save(activity);
  }

  /**
   * Check for suspicious activity
   */
  private async checkSuspiciousActivity(
    session: UserSession,
    currentIp: string,
  ): Promise<void> {
    const suspiciousReasons: string[] = [];

    // Check IP change
    if (session.deviceInfo.ip !== currentIp) {
      suspiciousReasons.push('IP address changed');
    }
    // If suspicious, mark session
    if (suspiciousReasons.length > 0) {
      session.isRisky = true;
      session.riskReasons = suspiciousReasons;
      session.riskScore = Math.min(
        100,
        session.riskScore + suspiciousReasons.length * 20,
      );
      await this.sessionRepository.save(session);
      // Log suspicious activity
      this.logger.warn(
        `Suspicious activity detected for session ${session.id}: ${suspiciousReasons.join(', ')}`,
      );
    }
  }
}

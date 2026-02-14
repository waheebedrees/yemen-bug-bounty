import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import * as crypto from 'crypto';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';
import { User } from 'src/database/entities';
import { Session } from 'src/database/entities/user-session.entity';

@Injectable()
export class SessionService {
  private readonly SALT_ROUNDS = 12;

  constructor(
    @InjectRepository(Session)
    public sessionRepository: Repository<Session>,
  ) {}

  private hashToken(token: string): Promise<string> {
    return bcrypt.hash(token, this.SALT_ROUNDS);
  }

  public verifyTokenHash(token: string, hash: string): Promise<boolean> {
    return bcrypt.compare(token, hash);
  }

  private generateToken(): string {
    return crypto.randomBytes(64).toString('hex');
  }

  private generateCSRFToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }
private generateLookupKey(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex').slice(0, 16);
}
  async createSession(
    user: User,
    deviceInfo: any,
    isRememberMe: boolean = false,
  ): Promise<{
    sessionToken: string;
    refreshToken: string;
    csrfToken: string;
  }> {
    const sessionToken = this.generateToken();
    const refreshToken = this.generateToken();
    const csrfToken = this.generateCSRFToken();

    const sessionDuration = isRememberMe
      ? 30 * 24 * 60 * 60 * 1000 // 30 days
      : 24 * 60 * 60 * 1000; // 1 day

    const session = this.sessionRepository.create({
      sessionTokenHash: await this.hashToken(sessionToken),
      refreshTokenHash: await this.hashToken(refreshToken),
      user,
      userId: user.id,
      deviceInfo,
      expiresAt: new Date(Date.now() + sessionDuration),
      lastRotatedAt: new Date(),
      lastActivityAt: new Date(),
      isRememberMe,
      lookupKey: this.generateLookupKey(sessionToken), // KEEP THIS ONE
      csrfTokenHash: await this.hashToken(csrfToken),
    });

    await this.sessionRepository.save(session);

    return { sessionToken, refreshToken, csrfToken };
  }

  async getSessionByToken(sessionToken: string): Promise<Session | null> {
    const lookupKey = crypto.createHash('sha256').update(sessionToken).digest('hex').slice(0, 16);

    const session = await this.sessionRepository.findOne({
      where: { lookupKey, isRevoked: false },
      relations: ['user'],
    });
    
    if (!session) {
      return null;
    }
    const isValidToken = await this.verifyTokenHash(sessionToken, session.sessionTokenHash);
    if (!isValidToken || session.isExpired()) {
      return null;
    }
    return session;
  }


  async validateSessionByToken(
    sessionToken: string,
    csrfToken?: string,
  ): Promise<{ session: Session; user: User } | null> {
    const session = await this.getSessionByToken(sessionToken);
    if (!session) {
      return null;
    }

  if (csrfToken && !(await this.verifyTokenHash(csrfToken, session.csrfTokenHash))) {

      return null;
    }
    session.lastActivityAt = new Date();
    await this.sessionRepository.save(session);

    // Rotate session if needed
    if (session.shouldRotate()) {
      await this.rotateSession(session);
    }

    return { session, user: session.user };
  }


  async rotateSession(session: Session): Promise<{ newSessionToken: string }> {
    const newSessionToken = this.generateToken();

    session.sessionTokenHash = await this.hashToken(newSessionToken);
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

  async getUserSessions(userId: string): Promise<Session[]> {
    return this.sessionRepository.find({
      where: { userId, isRevoked: false },
      order: { lastActivityAt: 'DESC' },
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
      { lastActivityAt: LessThan(cutoffDate), isRevoked: false },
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

    return this.verifyTokenHash(csrfToken, session.csrfTokenHash);
  }
}

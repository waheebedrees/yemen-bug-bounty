import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import { AuthResponse } from './interface/interfaces';
import { randomUUID } from 'crypto';
import * as bcrypt from 'bcrypt';
import { User } from 'src/database/entities';
import { CookieService } from './services/cookie.service';
import { SessionService } from './services/session.service';
import { DeviceFingerprintService } from './services/device-fingerprint.service';

import { ConfigService } from '@nestjs/config';
@Injectable()
export class AuthService {
  private readonly MAX_LOGIN_ATTEMPTS = 5;
  private readonly LOCK_DURATION = 15 * 60 * 1000; // 15 minutes

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private sessionService: SessionService,
    private cookieService: CookieService,
    private deviceFingerprintService: DeviceFingerprintService,
    private configService: ConfigService,
  ) {}

  toSafeObject(user: User) {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      isActive: user.isActive,
      isEmailVerified: user.isEmailVerified,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      fullName: `${user.firstName || ''} ${user.lastName || ''}`.trim(),
    };
  }

  async register(
    registerDto: RegisterDto,
    request: any,
    response: any,
  ): Promise<{ sessionId: string; user: any }> {
    // Check if user already exists
    const existingUser = await this.userRepository.findOne({
      where: { email: registerDto.email },
    });

    if (existingUser) {
      throw new ForbiddenException('User with this email already exists');
    }

    // Create new user
    const user = this.userRepository.create({
      email: registerDto.email,
      passwordHash: registerDto.password,
      firstName: registerDto.firstName || registerDto.username,
      lastName: registerDto.lastName,
      lastPasswordChangeAt: new Date(),
    });

    await this.userRepository.save(user);

    // Create session immediately after registration
    const deviceInfo = this.deviceFingerprintService.getDeviceInfo(request);
    const { sessionToken, csrfToken } = await this.sessionService.createSession(
      user,
      deviceInfo,
      registerDto.rememberMe || false,
    );
    // Set cookies
    this.cookieService.setSessionCookies(
      response,
      sessionToken,
      csrfToken,
      registerDto.rememberMe || false,
    );

    return {
      sessionId: sessionToken,
      user: this.toSafeObject(user),
    };
  }

  async login(
    loginDto: LoginDto,
    request: any,
    response: any,
  ): Promise<{ sessionId: string; user: any }> {
    // Find user

    const user = await this.userRepository.findOne({
      where: { email: loginDto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if account is locked
    if (user.isAccountLocked()) {
      throw new ForbiddenException(
        'Account is temporarily locked. Please try again later.',
      );
    }

    // Validate password
    const isValidPassword = await user.validatePassword(loginDto.password);

    if (!isValidPassword) {
      user.incrementFailedAttempts(this.MAX_LOGIN_ATTEMPTS);
      await this.userRepository.save(user);

      throw new UnauthorizedException('Invalid credentials');
    }

    // Reset failed attempts on successful login
    user.resetFailedAttempts();
    user.lastLoginAt = new Date();
    await this.userRepository.save(user);

    // Create session
    const deviceInfo = this.deviceFingerprintService.getDeviceInfo(request);
    const { sessionToken, csrfToken } = await this.sessionService.createSession(
      user,
      deviceInfo,
      loginDto.rememberMe || false,
    );

    // Set cookies
    this.cookieService.setSessionCookies(
      response,
      sessionToken,
      csrfToken,
      loginDto.rememberMe || false,
    );

    return {
      sessionId: sessionToken,
      user: this.toSafeObject(user),
    };
  }

  async logout(userId: string, sessionId?: string): Promise<void> {
    if (sessionId) {
      await this.sessionService.revokeSession(sessionId, userId);
    } else {
      await this.sessionService.revokeAllSessions(userId);
    }
  }

  async changePassword(
    userId: string,
    oldPassword: string,
    newPassword: string,
  ): Promise<void> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Verify old password
    const isValidPassword = await user.validatePassword(oldPassword);
    if (!isValidPassword) {
      throw new UnauthorizedException('Invalid current password');
    }

    // Update password
    user.passwordHash = newPassword;
    user.lastPasswordChangeAt = new Date();
    user.resetFailedAttempts();

    await this.userRepository.save(user);

    // Revoke all sessions except current one (optional)
    // await this.sessionService.revokeAllSessions(userId, currentSessionId);
  }

  async getProfile(userId: string): Promise<any> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['sessions'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.toSafeObject(user);
  }

  async requestPasswordReset(email: string): Promise<void> {
    const user = await this.userRepository.findOne({
      where: { email },
    });

    if (!user) {
      // Don't reveal that user doesn't exist
      return;
    }

    // Generate reset token and send email
    // Implementation depends on your email service
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    // Validate token and update password
    // Implementation depends on your token storage strategy
  }
}

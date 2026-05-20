import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { MoreThan, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

import { CryptoService } from 'src/security/crypto/crypto.service';
import { CookieService } from './services/cookie.service';
import { DeviceFingerprintService } from './services/device-fingerprint.service';

import { User, UserRole, SystemRole, UserToken } from 'src/database/entities';

import { PasswordResetToken } from 'src/database/entities/user/PasswordResetToken';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { AccountStatus, SecurityLevel, TokenType } from 'src/common/enums';
import { UserService } from 'src/modules/user/user.service';
import { SessionService } from '../session/session.service';
import {
  LoginRequest,
  RegisterRequest,
  SetupMfaRequest,
} from 'src/common/dto/dto';
import {
  ApiResponse,
  AuthResponse,
  MfaSetupResponse,
} from 'src/common/interfaces/responses';
import * as crypto from 'crypto';
import { OtpServices } from 'src/shared/notification/service/otp.service';
import { MfaService } from './mfa/mfa.service';
import { v4 as uuidv4 } from 'uuid';
import { RedisService } from 'src/shared/custom-cache/redis.service';
import { AuthMapper } from './mappers/auth.mapper';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly MAX_LOGIN_ATTEMPTS = 5;
  private readonly LOCK_DURATION = 15 * 60 * 1000; // 15 minutes
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,

    @InjectRepository(PasswordResetToken)
    private passwordRep: Repository<PasswordResetToken>,

    @InjectRepository(UserToken)
    private readonly tokenRepo: Repository<UserToken>,

    private sessionService: SessionService,
    private cookieService: CookieService,
    private deviceFingerprintService: DeviceFingerprintService,
    private cryptoService: CryptoService,
    private mfaService: MfaService,
    private userService: UserService,
    private otpService: OtpServices,
    private jwtService: JwtService,
    private configService: ConfigService,
    private redisService: RedisService,
    private authMapper: AuthMapper,
  ) {}

  private async createEmailVerificationToken(userId: string): Promise<string> {
    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    await this.tokenRepo.save({
      userId,
      type: TokenType.EMAIL_VERIFICATION,
      tokenHash,
      lookupKey: this.cryptoService.generateLookupKey(token),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
    });
    return token;
  }

  private async checkPasswordHistory(
    user: User,
    newPassword: string,
  ): Promise<boolean> {
    const history = user.previousPasswordsHash || [];
    for (const oldHash of history) {
      if (await bcrypt.compare(newPassword, oldHash)) {
        return true;
      }
    }
    return false;
  }

  async register(
    registerDto: RegisterRequest,
    request: any,
    response: any,
  ): Promise<ApiResponse<AuthResponse>> {
    const existingUser = await this.userService.findByEmail(registerDto.email);
    if (existingUser) {
      throw new ForbiddenException('User with this email already exists');
    }
    const savedUser = await this.userService.create(registerDto);

    const verificationToken = await this.createEmailVerificationToken(
      savedUser.id,
    );
    const deviceInfo = this.deviceFingerprintService.getDeviceInfo(request);
    // await this.otpService.sendVerificationEmail(registerDto.email, verificationToken)
    const { sessionToken, csrfToken } = await this.sessionService.createSession(
      savedUser,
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

    this.logger.log('savedUser', savedUser.roles);

    const data = await this.authMapper.toRegisterResponse(
      savedUser,
      verificationToken,
    );
    return ApiResponse.success({
      ...data,
      mfaRequired: false,
    });
  }
  async login(
    data: LoginRequest,
    request: any,
    response: any,
  ): Promise<ApiResponse<AuthResponse>> {
    const user = await this.userService.findByEmail(data.identifier);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    const deviceInfo = this.deviceFingerprintService.getDeviceInfo(request);
    await this.userService.validateUser(user, deviceInfo);

    const isValidPassword = await user.validatePassword(data.password);
    if (!isValidPassword) {
      user.failedLoginAttempts += 1;
      if (user.failedLoginAttempts >= this.MAX_LOGIN_ATTEMPTS) {
        user.accountLockedUntil = new Date(Date.now() + this.LOCK_DURATION);
        await this.otpService.sendAccountLockedEmail(user.email);
      }
      await this.userRepository.save(user);
      throw new UnauthorizedException('Invalid credentials');
    }
    // Reset failed attempts
    user.resetFailedAttempts();
    user.lastLoginIp = deviceInfo.ipAddress;
    user.lastLoginAt = new Date();
    await this.userRepository.save(user);

    // Check if MFA is enabled

    const hasMfa = await this.mfaService.hasMfaEnabled(user.id);

    if (hasMfa) {
      const primaryMethod = await this.mfaService.getPrimaryMethod(user.id);
      if (!primaryMethod) {
        // Should not happen, but fallback
        throw new UnauthorizedException('MFA method misconfigured');
      }
      const jti = uuidv4();
      const mfaToken = this.jwtService.sign(
        {
          sub: user.id,
          type: 'mfa_required',
          methodId: primaryMethod.id,
          jti,
        },
        {
          secret: this.configService.get('JWT_MFA_SECRET'),
          expiresIn: '5m',
        },
      );
      // Store jti in Redis to prevent reuse
      await this.redisService.set(`mfa:jti:${jti}`, 'valid', 300); // 5 minutes
      return ApiResponse.success({
        user: await this.userService.mapToUserProfile(user),
        token: mfaToken,
        mfaRequired: true,

        mfaMethod: {
          methodId: primaryMethod.id,
          methodType: primaryMethod.type,
        },
      });
    }

    const { sessionToken, csrfToken } = await this.sessionService.createSession(
      user,
      deviceInfo,
      data.rememberMe || false,
    );

    this.cookieService.setSessionCookies(
      response,
      sessionToken,
      csrfToken,
      data.rememberMe || false,
    );

    return ApiResponse.success({
      user: await this.userService.mapToUserProfile(user),
      mfaRequired: false,
    });
  }

  async forgotPassword(
    forgotPasswordDto: ForgotPasswordDto,
  ): Promise<ApiResponse<void>> {
    const user = await this.userService.findByEmail(forgotPasswordDto.email);
    if (!user) {
      return ApiResponse.success(undefined);
    }
    // check if account is active
    if (user.accountStatus !== AccountStatus.ACTIVE) {
      throw new ForbiddenException(`Account is ${user.accountStatus}`);
    }

    const resetToken = this.cryptoService.generateSecureToken(32); // 32 bytes hex -> 64 chars
    const tokenHash = await this.cryptoService.hashToken(resetToken);
    const lookupKey = this.cryptoService.generateLookupKey(resetToken); // first 16 chars of sha256
    const token = this.passwordRep.create({
      userId: user.id,
      expiresAt: new Date(Date.now() + 3600000),
      tokenHash: tokenHash,
      lookupKey: lookupKey, // add this field to your entity
    });
    await this.passwordRep.save(token);
    await this.otpService.sendPasswordResetEmail(user.email, resetToken);
    return ApiResponse.success(undefined);
  }

  async resetPassword(
    resetPasswordDto: ResetPasswordDto,
  ): Promise<ApiResponse<void>> {
    const { token, newPassword, confirmPassword } = resetPasswordDto;

    const lookupKey = this.cryptoService.generateLookupKey(token);
    const tokenRecord = await this.passwordRep.findOne({
      where: { lookupKey },
      relations: ['user'], // load user if needed
    });

    if (!tokenRecord) {
      throw new UnauthorizedException('Invalid or expired reset token');
    }

    if (tokenRecord.expiresAt < new Date()) {
      await this.passwordRep.remove(tokenRecord);
      throw new UnauthorizedException('Reset token has expired');
    }

    const isValid = await this.cryptoService.verifyToken(
      token,
      tokenRecord.tokenHash,
    );
    if (!isValid) {
      throw new UnauthorizedException('Invalid reset token');
    }
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    const passwordExpiresAt = new Date();
    passwordExpiresAt.setDate(passwordExpiresAt.getDate() + 90);

    // Update password
    await this.userRepository.update(tokenRecord.userId, {
      passwordHash: hashedPassword,
      passwordChangedAt: new Date(),
      passwordExpiresAt,
      passwordVersion: () => 'password_version + 1',
    });

    // Revoke all sessions for this user
    await this.sessionService.revokeAllSessions(tokenRecord.userId);
    // Delete the used token
    await this.passwordRep.remove(tokenRecord);
    return ApiResponse.success(undefined);
  }

  async changePassword(
    userId: string,
    oldPassword: string,
    newPassword: string,
    currentSessionId: string,
  ): Promise<ApiResponse<void>> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const isValid = await user.validatePassword(oldPassword);
    if (!isValid) throw new UnauthorizedException('Invalid current password');
    // Update password

    // Check password history (optional)
    const isInHistory = await this.checkPasswordHistory(user, newPassword);
    if (isInHistory) {
      throw new BadRequestException('Password has been used recently');
    }

    const history = user.previousPasswordsHash || [];
    // history.unshift(oldHash);
    //   if (history.length > 5) history.pop();

    user.passwordHash = newPassword;
    user.lastPasswordChangeAt = new Date();
    user.passwordExpiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
    user.previousPasswordsHash = history;

    user.resetFailedAttempts();
    await this.userRepository.save(user);

    await this.sessionService.revokeAllSessions(userId, currentSessionId);

    return ApiResponse.success(undefined);
  }

  async verifyEmail(token: string): Promise<ApiResponse<void>> {
    const userId = this.verifyVerificationToken(token);
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const tokenRecord = await this.tokenRepo.findOne({
      where: {
        tokenHash,
        type: TokenType.EMAIL_VERIFICATION,
        used: false,
        expiresAt: MoreThan(new Date()),
      },
    });

    if (!tokenRecord) {
      throw new BadRequestException('Invalid or expired verification token');
    }

    const user = await this.userRepository.findOne({
      where: { id: tokenRecord.userId },
    });
    if (!user) throw new NotFoundException('User not found');

    // Mark email as verified and activate account
    user.accountStatus = AccountStatus.ACTIVE;
    await this.userRepository.save(user);

    tokenRecord.used = true;
    tokenRecord.usedAt = new Date();
    await this.tokenRepo.save(tokenRecord);
    return ApiResponse.success(undefined);
  }

  private verifyPasswordResetToken(token: string): string {
    try {
      const payload = this.jwtService.verify(token, {
        secret: this.configService.get('JWT_RESET_SECRET'),
      });

      if (payload.type !== 'password_reset') {
        throw new UnauthorizedException('Invalid token type');
      }

      return payload.sub;
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired reset token');
    }
  }

  private verifyVerificationToken(token: string): string {
    try {
      const payload = this.jwtService.verify(token, {
        secret: this.configService.get('JWT_VERIFICATION_SECRET'),
      });

      if (payload.type !== 'email_verification') {
        throw new UnauthorizedException('Invalid token type');
      }

      return payload.sub;
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired verification token');
    }
  }

  async terminateSession(
    userId: string,
    sessionId: string,
  ): Promise<ApiResponse<void>> {
    await this.sessionService.terminateSession(userId, sessionId);
    return ApiResponse.success(undefined);
  }

  async terminateOtherSessions(
    userId: string,
    currentSessionId: string,
  ): Promise<ApiResponse<void>> {
    await this.sessionService.terminateOtherSessions(userId, currentSessionId);
    return ApiResponse.success(undefined);
  }

  async logout(userId: string, sessionId?: string): Promise<ApiResponse<void>> {
    await this.sessionService.revokeAllSessions(userId, sessionId);
    return ApiResponse.success(undefined);
  }

  async getProfile(userId: string): Promise<any> {
    return await this.userService.getCurrentUser(userId);
  }
}

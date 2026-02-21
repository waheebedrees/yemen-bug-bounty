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
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';


import { MfaService } from './services/mfa.service';
import { OtpServices } from './services/otp.service';
import { RBACService } from './services/rbac.service';
import { CryptoService } from 'src/security/crypto/crypto.service';
import { CookieService } from './services/cookie.service';
import { SessionService } from './services/session.service';
import { DeviceFingerprintService } from './services/device-fingerprint.service';


import { User, UserRole, PasswordResetToken, SystemRole } from 'src/database/entities';

import { ResetPasswordDto } from './dto/reset-password.dto';
import { DisableMfaDto, EnableMfaDto, VerifyMfaDto } from './dto/mfa.dto';
import { UserResponseDto } from './dto/user.response.dto';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { AccountStatus, SecurityLevel } from 'src/common/enums/enums';
import { RbacScope } from 'src/common/interfaces/rbac-scope.interface';


@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly MAX_LOGIN_ATTEMPTS = 5;
  private readonly LOCK_DURATION = 15 * 60 * 1000; // 15 minutes
  private tempMfaSecrets = new Map<string, { secret: string; expires: number }>();

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(PasswordResetToken)
    private passwordRep: Repository<PasswordResetToken>,

    @InjectRepository(SystemRole)
    private roleRepo: Repository<SystemRole>,
    @InjectRepository(UserRole)
    private userRoleRepo: Repository<UserRole>,

    private sessionService: SessionService,
    private cookieService: CookieService,
    private deviceFingerprintService: DeviceFingerprintService,
    private rbacService: RBACService,
    private cryptoService: CryptoService,
    private mfaService: MfaService,
    
    private otpService: OtpServices,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async validateUser(user: User, deviceInfo: any) {
    if (user.accountStatus !== AccountStatus.ACTIVE) {
      throw new UnauthorizedException(`Account is ${user.accountStatus}`);
    }
    if (user.accountLockedUntil && user.accountLockedUntil > new Date()) {
      const minutesLeft = Math.ceil(
        (user.accountLockedUntil.getTime() - Date.now()) / (1000 * 60),
      );
      throw new UnauthorizedException(
        `Account is locked. Try again in ${minutesLeft} minutes.`,
      );
    }
    if (user.passwordExpiresAt && user.passwordExpiresAt < new Date()) {
      throw new UnauthorizedException(
        'Password has expired. Please reset your password.',
      );
    }
  }

  private async handleFailedLogin(user: User): Promise<void> {
    const maxAttempts = 5;
    const lockDuration = 15 * 60 * 1000; // 15 minutes

    const updatedAttempts = user.failedLoginAttempts + 1;

    const updateData: any = {
      failedLoginAttempts: updatedAttempts,
    };

    if (updatedAttempts >= maxAttempts) {
      updateData.accountLockedUntil = new Date(Date.now() + lockDuration);
    }

    await this.userRepository.update(user.id, updateData);
  }

  private generateVerificationToken(userId: string): string {
    const payload = { sub: userId, type: 'email_verification' };
    return this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_VERIFICATION_SECRET'),
      expiresIn: '24h',
    });
  }

  async register(
    registerDto: RegisterDto,
    request: any,
    response: any,
  ): Promise<{ verificationToken: string; sessionId: string; user: any }> {
    // Check if user already exists
    const existingUser = await this.userRepository.findOne({
      where: { email: registerDto.email },
    });

    if (existingUser) {
      throw new ForbiddenException('User with this email already exists');
    }

    // Create new user

    const user = new User();
    user.username = registerDto.username;
    user.email = registerDto.email;
    user.phoneNumber = registerDto.phoneNumber;
    user.passwordHash = registerDto.password;
    user.accountStatus = AccountStatus.PENDING_VERIFICATION;
    user.securityLevel = SecurityLevel.STANDARD;
    user.lastPasswordChangeAt = new Date();

    user.emailVerified = false;
    const expirationDays = 90;

    user.passwordExpiresAt = new Date();
    user.passwordExpiresAt.setDate(user.passwordExpiresAt.getDate() + expirationDays);


    const savedUser = await this.userRepository.save(user);
    const verificationToken = this.generateVerificationToken(user.id);

    await this.otpService.sendVerificationEmail(user.email, verificationToken);
    
    await this.rbacService.assignDefaultRolesToUser(
      savedUser.id,
      { type: 'global' },
    );
    const role = await this.rbacService.getUserRoles(user.id);
    const permissionsSet = await this.rbacService.getUserPermissions(user.id, {type:'global'});
    const permissions = Array.from(permissionsSet);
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
      verificationToken: verificationToken,
      sessionId: sessionToken,
      user: {
        role,
        permissions,
        ...this.toSafeObject(user),
      },
    };
  }

  async login(loginDto: LoginDto, request: any, response: any): Promise<{ 
    sessionId?: string; 
    requiresMfa?: boolean; 
    mfaToken?: string;
    user?: any 
  }> {
    const user = await this.getUser(loginDto.userEmail);
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const deviceInfo = this.deviceFingerprintService.getDeviceInfo(request);
    await this.validateUser(user, deviceInfo);

    const isValidPassword = await user.validatePassword(loginDto.password);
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

    // If MFA is enabled, issue a short-lived token and require MFA verification
    if (user.mfaEnabled) {
      const mfaToken = this.jwtService.sign(
        { sub: user.id, type: 'mfa_required' },
        { 
          secret: this.configService.get('JWT_MFA_SECRET'),
          expiresIn: '5m',
        }
      );
      return { requiresMfa: true, mfaToken };
    }

    // Otherwise, create full session
    const { sessionToken, csrfToken } = await this.sessionService.createSession(
      user,
      deviceInfo,
      loginDto.rememberMe || false,
    );

    this.cookieService.setSessionCookies(
      response,
      sessionToken,
      csrfToken,
      loginDto.rememberMe || false,
    );

    const role = await this.rbacService.getUserRoles(user.id);
    const permissionsSet = await this.rbacService.getUserPermissions(user.id, { type: 'global' });
    const permissions = Array.from(permissionsSet);

    return {
      sessionId: sessionToken,
      user: { role, permissions, ...this.toSafeObject(user) },
    };
  }


  async forgotPassword(forgotPasswordDto: ForgotPasswordDto): Promise<void> {
  
    const user = await this.getUser(forgotPasswordDto.email);
    if (!user) {
      // Don't reveal if user exists (security best practice)
      return;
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
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto): Promise<void> {
    const userId = this.verifyPasswordResetToken(resetPasswordDto.token);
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

    const isValid = await this.cryptoService.verifyToken(token, tokenRecord.tokenHash);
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
  }


  async changePassword(
    userId: string,
    oldPassword: string,
    newPassword: string,
    currentSessionId: string,
  ): Promise<void> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const isValid = await user.validatePassword(oldPassword);
    if (!isValid) throw new UnauthorizedException('Invalid current password');
    // Update password
    user.passwordHash = newPassword;
    user.lastPasswordChangeAt = new Date();
    user.resetFailedAttempts();
    await this.userRepository.save(user);

    await this.sessionService.revokeAllSessions(userId, currentSessionId);

  }

  async enableMfa(userId: string, enableMfaDto: EnableMfaDto) {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    if (user.mfaEnabled) {
      throw new BadRequestException('MFA is already enabled');
    }
    return this.mfaService.enableMfa(user, enableMfaDto.code, enableMfaDto.code);
  }


  async verifyEmail(token: string): Promise<void> {
    const userId = this.verifyVerificationToken(token);

    await this.userRepository.update(userId, {
      emailVerified: true,
      verifiedAt: new Date(),
      accountStatus: AccountStatus.ACTIVE,
    });
  }


  async verifyMfa(verifyMfaDto: VerifyMfaDto, request: any, response: any): Promise<{ sessionId: string; user: any }> {
    const { tempToken, code } = verifyMfaDto;

    // Validate the MFA token
    let payload: any;
    try {
      payload = this.jwtService.verify(tempToken, {
        secret: this.configService.get('JWT_MFA_SECRET'),
      });
      if (payload.type !== 'mfa_required') throw new Error();
    } catch (e) {
      throw new UnauthorizedException('Invalid or expired MFA token');
    }

    const user = await this.userRepository.findOneBy({ id: payload.sub });
    if (!user) throw new UnauthorizedException();

    // Validate the MFA code (TOTP or backup code)
    const isValid = await this.mfaService.validateMfa(user, code);
    if (!isValid) {
      throw new UnauthorizedException('Invalid MFA code');
    }

    // Create full session
    const deviceInfo = this.deviceFingerprintService.getDeviceInfo(request);
    const { sessionToken, csrfToken } = await this.sessionService.createSession(
      user,
      deviceInfo,
      true, // remember me (could be based on original login request)
    );

    this.cookieService.setSessionCookies(
      response,
      sessionToken,
      csrfToken,
      true,
    );

    const role = await this.rbacService.getUserRoles(user.id);
    const permissionsSet = await this.rbacService.getUserPermissions(user.id, { type: 'global' });
    const permissions = Array.from(permissionsSet);

    return {
      sessionId: sessionToken,
      user: { role, permissions, ...this.toSafeObject(user) },
    };
  }

async disableMfa(userId: string, disableMfaDto: DisableMfaDto): Promise<void> {
  const user = await this.userRepository.findOneBy({ id: userId });
  if (!user) throw new NotFoundException('User not found');
  if (!user.mfaEnabled) throw new BadRequestException('MFA is not enabled');

  // Verify password as an extra security measure
  const isValid = await user.validatePassword(disableMfaDto.password);
  if (!isValid) throw new UnauthorizedException('Invalid password');

  await this.mfaService.disableMfa(user);

  if (!user.mfaEnabled) {
    throw new BadRequestException('MFA is already disabled');
  }
  await this.userRepository.update(userId, {
    mfaEnabled: false,
  });
}

  /**
   * First step: generate a secret and QR code, store it temporarily.
   */
  async generateMfaSetup(userId: string): Promise<{ qrCode: string; secret: string }> {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) throw new NotFoundException('User not found');
    if (user.mfaEnabled) throw new BadRequestException('MFA is already enabled');

    const { secret, otpauthUrl } = await this.mfaService.generateSecret(user);
    const qrCode = await this.mfaService.generateQrCodeDataURL(otpauthUrl);

    // Store secret temporarily (5 minutes)
    this.tempMfaSecrets.set(userId, {
      secret,
      expires: Date.now() + 5 * 60 * 1000,
    });

    return { qrCode, secret };
  }


  /**
   * Second step: verify token and enable MFA.
   */
  async verifyAndEnableMfa(userId: string, verifyMfaDto: VerifyMfaDto): Promise<{ backupCodes: string[] }> {
    const temp = this.tempMfaSecrets.get(userId);
    if (!temp || temp.expires < Date.now()) {
      throw new BadRequestException('MFA setup session expired. Please restart.');
    }

    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) throw new NotFoundException('User not found');

    const backupCodes = await this.mfaService.enableMfa(user, temp.secret, verifyMfaDto.tempToken);
    this.tempMfaSecrets.delete(userId);

    return { backupCodes };
  }

  async resendVerificationEmail(email: string): Promise<void> {
    const user = await this.userRepository.findOneBy({ email });
    if (!user) {
      // Don't reveal if user exists
      return;
    }
    if (user.emailVerified) {
      throw new BadRequestException('Email is already verified');
    }
    const verificationToken = this.generateVerificationToken(user.id);
    await this.otpService.sendVerificationEmail(email, verificationToken);

    // await this.securityService.logSecurityEvent({
    //   eventType: 'verification_email_resent',
    //   userId: user.id,
    //   severity: 'info',
    //   description: 'Verification email resent',
    // });
  }

  async logout(userId: string, sessionId?: string): Promise<void> {
    await this.sessionService.revokeAllSessions(userId);
  }

  async generateMfaQrCode(userId: string) {}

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

  toSafeObject(user: User) {
    return {
      id: user.id,
      email: user.email,
      username: user.username,
      isActive: user.isActive,
      isEmailVerified: user.emailVerified,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,

      requiresMfa: user.mfaEnabled && user.mfaType,
    };
  }

  async testRevokePermission(
  userId: string,
  permissionCode: string,
  scope: RbacScope,
  isDeny?: boolean
) {
  await this.rbacService.revokePermissionFromUser(userId, permissionCode, scope, isDeny);
}

  async getUser(emailOrNam: string): Promise<User> {
    let user;
    user = await this.userRepository.findOne({
      where: { email: emailOrNam },
    });
    if (!user) {
      user = await this.userRepository.findOne({
        where: { username: emailOrNam },
      });
    }
    return user;
  }


  /**
   * Parse JWT expiry string to milliseconds
   */
  private parseJwtExpiry(expiry: string): number {
    const unit = expiry.slice(-1);
    const value = parseInt(expiry.slice(0, -1), 10);

    switch (unit) {
      case 's':
        return value * 1000; // seconds
      case 'm':
        return value * 60 * 1000; // minutes
      case 'h':
        return value * 60 * 60 * 1000; // hours
      case 'd':
        return value * 24 * 60 * 60 * 1000; // days
      default:
        return 3600 * 1000; // default 1 hour
    }
  }
}

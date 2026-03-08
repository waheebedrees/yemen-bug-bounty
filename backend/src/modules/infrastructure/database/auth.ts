import {
  IAuthService,
  AuthResponse,
  ActiveSession,
  MfaSetupResponse,
} from './interfaces';
import {
  RegisterDto,
  LoginDto,
  RefreshTokenDto,
  LogoutDto,
  // ChangePasswordDto,
  ForgotPasswordDto,
  ResetPasswordDto,
  VerifyEmailDto,
  EnableMfaDto,
  VerifyMfaDto,
  MfaBackupCodesDto,
} from './dto'; // adjust path

import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan, LessThan, IsNull } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as QRCode from 'qrcode';
import { randomBytes, createHash } from 'crypto';

import { ApiResponse } from './interfaces';
import { User, UserSession, UserRole, SystemRole } from './entities';
import { ConfigService } from '@nestjs/config';

// @Injectable()
// export class AuthService implements IAuthService {
//   constructor(
//     @InjectRepository(User)
//     private userRepo: Repository<User>,
//     @InjectRepository(UserSession)
//     private sessionRepo: Repository<UserSession>,
//     @InjectRepository(UserRole)
//     private userRoleRepo: Repository<UserRole>,
//     @InjectRepository(SystemRole)
//     private roleRepo: Repository<SystemRole>,
//     private jwtService: JwtService,
//     private configService: ConfigService, // you'll need to inject ConfigService
//     // private mailService: MailService,     // your mail service
//     // private smsService: SmsService,       // optional
//   ) {}

//   // ================================================================
//   // Helper Methods
//   // ================================================================

//   private async hashPassword(password: string): Promise<string> {
//     const saltRounds = 10;
//     return bcrypt.hash(password, saltRounds);
//   }

//   private async verifyPassword(plain: string, hash: string): Promise<boolean> {
//     return bcrypt.compare(plain, hash);
//   }

//   private generateToken(length = 32): string {
//     return randomBytes(length).toString('hex');
//   }

//   private hashToken(token: string): string {
//     return createHash('sha256').update(token).digest('hex');
//   }

//   private async generateTokens(user: User, sessionId?: string, deviceInfo?: any): Promise<{ token: string; refreshToken: string; expiresIn: number }> {
//     const payload = { sub: user.id, email: user.email, sessionId };
//     const token = this.jwtService.sign(payload, {
//       expiresIn: this.configService.get('JWT_ACCESS_EXPIRATION', '15m'),
//     });
//     const refreshToken = this.generateToken(48); // 48 bytes -> 96 hex chars
//     const refreshTokenHash = this.hashToken(refreshToken);

//     // If sessionId is provided, update that session's refresh token hash
//     if (sessionId) {
//       await this.sessionRepo.update(sessionId, { refreshTokenHash });
//     }

//     const expiresIn = this.jwtService.decode(token)['exp'] - Math.floor(Date.now() / 1000);

//     return { token, refreshToken, expiresIn };
//   }

//   private async createSession(user: User, deviceInfo: any, ip: string, userAgent: string): Promise<UserSession> {
//     const session = new UserSession();
//     session.userId = user.id;
//     session.deviceId = deviceInfo?.deviceId || this.generateToken(16);
//     session.deviceFingerprint = deviceInfo || {};
//     session.deviceName = deviceInfo?.deviceName;
//     session.deviceType = deviceInfo?.deviceType;
//     session.deviceOs = deviceInfo?.os;
//     session.deviceBrowser = deviceInfo?.browser;
//     session.ipAddress = ip;
//     session.userAgent = userAgent;
//     session.userAgentHash = createHash('sha256').update(userAgent).digest('hex');
//     session.issuedAt = new Date();
//     session.accessTokenExpiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 min
//     session.refreshTokenExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
//     session.lastActivityAt = new Date();
//     session.requiresYemeniVerification = user.yemeniVerificationLevel === 'NONE' ? false : true; // example
//     return this.sessionRepo.save(session);
//   }

//   private async getSessionFromRefreshToken(refreshToken: string): Promise<UserSession | null> {
//     const hash = this.hashToken(refreshToken);
//     return this.sessionRepo.findOne({
//       where: {
//         refreshTokenHash: hash,
//         isRevoked: false,
//         refreshTokenExpiresAt: MoreThan(new Date()),
//       },
//       relations: ['user'],
//     });
//   }

//   // ================================================================
//   // IAuthService Implementation
//   // ================================================================

//   async register(data: RegisterDto, ip?: string, userAgent?: string): Promise<ApiResponse<AuthResponse>>{
//     // Check if user exists

//     const existing = await this.userRepo.findOne({
//       where: [{ email: data.email }, { username: data.username }],
//     });
//     if (existing) {
//       throw new ConflictException('User with this email or username already exists');
//     }

//     if (data.password !== data.passwordConfirmation) {
//       throw new BadRequestException('Passwords do not match');
//     }

//     // Create user
//     const user = new User();
//     user.username = data.username;
//     user.email = data.email;
//     user.passwordHash = await this.hashPassword(data.password);
//     user.passwordChangedAt = new Date();
//     user.passwordExpiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000); // +90 days
//     user.phoneCountryCode = data.phoneCountryCode || '789';
//     user.phoneNumberHash = data.phoneNumberHash ? this.hashToken(data.phoneNumberHash) : undefined; // hash if provided
//     user.countryCode = data.countryCode;
//     user.governorate = data.governorate;
//     user.city = data.city;
//     user.acceptedYemeniTerms = data.acceptedYemeniTerms;
//     user.yemeniTermsAcceptedAt = data.acceptedYemeniTerms ? new Date() : null;
//     user.dataLocalizationConsent = data.dataLocalizationConsent;
//     user.consentGivenAt = data.dataLocalizationConsent ? new Date() : null;
//     user.registrationIp = ip;
//     user.registrationUserAgent = userAgent;
//     user.accountStatus = 'PENDING_VERIFICATION';
//     // other defaults as set in entity

//     const savedUser = await this.userRepo.save(user);

//     // Assign default role(s) if any (e.g., 'YEMENI_RESEARCHER')
//     const defaultRole = await this.roleRepo.findOne({ where: { isDefaultRole: true } });
//     if (defaultRole) {
//       const userRole = new UserRole();
//       userRole.userId = savedUser.id;
//       userRole.roleId = defaultRole.id;
//       userRole.scopeType = 'GLOBAL';
//       userRole.isActive = true;
//       await this.userRoleRepo.save(userRole);
//     }

//     // Send email verification
//     const emailToken = this.generateToken();
//     const emailTokenHash = this.hashToken(emailToken);
//     savedUser.emailVerificationTokenHash = emailTokenHash; // you'll need to add this field to User entity
//     savedUser.emailVerificationSentAt = new Date();
//     await this.userRepo.save(savedUser);
//     await this.mailService.sendVerificationEmail(savedUser.email, emailToken);

//     // Create session and return tokens
//     const session = await this.createSession(savedUser, data.deviceInfo, ip, userAgent);
//     const { token, refreshToken, expiresIn } = await this.generateTokens(savedUser, session.id);

//     // Return user profile (you have UserResponseDto)
//     const userProfile = this.mapUserToProfile(savedUser); // implement mapper
//     // const result: AuthResponse = { /* ... */ };

//      const result: AuthResponse = {
//       user: userProfile,
//       token,
//       refreshToken,
//       expiresIn,
//       mfaRequired: savedUser.mfaEnabled,
//       mfaMethod: savedUser.mfaType,
//     };

//     return ApiResponse.success(result);

//   }

//   async login(data: LoginDto, ip?: string, userAgent?: string): Promise<AuthResponse> {
//     // Find user by email or username
//     const user = await this.userRepo.findOne({
//       where: [{ email: data.usernameOrEmail }, { username: data.usernameOrEmail }],
//     });
//     if (!user) {
//       throw new UnauthorizedException('Invalid credentials');
//     }

//     // Check account status
//     if (user.accountStatus !== 'ACTIVE') {
//       throw new UnauthorizedException(`Account is ${user.accountStatus.toLowerCase()}`);
//     }

//     // Verify password
//     const passwordValid = await this.verifyPassword(data.password, user.passwordHash);
//     if (!passwordValid) {
//       // Increment failed attempts
//       user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
//       user.lastFailedLogin = new Date();
//       if (user.failedLoginAttempts >= 5) {
//         user.accountLockedUntil = new Date(Date.now() + 30 * 60 * 1000); // lock 30 min
//         user.accountStatus = 'LOCKED';
//       }
//       await this.userRepo.save(user);
//       throw new UnauthorizedException('Invalid credentials');
//     }

//     // Reset failed attempts
//     user.failedLoginAttempts = 0;
//     user.accountLockedUntil = null;
//     if (user.accountStatus === 'LOCKED') {
//       user.accountStatus = 'ACTIVE';
//     }
//     user.lastLoginAt = new Date();
//     user.lastLoginIp = ip;
//     user.lastLoginUserAgent = userAgent;
//     await this.userRepo.save(user);

//     // MFA check
//     if (user.mfaEnabled) {
//       if (!data.mfaCode) {
//         // Return a response indicating MFA is required
//         return {
//           user: this.mapUserToProfile(user),
//           token: '',
//           refreshToken: '',
//           expiresIn: 0,
//           mfaRequired: true,
//           mfaMethod: user.mfaType,
//         };
//       }
//       // Verify MFA code
//       const verified = this.verifyMfaCode(user, data.mfaCode);
//       if (!verified) {
//         throw new UnauthorizedException('Invalid MFA code');
//       }
//     }

//     // Create session
//     const session = await this.createSession(user, data.deviceInfo, ip, userAgent);
//     const { token, refreshToken, expiresIn } = await this.generateTokens(user, session.id);

//     return {
//       user: this.mapUserToProfile(user),
//       token,
//       refreshToken,
//       expiresIn,
//       mfaRequired: false,
//     };
//   }

//   async refreshToken(data: RefreshTokenDto): Promise<{ token: string; refreshToken: string }> {
//     const session = await this.getSessionFromRefreshToken(data.refreshToken);
//     if (!session) {
//       throw new UnauthorizedException('Invalid or expired refresh token');
//     }

//     // Generate new access token (and optionally rotate refresh token)
//     const { token, refreshToken: newRefreshToken, expiresIn } = await this.generateTokens(session.user, session.id);

//     // Optionally update session's lastActivityAt
//     session.lastActivityAt = new Date();
//     await this.sessionRepo.save(session);

//     return { token, refreshToken: newRefreshToken };
//   }

//   async logout(data: LogoutDto, userId: string): Promise<void> {
//     const session = await this.sessionRepo.findOne({ where: { id: data.sessionId, userId, isRevoked: false } });
//     if (session) {
//       session.isRevoked = true;
//       session.revokedAt = new Date();
//       await this.sessionRepo.save(session);
//     }
//   }

//   async changePassword(userId: string, data: ChangePasswordDto): Promise<void> {
//     if (data.newPassword !== data.confirmNewPassword) {
//       throw new BadRequestException('Passwords do not match');
//     }

//     const user = await this.userRepo.findOne(userId);
//     if (!user) throw new UnauthorizedException('User not found');

//     const valid = await this.verifyPassword(data.currentPassword, user.passwordHash);
//     if (!valid) {
//       throw new UnauthorizedException('Current password is incorrect');
//     }

//     // Check password history (optional) – you'd need a separate table or JSON field
//     // For now, just update

//     user.passwordHash = await this.hashPassword(data.newPassword);
//     user.passwordChangedAt = new Date();
//     user.passwordVersion = (user.passwordVersion || 0) + 1;
//     user.passwordExpiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);

//     // Invalidate all other sessions (optional) – revoke all except current? We'll leave as is.

//     await this.userRepo.save(user);
//   }

//   async forgotPassword(data: ForgotPasswordDto): Promise<void> {
//     const user = await this.userRepo.findOne({ where: { email: data.email } });
//     if (!user) {
//       // Don't reveal if user exists
//       return;
//     }

//     const resetToken = this.generateToken();
//     const resetTokenHash = this.hashToken(resetToken);
//     user.passwordResetTokenHash = resetTokenHash; // add field to User entity
//     user.passwordResetRequestedAt = new Date();
//     user.passwordResetExpiresAt = new Date(Date.now() + 1 * 60 * 60 * 1000); // 1 hour
//     await this.userRepo.save(user);

//     await this.mailService.sendPasswordResetEmail(user.email, resetToken);
//   }

//   async resetPassword(data: ResetPasswordDto): Promise<void> {
//     if (data.newPassword !== data.confirmPassword) {
//       throw new BadRequestException('Passwords do not match');
//     }

//     const resetTokenHash = this.hashToken(data.token);
//     const user = await this.userRepo.findOne({
//       where: {
//         passwordResetTokenHash: resetTokenHash,
//         passwordResetExpiresAt: MoreThan(new Date()),
//       },
//     });
//     if (!user) {
//       throw new BadRequestException('Invalid or expired reset token');
//     }

//     user.passwordHash = await this.hashPassword(data.newPassword);
//     user.passwordChangedAt = new Date();
//     user.passwordVersion = (user.passwordVersion || 0) + 1;
//     user.passwordResetTokenHash = null;
//     user.passwordResetExpiresAt = null;
//     await this.userRepo.save(user);
//   }

//   async verifyEmail(data: VerifyEmailDto): Promise<void> {
//     const tokenHash = this.hashToken(data.token);
//     const user = await this.userRepo.findOne({
//       where: {
//         emailVerificationTokenHash: tokenHash,
//         // Optionally add expiration
//       },
//     });
//     if (!user) {
//       throw new BadRequestException('Invalid verification token');
//     }

//     user.emailVerified = true; // add field if needed
//     user.emailVerifiedAt = new Date();
//     user.emailVerificationTokenHash = null;
//     if (user.accountStatus === 'PENDING_VERIFICATION') {
//       user.accountStatus = 'ACTIVE';
//     }
//     await this.userRepo.save(user);
//   }

//   async resendVerification(data: { email: string }): Promise<void> {
//     const user = await this.userRepo.findOne({ where: { email: data.email } });
//     if (!user || user.emailVerified) {
//       return;
//     }

//     const emailToken = this.generateToken();
//     const emailTokenHash = this.hashToken(emailToken);
//     user.emailVerificationTokenHash = emailTokenHash;
//     user.emailVerificationSentAt = new Date();
//     await this.userRepo.save(user);
//     await this.mailService.sendVerificationEmail(user.email, emailToken);
//   }

//   async setupMfa(userId: string, data: EnableMfaDto): Promise<MfaSetupResponse> {
//     const user = await this.userRepo.findOne(userId);
//     if (!user) throw new UnauthorizedException();

//     if (data.mfaType === 'totp') {
//       const secret = speakeasy.generateSecret({ length: 20, name: `YBB:${user.email}` });
//       // Encrypt and store secret (use a column like mfaSecretEncrypted)
//       user.mfaSecretHash = this.encrypt(secret.base32); // you need an encryption method
//       user.mfaType = 'TOTP';
//       // Don't enable yet – wait for verification
//       await this.userRepo.save(user);

//       const qrCode = await QRCode.toDataURL(secret.otpauth_url);
//       return {
//         secret: secret.base32,
//         qrCode,
//         method: 'totp',
//       };
//     } else if (data.mfaType === 'sms' && data.phoneNumber) {
//       // Generate a secret and send SMS code
//       // Implementation depends on your SMS provider
//       // For now, we'll just note that we need to store a temporary code and send it
//       throw new BadRequestException('SMS MFA not yet implemented');
//     } else {
//       throw new BadRequestException('Unsupported MFA method');
//     }
//   }

//   async verifyMfa(userId: string, data: VerifyMfaDto): Promise<void> {
//     const user = await this.userRepo.findOne(userId);
//     if (!user) throw new UnauthorizedException();

//     if (user.mfaType === 'TOTP') {
//       const verified = speakeasy.totp.verify({
//         secret: this.decrypt(user.mfaSecretHash), // decrypt stored secret
//         encoding: 'base32',
//         token: data.code,
//         window: 1,
//       });
//       if (!verified) {
//         throw new BadRequestException('Invalid MFA code');
//       }
//       user.mfaEnabled = true;
//       user.mfaLastUsed = new Date();
//       await this.userRepo.save(user);
//     } else if (user.mfaType === 'SMS') {
//       // verify SMS code
//       throw new BadRequestException('SMS MFA not yet implemented');
//     } else {
//       throw new BadRequestException('MFA not set up');
//     }
//   }

//   async disableMfa(userId: string, data: { password: string }): Promise<void> {
//     const user = await this.userRepo.findOne(userId);
//     if (!user) throw new UnauthorizedException();

//     const valid = await this.verifyPassword(data.password, user.passwordHash);
//     if (!valid) throw new UnauthorizedException('Invalid password');

//     user.mfaEnabled = false;
//     user.mfaSecretHash = null;
//     user.mfaType = 'NONE';
//     user.mfaBackupCodesHash = [];
//     await this.userRepo.save(user);
//   }

//   async generateBackupCodes(userId: string, data: { password: string }): Promise<{ codes: string[] }> {
//     const user = await this.userRepo.findOne(userId);
//     if (!user) throw new UnauthorizedException();

//     const valid = await this.verifyPassword(data.password, user.passwordHash);
//     if (!valid) throw new UnauthorizedException('Invalid password');

//     // Generate 10 backup codes
//     const codes: string[] = [];
//     const hashes: string[] = [];
//     for (let i = 0; i < 10; i++) {
//       const code = this.generateToken(8); // 8 bytes -> 16 hex chars
//       codes.push(code);
//       hashes.push(this.hashToken(code));
//     }
//     user.mfaBackupCodesHash = hashes; // assuming simple-array or JSONB
//     await this.userRepo.save(user);

//     return { codes };
//   }

//   async getActiveSessions(userId: string): Promise<ActiveSession[]> {
//     const sessions = await this.sessionRepo.find({
//       where: { userId, isRevoked: false, refreshTokenExpiresAt: MoreThan(new Date()) },
//       order: { lastActivityAt: 'DESC' },
//     });

//     return sessions.map(s => ({
//       id: s.id,
//       deviceName: s.deviceName,
//       deviceType: s.deviceType,
//       ipAddress: s.ipAddress,
//       location: s.ipCity ? `${s.ipCity}, ${s.ipCountry}` : s.ipCountry,
//       lastActive: s.lastActivityAt.toISOString(),
//       createdAt: s.createdAt.toISOString(),
//       isCurrent: false, // we'll set this in controller after comparing with current session id
//     }));
//   }

//   async terminateSession(userId: string, sessionId: string): Promise<void> {
//     const session = await this.sessionRepo.findOne({ where: { id: sessionId, userId } });
//     if (session) {
//       session.isRevoked = true;
//       session.revokedAt = new Date();
//       await this.sessionRepo.save(session);
//     }
//   }

//   async terminateOtherSessions(userId: string, currentSessionId: string): Promise<void> {
//     await this.sessionRepo.update(
//       { userId, id: Not(currentSessionId), isRevoked: false },
//       { isRevoked: true, revokedAt: new Date() }
//     );
//   }

//   // ================================================================
//   // Private Mappers & Helpers
//   // ================================================================

//   private mapUserToProfile(user: User): any {
//     // Use your existing UserProfile interface or DTO
//     return {
//       id: user.id,
//       username: user.username,
//       email: user.email,
//       profileImageUrl: user.profileImageUrl,
//       bio: user.biography,
//       bioArabic: user.biographyArabic,
//       countryCode: user.countryCode,
//       governorate: user.governorate,
//       city: user.city,
//       yemeniVerified: user.yemeniVerified,
//       yemeniVerificationLevel: user.yemeniVerificationLevel,
//       isYemeniStudent: user.isYemeniStudent,
//       isYemeniAcademic: user.isYemeniAcademic,
//       isYemeniProfessional: user.isYemeniProfessional,
//       areasOfExpertise: user.areasOfExpertise,
//       certifications: user.certifications,
//       reputationScore: user.reputationScore,
//       reportsSubmitted: user.reportsSubmitted,
//       reportsAccepted: user.reportsAccepted,
//       totalBountyEarned: user.totalBountyEarned,
//       createdAt: user.createdAt.toISOString(),
//     };
//   }

//   private verifyMfaCode(user: User, code: string): boolean {
//     if (user.mfaType === 'TOTP') {
//       return speakeasy.totp.verify({
//         secret: this.decrypt(user.mfaSecretHash),
//         encoding: 'base32',
//         token: code,
//         window: 1,
//       });
//     } else if (user.mfaType === 'SMS') {
//       // verify SMS code logic
//       return false;
//     }
//     return false;
//   }

//   // Simple encryption/decryption placeholder – use a proper method in production
//   private encrypt(text: string): string {
//     // This should use a deterministic encryption (e.g., AES-GCM with a fixed IV or store IV separately)
//     // For demo, we just return base64 of text
//     return Buffer.from(text).toString('base64');
//   }

//   private decrypt(encrypted: string): string {
//     return Buffer.from(encrypted, 'base64').toString('utf8');
//   }
// }

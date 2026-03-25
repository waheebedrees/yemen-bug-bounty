// import {
//   BadRequestException,
//   ConflictException,
//   ForbiddenException,
//   Injectable,
//   Logger,
//   NotFoundException,
//   UnauthorizedException,
// } from '@nestjs/common';
// import { Repository } from 'typeorm';
// import { InjectRepository } from '@nestjs/typeorm';
// import * as bcrypt from 'bcrypt';
// import { ConfigService } from '@nestjs/config';
// import { JwtService } from '@nestjs/jwt';
// import { v4 as uuidv4 } from 'uuid';

// import { OtpServices } from './services/otp.service';
// import { CryptoService } from 'src/security/crypto/crypto.service';
// import { CookieService } from './services/cookie.service';
// import { DeviceFingerprintService } from './services/device-fingerprint.service';
// import { RedisService } from 'src/shared/custom-cache/redis.service';

// import { User, UserRole, SystemRole } from 'src/database/entities';
// import { PasswordResetToken } from 'src/database/entities/user/PasswordResetToken';
// import { ResetPasswordDto } from './dto/reset-password.dto';
// import { DisableMfaDto, EnableMfaDto, VerifyMfaDto } from './dto/mfa.dto';
// import { RegisterDto } from './dto/register.dto';
// import { LoginDto } from './dto/login.dto';
// import { ForgotPasswordDto } from './dto/forgot-password.dto';
// import { RbacScope } from 'src/common/interfaces/rbac-scope.interface';
// import { UserService } from 'src/modules/user/user.service';
// import { SessionService } from '../session/session.service';
// import { MfaService } from './mfa/mfa.service';
// import { AccountStatus } from 'src/common/enums';

// @Injectable()
// export class AuthService {
//   private readonly logger = new Logger(AuthService.name);
//   private readonly MAX_LOGIN_ATTEMPTS = 5;
//   private readonly LOCK_DURATION = 15 * 60 * 1000; // 15 minutes

//   constructor(
//     @InjectRepository(User)
//     private userRepository: Repository<User>,

//     @InjectRepository(PasswordResetToken)
//     private passwordRep: Repository<PasswordResetToken>,

//     @InjectRepository(SystemRole)
//     private roleRepo: Repository<SystemRole>,
//     @InjectRepository(UserRole)
//     private userRoleRepo: Repository<UserRole>,
//     private sessionService: SessionService,
//     private cookieService: CookieService,
//     private deviceFingerprintService: DeviceFingerprintService,
//     private cryptoService: CryptoService,
//     private mfaService: MfaService,
//     private userService: UserService,
//     private otpService: OtpServices,
//     private jwtService: JwtService,
//     private configService: ConfigService,
//     private redisService: RedisService,
//   ) {}

//   private generateVerificationToken(userId: string): string {
//     const payload = { sub: userId, type: 'email_verification' };
//     return this.jwtService.sign(payload, {
//       secret: this.configService.get('JWT_VERIFICATION_SECRET'),
//       expiresIn: '24h',
//     });
//   }

//   async register(
//     registerDto: RegisterDto,
//     request: any,
//     response: any,
//   ): Promise<{ verificationToken: string; user: any }> {
//     // Check if user already exists
//     const existingUser = await this.userService.findByEmail(registerDto.email);
//     if (existingUser) {
//       throw new ForbiddenException('User with this email already exists');
//     }

//     const savedUser = await this.userService.create({
//       email: registerDto.email,
//       password: registerDto.password,
//       phoneNumber: registerDto.phoneNumber,
//       username: registerDto.username,
//     });

//     const verificationToken = this.generateVerificationToken(savedUser.id);

//     // await this.otpService.sendVerificationEmail(savedUser.email, verificationToken);
//     const deviceInfo = this.deviceFingerprintService.getDeviceInfo(request);

//     const { sessionToken, csrfToken } = await this.sessionService.createSession(
//       savedUser,
//       deviceInfo,
//       registerDto.rememberMe || false,
//     );
//     // Set cookies
//     this.cookieService.setSessionCookies(
//       response,
//       sessionToken,
//       csrfToken,
//       registerDto.rememberMe || false,
//     );

//     return {
//       verificationToken: verificationToken,
//       user: await this.userService.mapToResponse(savedUser),
//     };
//   }

//   async login(
//     loginDto: LoginDto,
//     request: any,
//     response: any,
//   ): Promise<{
//     sessionId?: string;
//     requiresMfa?: boolean;
//     mfaToken?: string;
//     methodId?: string;
//     methodType?: string;
//     user?: any;
//   }> {
//     const user = await this.userService.findByEmail(loginDto.userEmail);
//     if (!user) throw new UnauthorizedException('Invalid credentials');

//     const deviceInfo = this.deviceFingerprintService.getDeviceInfo(request);
//     await this.userService.validateUser(user, deviceInfo);

//     const isValidPassword = await user.validatePassword(loginDto.password);
//     if (!isValidPassword) {
//       user.failedLoginAttempts += 1;
//       if (user.failedLoginAttempts >= this.MAX_LOGIN_ATTEMPTS) {
//         user.accountLockedUntil = new Date(Date.now() + this.LOCK_DURATION);
//         await this.otpService.sendAccountLockedEmail(user.email);
//       }
//       await this.userRepository.save(user);
//       throw new UnauthorizedException('Invalid credentials');
//     }

//     // Reset failed attempts
//     user.resetFailedAttempts();
//     user.lastLoginIp = deviceInfo.ipAddress;
//     user.lastLoginAt = new Date();
//     await this.userRepository.save(user);

//     // Check if MFA is enabled using the new MfaService
//     const hasMfa = await this.mfaService.hasMfaEnabled(user.id);
//     if (hasMfa) {
//       const primaryMethod = await this.mfaService.getPrimaryMethod(user.id);
//       if (!primaryMethod) {
//         // Should not happen, but fallback
//         throw new UnauthorizedException('MFA method misconfigured');
//       }
//       const jti = uuidv4();
//       const mfaToken = this.jwtService.sign(
//         {
//           sub: user.id,
//           type: 'mfa_required',
//           methodId: primaryMethod.id,
//           jti,
//         },
//         {
//           secret: this.configService.get('JWT_MFA_SECRET'),
//           expiresIn: '5m',
//         },
//       );
//       // Store jti in Redis to prevent reuse
//       await this.redisService.set(`mfa:jti:${jti}`, 'valid', 300); // 5 minutes

//       return {
//         requiresMfa: true,
//         mfaToken,
//         methodId: primaryMethod.id,
//         methodType: primaryMethod.type,
//       };
//     }

//     // No MFA, create full session
//     const { sessionToken, csrfToken } = await this.sessionService.createSession(
//       user,
//       deviceInfo,
//       loginDto.rememberMe || false,
//     );

//     this.cookieService.setSessionCookies(
//       response,
//       sessionToken,
//       csrfToken,
//       loginDto.rememberMe || false,
//     );

//     return {
//       user: await this.userService.mapToResponse(user),
//     };
//   }

//   async forgotPassword(forgotPasswordDto: ForgotPasswordDto): Promise<void> {
//     const user = await this.userService.findByEmail(forgotPasswordDto.email);
//     if (!user) {
//       // Don't reveal if user exists (security best practice)
//       return;
//     }
//     // check if account is active
//     if (user.accountStatus !== AccountStatus.ACTIVE) {
//       throw new ForbiddenException(`Account is ${user.accountStatus}`);
//     }

//     const resetToken = this.cryptoService.generateSecureToken(32); // 32 bytes hex -> 64 chars
//     const tokenHash = await this.cryptoService.hashToken(resetToken);
//     const lookupKey = this.cryptoService.generateLookupKey(resetToken);
//     const token = this.passwordRep.create({
//       userId: user.id,
//       expiresAt: new Date(Date.now() + 3600000),
//       tokenHash: tokenHash,
//       lookupKey: lookupKey,
//     });
//     await this.passwordRep.save(token);
//     await this.otpService.sendPasswordResetEmail(user.email, resetToken);
//   }

//   async resetPassword(resetPasswordDto: ResetPasswordDto): Promise<void> {
//     const { token, newPassword } = resetPasswordDto;

//     const lookupKey = this.cryptoService.generateLookupKey(token);
//     const tokenRecord = await this.passwordRep.findOne({
//       where: { lookupKey },
//       relations: ['user'],
//     });

//     if (!tokenRecord) {
//       throw new UnauthorizedException('Invalid or expired reset token');
//     }

//     if (tokenRecord.expiresAt < new Date()) {
//       await this.passwordRep.remove(tokenRecord);
//       throw new UnauthorizedException('Reset token has expired');
//     }

//     const isValid = await this.cryptoService.verifyToken(
//       token,
//       tokenRecord.tokenHash,
//     );
//     if (!isValid) {
//       throw new UnauthorizedException('Invalid reset token');
//     }
//     const hashedPassword = await bcrypt.hash(newPassword, 12);
//     const passwordExpiresAt = new Date();
//     passwordExpiresAt.setDate(passwordExpiresAt.getDate() + 90);

//     // Update password
//     await this.userRepository.update(tokenRecord.userId, {
//       passwordHash: hashedPassword,
//       passwordChangedAt: new Date(),
//       passwordExpiresAt,
//       passwordVersion: () => 'password_version + 1',
//     });

//     // Revoke all sessions for this user
//     await this.sessionService.revokeAllSessions(tokenRecord.userId);
//     // Delete the used token
//     await this.passwordRep.remove(tokenRecord);
//   }

//   async changePassword(
//     userId: string,
//     oldPassword: string,
//     newPassword: string,
//     currentSessionId: string,
//   ): Promise<void> {
//     const user = await this.userRepository.findOne({ where: { id: userId } });
//     if (!user) throw new NotFoundException('User not found');

//     const isValid = await user.validatePassword(oldPassword);
//     if (!isValid) throw new UnauthorizedException('Invalid current password');
//     // Update password
//     user.passwordHash = newPassword;
//     user.lastPasswordChangeAt = new Date();
//     user.resetFailedAttempts();
//     await this.userRepository.save(user);

//     await this.sessionService.revokeAllSessions(userId, currentSessionId);
//   }

//   async verifyEmail(token: string): Promise<void> {
//     const userId = this.verifyVerificationToken(token);

//     await this.userRepository.update(userId, {
//       emailVerified: true,
//       accountStatus: AccountStatus.ACTIVE,
//     });
//   }

//   async verifyMfa(
//     verifyMfaDto: VerifyMfaDto,
//     request: any,
//     response: any,
//   ): Promise<{ sessionId: string; user: any }> {
//     const { tempToken, code } = verifyMfaDto;

//     // Validate the MFA token
//     let payload: any;
//     try {
//       payload = this.jwtService.verify(tempToken, {
//         secret: this.configService.get('JWT_MFA_SECRET'),
//       });
//       if (payload.type !== 'mfa_required') throw new Error();
//     } catch (e) {
//       throw new UnauthorizedException('Invalid or expired MFA token');
//     }

//     const { sub: userId, methodId, jti } = payload;

//     // Check if jti is still valid (not used)
//     const jtiExists = await this.redisService.get(`mfa:jti:${jti}`);
//     if (!jtiExists) {
//       throw new UnauthorizedException('MFA token already used');
//     }

//     const user = await this.userRepository.findOneBy({ id: userId });
//     if (!user) throw new UnauthorizedException();

//     // Try to verify using the primary method
//     let isValid = false;
//     const context = { sessionId: request.session?.id, ip: request.ip };

//     if (methodId) {
//       isValid = await this.mfaService.verify(userId, methodId, code, context);
//     }

//     // If primary method fails, try backup codes
//     if (!isValid) {
//       isValid = await this.mfaService.verifyBackupCode(userId, code, context);
//     }

//     if (!isValid) {
//       throw new UnauthorizedException('Invalid MFA code');
//     }

//     // Blacklist the jti
//     await this.redisService.del(`mfa:jti:${jti}`);

//     // Create full session
//     const deviceInfo = this.deviceFingerprintService.getDeviceInfo(request);
//     const { sessionToken, csrfToken } = await this.sessionService.createSession(
//       user,
//       deviceInfo,
//       true, // remember me (could be based on original login request)
//     );

//     this.cookieService.setSessionCookies(
//       response,
//       sessionToken,
//       csrfToken,
//       true,
//     );

//     return {
//       sessionId: sessionToken,
//       user: await this.userService.mapToResponse(user),
//     };
//   }

//   async resendVerificationEmail(email: string): Promise<void> {
//     const user = await this.userRepository.findOneBy({ email });
//     if (!user) {
//       return;
//     }
//     if (user.emailVerified) {
//       throw new BadRequestException('Email is already verified');
//     }
//     const verificationToken = this.generateVerificationToken(user.id);
//     await this.otpService.sendVerificationEmail(email, verificationToken);
//   }

//   private verifyVerificationToken(token: string): string {
//     try {
//       const payload = this.jwtService.verify(token, {
//         secret: this.configService.get('JWT_VERIFICATION_SECRET'),
//       });

//       if (payload.type !== 'email_verification') {
//         throw new UnauthorizedException('Invalid token type');
//       }

//       return payload.sub;
//     } catch (error) {
//       throw new UnauthorizedException('Invalid or expired verification token');
//     }
//   }

//   async logout(userId: string, sessionId?: string): Promise<void> {
//     await this.sessionService.revokeAllSessions(userId, sessionId);
//   }

//   async getProfile(userId: string): Promise<any> {
//     return await this.userService.getUserProfile(userId);
//   }
// }

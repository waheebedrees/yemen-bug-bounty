// import { Injectable, UnauthorizedException } from '@nestjs/common';
// import { JwtService } from '@nestjs/jwt';
// import { ConfigService } from '@nestjs/config';
// import { createHash, randomBytes } from 'crypto';
// import { InjectRepository } from '@nestjs/typeorm';
// import { Repository } from 'typeorm';
// import * as bcrypt from 'bcrypt';
// import { User } from 'src/database/entities/user.entity';
// import { RefreshToken } from 'src/database/entities/refresh-token.entity';
// import { UserSession } from 'src/database/entities/user-session.entity';
// import { TransformationType } from 'class-transformer';
// import { TokenPair } from '../interface/interfaces';

// @Injectable()
// export class TokenService {
//   constructor(
//     private readonly jwtService: JwtService,
//     private readonly configService: ConfigService,

//     @InjectRepository(RefreshToken)
//     private refreshTokenRepository: Repository<RefreshToken>,
//     @InjectRepository(User)
//     private userRepository: Repository<User>,
//   ) {}

//   private parseExpiresIn(expiresIn: string): number {
//     const units = {
//       s: 1000,
//       m: 60 * 1000,
//       h: 60 * 60 * 1000,
//       d: 24 * 60 * 60 * 1000,
//       w: 7 * 24 * 60 * 60 * 1000, // weeks
//     };
//     const match = expiresIn.match(/^(\d+)([smhdw])$/);
//     if (!match) return 15 * 60 * 1000; // Default 15 minutes

//     const [, value, unit] = match;
//     return parseInt(value) * units[unit];
//   }
//   decodeToken(token: string): any {
//     return this.jwtService.decode(token);
//   }
//   private hashToken(token: string): string {
//     return createHash('sha256').update(token).digest('hex');
//   }

//   async hashPassword(password: string): Promise<string> {
//     return bcrypt.hash(password, parseInt(process.env.PASSWORD_SALT_ROUNDS || '12', 10));
//   }

//   async comparePasswords(plainText: string, hashed: string): Promise<boolean> {
//     return bcrypt.compare(plainText, hashed);
//   }
//   async revokeRefreshToken(tokenId: string): Promise<void> {
//     await this.refreshTokenRepository.update(tokenId, {
//       isRevoked: true,
//       revokedAt: new Date(),
//     });
//   }
//   async revokeAllUserTokens(userId: string): Promise<void> {
//     await this.refreshTokenRepository.update(
//       { user: { id: userId }, isRevoked: false },
//       { isRevoked: true, revokedAt: new Date() },
//     );
//   }

//   async cleanupExpiredTokens(): Promise<void> {
//     await this.refreshTokenRepository
//       .createQueryBuilder()
//       .delete()
//       .where('expiresAt < NOW()')
//       .execute();
//   }

//   async validateToken(token: string): Promise<User> {
//     const payload = await this.verifyAccessToken(token);

//     // Check if user exists and is active
//     const user = await this.userRepository.findOne({
//       where: { id: payload.sub, isActive: true },
//     });

//     if (!user) {
//       throw new UnauthorizedException('User not found or inactive');
//     }

//     // Check if token was issued before password change
//     // if (user.passwordChangedAt && payload.iat < Math.floor(user.passwordChangedAt.getTime() / 1000)) {
//     //   throw new UnauthorizedException('Token invalidated by password change');
//     // }

//     return user;
//   }

//   extractTokenFromRequest(req: any): string | null {
//     // Check Authorization header
//     const authHeader = req.headers.authorization;
//     if (authHeader && authHeader.startsWith('Bearer ')) {
//       return authHeader.substring(7);
//     }

//     // Check cookies
//     if (req.cookies?.access_token) {
//       return req.cookies.access_token;
//     }

//     // Check query parameter (for WebSocket connections)
//     if (req.query?.token) {
//       return req.query.token;
//     }

//     return null;
//   }

//   // ==================== ACCESS TOKENS ====================
//   async generateAccessToken(user: User): Promise<string> {
//     const payload = {
//       sub: user.id,
//       email: user.email,
//       iat: Math.floor(Date.now() / 1000),
//       jti: randomBytes(16).toString('hex'), // Unique token ID
//     };
//     return this.jwtService.sign(payload, {
//       secret: this.configService.get<string>('JWT_ACCESS_SECRET'),
//       expiresIn: this.parseExpiresIn(
//         this.configService.get<string>('JWT_ACCESS_EXPIRATION', '15m'),
//       ),
//       issuer: this.configService.get<string>('JWT_ISSUER', 'your-app'),
//       audience: this.configService.get<string>(
//         'JWT_AUDIENCE',
//         'your-app-users',
//       ),
//     });
//   }

//   async generateRefreshToken(
//     user: User,
//     deviceInfo?: any,
//   ): Promise<{ token: string; hashedToken: string }> {
//     const rawToken = randomBytes(40).toString('hex');
//     const hashedToken = this.hashToken(rawToken);
//     const refreshToken = this.refreshTokenRepository.create({
//       token: hashedToken,
//       user: user,
//       expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
//       deviceInfo: deviceInfo || {},
//       isRevoked: false,
//     });
//     await this.refreshTokenRepository.save(refreshToken);
//     return {
//       token: rawToken,
//       hashedToken,
//     };
//   }

//   async refreshAccessToken(
//     refreshToken: string,
//   ): Promise<{ accessToken: string; newRefreshToken?: string }> {
//     // Verify refresh token
//     const storedToken = await this.verifyRefreshToken(refreshToken);

//     // Get user
//     const user = await this.userRepository.findOne({
//       where: { id: storedToken.user.id },
//     });

//     if (!user || !user.isActive) {
//       throw new UnauthorizedException('User not found or inactive');
//     }

//     // Generate new access token
//     const accessToken = await this.generateAccessToken(user);

//     // Optional: rotate refresh token (security best practice)
//     let newRefreshToken: string | undefined;
//     if (this.configService.get<boolean>('TOKEN_ROTATION_ENABLED', true)) {
//       // Revoke old token
//       await this.revokeRefreshToken(storedToken.id);

//       // Generate new refresh token
//       const { token } = await this.generateRefreshToken(
//         user,
//         storedToken.deviceInfo,
//       );
//       newRefreshToken = token;
//     }

//     return { accessToken, newRefreshToken };
//   }

//   async verifyRefreshToken(
//     token: string,
//     userId?: string,
//   ): Promise<RefreshToken> {
//     const hashedToken = this.hashToken(token);

//     const refreshToken = await this.refreshTokenRepository
//       .createQueryBuilder('rt')
//       .leftJoinAndSelect('rt.user', 'user')
//       .where('rt.token = :hashedToken', { hashedToken })
//       .andWhere('rt.isRevoked = false')
//       .andWhere('rt.expiresAt > NOW()')
//       .getOne();

//     if (!refreshToken) {
//       throw new UnauthorizedException('Invalid or expired refresh token');
//     }

//     // Optional: validate against specific user
//     if (userId && refreshToken.user.id !== userId) {
//       throw new UnauthorizedException('Token does not belong to this user');
//     }

//     return refreshToken;
//   }

//   async verifyAccessToken(token: string): Promise<any> {
//     try {
//       return await this.jwtService.verifyAsync(token, {
//         secret: this.configService.get<string>('JWT_ACCESS_SECRET'),
//         issuer: this.configService.get<string>('JWT_ISSUER', 'your-app'),
//         audience: this.configService.get<string>(
//           'JWT_AUDIENCE',
//           'your-app-users',
//         ),
//         ignoreExpiration: false,
//       });
//     } catch (error) {
//       this.handleTokenError(error);
//     }
//   }

//  async generateTokenPair(user: User, deviceInfo?: any): Promise<any> {
//     return Promise.all([
//       this.generateAccessToken(user),
//       this.generateRefreshToken(user, deviceInfo),
//     ]).then(async ([accessToken, refreshToken]) => {
//       const accessTokenPayload = this.decodeToken(accessToken);

//       return {
//         accessToken,
//         refreshToken,
//         accessTokenExpiresAt: new Date((accessTokenPayload?.exp || 0) * 1000),
//         refreshTokenExpiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
//       };
//     });

//   }
//   private handleTokenError(error: any): never {
//     if (error.name === 'TokenExpiredError') {
//       throw new UnauthorizedException('Token expired');
//     } else if (error.name === 'JsonWebTokenError') {
//       throw new UnauthorizedException('Invalid token');
//     } else if (error.name === 'NotBeforeError') {
//       throw new UnauthorizedException('Token not yet valid');
//     }
//     throw new UnauthorizedException('Token verification failed');
//   }
// }

import { AuthService } from './auth.service';
import type { Request, Response } from 'express';
import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
  Res,
  Headers,
  Req,
  Get,
  UnauthorizedException,
  UseInterceptors,
  Delete,
  Param,
  Ip,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiHeader,
  ApiBody,
  ApiQuery,
  ApiCookieAuth,
  ApiParam,
} from '@nestjs/swagger';
import { Public } from '../common/decorators/public.decorator';
import { SessionService } from './services/session.service';
import { CookieService } from './services/cookie.service';
import { CsrfGuard } from 'src/common/guards/csrf.guard';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { UserSession, User } from 'src/database/entities';
import { CsrfInterceptor } from 'src/common/interceptors/csrf.interceptor';
import { UserTransformer } from './dto/transformers';
import { DeviceFingerprintService } from './services/device-fingerprint.service';
import { Throttle } from '@nestjs/throttler';
import { OtpServices } from './services/otp.service';
import { DeviceInfo } from './interface/interfaces';

import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { DisableMfaDto, EnableMfaDto, VerifyMfaDto } from './dto/mfa.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { RbacScope } from 'src/common/interfaces/rbac-scope.interface';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private sessionService: SessionService,
    private cookieService: CookieService,
    private otp: OtpServices,
  ) {}

// auth.controller.ts (temporary)
@Public()
@Post('test/revoke-permission')
@HttpCode(200)
async testRevokePermission(
  @Body() body: { userId: string; permissionCode: string; scopeType: string; scopeId?: string; isDeny?: boolean }
) {
  const scope: RbacScope = {
    type: body.scopeType as any,
    id: body.scopeId,
  };
  await this.authService.testRevokePermission(
    body.userId,
    body.permissionCode,
    scope,
    body.isDeny,
  );
  return { message: 'Revoked (if existed)' };
}



  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({ status: 201, description: 'User registered successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input' })
  @ApiResponse({ status: 409, description: 'User already exists' })
  async register(
    @Body() registerDto: RegisterDto,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const { user, sessionId } = await this.authService.register(
      registerDto,
      req,
      res,
    );
    return res.status(HttpStatus.CREATED).json({
      success: true,
      message: 'Registration successful',
      user: user,
      sessionId,
    });
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login user' })
  @ApiResponse({ status: 200, description: 'Login successful' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(
    @Body() loginDto: LoginDto,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const { user, sessionId } = await this.authService.login(
      loginDto,
      req,
      res,
    );
    return res.json({
      success: true,
      message: 'Login successful',
      user: user,
      sessionId,
    });
  }

  @Public()
  @Post('verify-mfa')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @ApiOperation({ summary: 'Verify MFA code' })
  async verifyMfa(
    @Body() verifyMfaDto: VerifyMfaDto,
    @Res({ passthrough: true }) res: Response,
  ) {}

  @Post('verify-email')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @ApiOperation({ summary: 'Verify email address' })
  async verifyEmail(@Body() verifyEmailDto: VerifyEmailDto) {
    await this.authService.verifyEmail(verifyEmailDto.token);
    return { message: 'Email verified successfully' };
  }

  @Post('reset-password')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @ApiOperation({ summary: 'Reset password' })
  async resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    await this.authService.resetPassword(resetPasswordDto);
    return { message: 'Password reset successful' };
  }

  @Public()
  @Post('password/forgot')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Forgot password',
    description: 'Request password reset email',
  })
  @ApiResponse({
    status: 204,
    description: 'Reset email sent if account exists',
  })
  @ApiResponse({ status: 429, description: 'Too many requests' })
  @ApiBody({ type: ForgotPasswordDto })
  async forgotPassword(
    @Body() forgotPasswordDto: ForgotPasswordDto,
    @Res() res: Response,
  ): Promise<any> {
    await this.authService.forgotPassword(forgotPasswordDto);
    return res.json({
      success: true,
      message: 'Password reset email sent',
    });
  }

  @Public()
  @Post('resend-verification')
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @ApiOperation({ summary: 'Resend verification email' })
  async resendVerification(@Body('email') email: string) {
    await this.authService.resendVerificationEmail(email);
    return { message: 'Verification email resent' };
  }

  // all private routes
  @Post('enable-mfa')
  @UseGuards(AuthGuard, CsrfGuard)
  @ApiOperation({ summary: 'Enable MFA for user' })
  @ApiBearerAuth()
  async enableMfa(@Body() enableMfaDto: EnableMfaDto, @Req() req: any) {
    const user = req.user as User;
    const result = await this.authService.enableMfa(user.id, enableMfaDto);
    return result;
  }

  @Post('setup')
  async setupMfa(@Req() req) {
    return this.authService.generateMfaSetup(req.user.id);
  }

  @Get('mfa/qr-code')
  @UseGuards(AuthGuard, CsrfGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Get MFA QR code' })
  async getMfaQrCode(@CurrentUser() user: User) {
    const qrCode = await this.authService.generateMfaQrCode(user.id);
    return { qrCode };
  }
  @Post('disable-mfa')
  @UseGuards(AuthGuard, CsrfGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Disable MFA for user' })
  async disableMfa(
    @CurrentUser() user: User,
    @Body() disableMfaDto: DisableMfaDto,
  ) {
    await this.authService.disableMfa(user.id, disableMfaDto);
    return { message: 'MFA disabled successfully' };
  }

  @Post('logout')
  @UseGuards(AuthGuard, CsrfGuard)
  @HttpCode(HttpStatus.OK)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Logout user' })
  async logout(
    @CurrentUser() user: User,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const sessionId = req.session?.id;
    await this.authService.logout(user.id, sessionId);
    this.cookieService.clearSessionCookies(res);
    const sessionToken = req.cookies?.session_token;

    if (sessionToken && req.user) {
      await this.authService.logout(req.user.id);
    }
    this.cookieService.clearSessionCookies(res);
    return res.send({
      success: true,
      message: 'Logged out successfully',
    });
  }

  @Post('logout/all')
  @UseGuards(AuthGuard, CsrfGuard)
  @HttpCode(HttpStatus.OK)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Logout from all devices' })
  async logoutAll(@CurrentUser() user: User, @Res() res: Response) {
    await this.authService.logout(user.id);
    this.cookieService.clearSessionCookies(res);

    return res.json({
      success: true,
      message: 'Logged out from all devices',
    });
  }

  @Get('sessions')
  @UseGuards(AuthGuard)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Get all active sessions' })
  async getSessions(@CurrentUser() user: User): Promise<UserSession[]> {
    return this.sessionService.getUserSessions(user.id);
  }

  @Delete('sessions/:id')
  @UseGuards(AuthGuard, CsrfGuard)
  @HttpCode(HttpStatus.OK)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Revoke specific session' })
  async revokeSession(
    @CurrentUser() user: User,
    @Param('id') sessionId: string,
  ) {
    await this.sessionService.revokeSession(sessionId, user.id);
    return {
      success: true,
      message: 'Session revoked successfully',
    };
  }

  @Get('me')
  @UseGuards(AuthGuard)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  async getProfile(@CurrentUser() user: User, @Res() res: Response) {
    const profile = await this.authService.getProfile(user.id);
    return res.send({
      success: true,
      user: profile,
    });
  }

  @Get('me/stats')
  @UseGuards(AuthGuard, CsrfGuard)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  async me(@Req() req: Request, @Res() res: Response): Promise<any> {
    return res.send({
      totalReports: 100,
      acceptedReports: 100,
      pendingReports: 1000,
      rejectedReports: 0,
      totalEarnings: 0,
      totalBounties: 0,
      successRate: 0.99,
      rank: 0,
    });
  }

  @Get('me/reports')
  @UseGuards(AuthGuard, CsrfGuard)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  async reports(@Req() req: Request, @Res() res: Response): Promise<any> {
    return res.send({
      data: [],
      meta: {
        pagination: {
          page: 1,
          limit: 10,
          total: 0,
          pages: 0,
        },
      },
    });
  }

  @Get('me/bounties')
  @UseGuards(AuthGuard, CsrfGuard)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  async bounties(@Req() req: Request, @Res() res: Response): Promise<any> {
    return res.send({
      data: [],
      meta: {
        pagination: {
          page: 1,
          limit: 10,
          total: 0,
          pages: 0,
        },
      },
    });
  }

  @Post('yemen/verify-id')
  @UseGuards(AuthGuard, CsrfGuard)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Submit Yemen ID verification' })
  async verifyYemenId(@Body() body: any, @CurrentUser() user: User) {
    // TODO: implement real verification logic (queueing/third-party integration)
    return {
      success: true,
      message: 'Yemen ID verification submitted',
      data: {
        idVerified: false,
        status: 'pending',
      },
    };
  }

  @Post('yemen/verify-phone')
  @UseGuards(AuthGuard, CsrfGuard)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Submit Yemen phone verification' })
  async verifyYemenPhone(@Body() body: any, @CurrentUser() user: User) {
    return {
      success: true,
      message: 'Yemen phone verification submitted',
      data: {
        phoneVerified: false,
        status: 'pending',
      },
    };
  }

  @Get('yemen/status')
  @UseGuards(AuthGuard)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Get Yemen verification status for current user' })
  async getYemenStatus(@CurrentUser() user: User) {
    return {
      idVerified: false,
      phoneVerified: false,
      status: 'not_verified',
    };
  }

  @Get('validate')
  @UseGuards(AuthGuard)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Validate current session' })
  validateSession(
    @CurrentUser() user: User,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const userResponse = UserTransformer.toResponseDto(user);
    return res.send({
      success: true,
      user: userResponse,
      session: {
        id: req.session?.id,
        deviceInfo: req.session?.deviceInfo,
        lastActivityAt: req.session?.lastActivityAt,
        expiresAt: req.session?.expiresAt,
      },
    });
  }

  @Post('test')
  @UseGuards(AuthGuard, CsrfGuard)
  @HttpCode(HttpStatus.OK)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Logout user' })
  async test(
    @CurrentUser() user: User,
    @Body('sessionId') sessionId: string,
    @Res() res: Response,
  ) {
    return res.json({
      user,
    });
  }
}

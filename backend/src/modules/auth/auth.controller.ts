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
import { CookieService } from './services/cookie.service';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { UserSession, User } from 'src/database/entities';
import { UserTransformer } from './dto/transformers';
import { DeviceFingerprintService } from './services/device-fingerprint.service';
import { Throttle } from '@nestjs/throttler';
import { DeviceInfo } from './interface/interfaces';

import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { DisableMfaDto, EnableMfaDto, VerifyMfaDto } from './dto/mfa.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { SessionService } from '../session/session.service';
import { Public } from 'src/common/decorators/public.decorator';
import { LoginRequest, RegisterRequest } from 'src/common/dto/dto';
import { RateLimitGuard } from 'src/common/guards/rate-limit.guard';
import { RateLimit } from 'src/common/decorators/rate-limit.decorator';

import type {
  ApiResponse as ApiResponseType,
  AuthResponse,
} from 'src/common/interfaces/responses';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private sessionService: SessionService,
    private cookieService: CookieService,
  ) {}

  @Public()
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({ status: 201, description: 'User registered successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input' })
  @ApiResponse({ status: 409, description: 'User already exists' })
  async register(
    @Body() registerDto: RegisterRequest,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<ApiResponseType<AuthResponse>> {
    return await this.authService.register(registerDto, req, res);
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login user' })
  @ApiResponse({ status: 200, description: 'Login successful' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(
    @Body() loginDto: LoginRequest,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<ApiResponseType<AuthResponse>> {
    return await this.authService.login(loginDto, req, res);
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

  @Post('logout')
  @UseGuards(AuthGuard)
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
  @UseGuards(AuthGuard)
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
  @UseGuards(AuthGuard)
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
}

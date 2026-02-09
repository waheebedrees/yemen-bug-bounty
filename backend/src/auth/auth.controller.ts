import { AuthService } from './auth.service';
import { LoginDto, RefreshTokenDto, RegisterDto } from './dto/auth.dto';
import type { Request, Response } from 'express';
import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
  Res,
  Req,
  Get,
  UnauthorizedException,
  UseInterceptors,
  Delete,
  Param,
} from '@nestjs/common';

import { ApiCookieAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Public } from '../common/decorators/public.decorator';
import { SessionService } from './services/session.service';
import { CookieService } from './services/cookie.service';
import { CsrfGuard } from 'src/common/guards/csrf.guard';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Session, User } from 'src/database/entities';
import { CsrfInterceptor } from 'src/common/interceptors/csrf.interceptor';
import { UserTransformer } from './dto/transformers';
import { DeviceFingerprintService } from './services/device-fingerprint.service';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private sessionService: SessionService,
    private cookieService: CookieService,
  ) {}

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
  @Post('decode')
  async decode(
    @Body('sessionId') sessionId: string,
    @Res() res: Response,
    @Req() req: Request,
  ) {
    let user = req.user;
    let sessionToken = req.session.sessionTokenHash;
    let csrfToken = req.session.csrfToken;
    if (!user || !sessionToken || !csrfToken) {
    }

    return res.json({
      user,
    });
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
  
  // Redirect to login page
  return res.redirect('http://localhost:3000/auth/login');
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
  async getSessions(@CurrentUser() user: User): Promise<Session[]> {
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
  async getProfile(
    @CurrentUser() user: User,
     @Res() res: Response
  ) {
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
  async me(
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<any> {
    return res.send(
      {
      totalReports: 100,
      acceptedReports:  100,
      pendingReports:    1000,
      rejectedReports: 0,
      totalEarnings: 0,
      totalBounties: 0,
      successRate: 0.99,
      rank: 0,
    }
    );
  }

  @Get('csrf-token')
  @Public()
  @ApiOperation({ summary: 'Get CSRF token' })
  getCsrfToken(
    @Req() req: Request,
    @Res() res: Response
  ) {
    const csrfToken = req.cookies?.csrf_token;
    return res.send( {
      success: true,
      csrfToken: csrfToken || null,
    });
  }

  @Get('validate')
  @UseGuards(AuthGuard)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Validate current session' })
  validateSession(
    @CurrentUser() user: User, 
    @Req() req: Request,
    @Res() res: Response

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
}

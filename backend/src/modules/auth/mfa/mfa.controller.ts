import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
  UnauthorizedException,
} from '@nestjs/common';
import { MfaService } from './mfa.service';
import {
  StartSetupDto,
  VerifySetupDto,
  GenerateChallengeDto,
  VerifyMfaDto,
  DisableMethodDto,
} from './dto';
import { AuditService } from 'src/shared/audit/audit.service';
import type { Request } from 'express';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { RateLimitGuard } from 'src/common/guards/rate-limit.guard';
import { RateLimit } from 'src/common/decorators/rate-limit.decorator';
import { MfaTokenGuard } from 'src/common/guards/mfa-token.guard';
import { MfaType } from 'src/common/enums';

@UseGuards(AuthGuard)
@Controller('mfa')
export class MfaController {
  constructor(
    private mfaService: MfaService,
    // private auditService: AuditService,
  ) {}

  @Get('methods')
  async getMethods(@Req() req: Request) {
    const userId = req.user.id;
    const methods = await this.mfaService.getUserMethods(userId);
    const result = await Promise.all(
      methods.map(async (m) => ({
        id: m.id,
        type: m.type,
        isPrimary: m.isPrimary,
        lastUsedAt: m.lastUsedAt,
        contact: m.encryptedContact
          ? await this.mfaService
              .getDecryptedContact(m)
              .then((c) => (c ? this.maskContact(c, m.type) : null))
          : null,
      })),
    );
    return result;
  }

  @Post('setup/start')
  @UseGuards(RateLimitGuard)
  @RateLimit({ ttl: 86400, limit: 5 }) // 5 setups per day
  async startSetup(@Req() req: Request, @Body() dto: StartSetupDto) {
    const userId = req.user.id;
    return this.mfaService.startSetup(userId, dto.type, dto.contact, req);
  }

  @Post('setup/verify')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(RateLimitGuard)
  @RateLimit({ ttl: 300, limit: 10 }) // 10 attempts per 5 minutes
  async verifySetup(@Req() req: Request, @Body() dto: VerifySetupDto) {
    await this.mfaService.verifySetup(dto.setupId, dto.code, req);
  }

  @Post(':methodId/disable')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(RateLimitGuard)
  @RateLimit({ ttl: 86400, limit: 3 }) // 3 disables per day
  async disableMethod(
    @Req() req: Request,
    @Param('methodId') methodId: string,
    @Body() dto: DisableMethodDto,
  ) {
    const userId = req.user.id;
    // Verify password before disabling MFA
    const user = await this.mfaService['userRepository'].findOneBy({
      id: userId,
    });
    if (user) {
      const isValid = await user.validatePassword(dto.password);
      if (!isValid) throw new UnauthorizedException('Invalid password');
    }
    await this.mfaService.disableMethod(userId, methodId, req);
  }

  @Post(':methodId/challenge')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(MfaTokenGuard, RateLimitGuard)
  @RateLimit({ ttl: 600, limit: 3 }) // 3 challenges per 10 minutes
  async generateChallenge(
    @Req() req: Request,
    @Param('methodId') methodId: string,
    @Body() dto: GenerateChallengeDto,
  ) {
    const userId = req.user.id;
    const context = { sessionId: req.session?.id }; // if you use sessions
    await this.mfaService.generateChallenge(userId, methodId, context, req);
  }

  @Post(':methodId/verify')
  @UseGuards(MfaTokenGuard, RateLimitGuard)
  @RateLimit({ ttl: 300, limit: 10 })
  async verify(
    @Req() req: Request,
    @Param('methodId') methodId: string,
    @Body() dto: VerifyMfaDto,
  ) {
    // const userId = req.mfaPayload.sub;
    // const jti = req.mfaPayload.jti;
    const context = { sessionId: req.session?.id };
    const isValid = await this.mfaService.verify(
      req.user.id,
      methodId,
      dto.code,
      context,
      req,
    );
    if (!isValid) throw new UnauthorizedException('Invalid MFA code');

    // Blacklist the jti so it cannot be reused
    // await this.mfaService['redisService'].del(`mfa:jti:${jti}`);

    // Here you would create the full session and return session data
    // For example, call AuthService to issue session tokens
    return { success: true };
  }

  @Post('backup-codes/generate')
  @UseGuards(RateLimitGuard)
  @RateLimit({ ttl: 86400, limit: 2 }) // max 2 generations per day
  async generateBackupCodes(@Req() req: Request) {
    const userId = req.user.id;
    const codes = await this.mfaService.generateBackupCodes(userId, req);
    return { backupCodes: codes };
  }

  @Post('backup-codes/verify')
  @UseGuards(MfaTokenGuard, RateLimitGuard)
  @RateLimit({ ttl: 300, limit: 10 })
  async verifyBackupCode(@Req() req: Request, @Body() dto: VerifyMfaDto) {
    const userId = req.user.id;
    // const jti = req.mfaPayload.jti;
    const isValid = await this.mfaService.verifyBackupCode(
      userId,
      dto.code,
      { sessionId: req.session?.id },
      req,
    );
    if (!isValid) throw new UnauthorizedException('Invalid backup code');

    // await this.mfaService['redisService'].del(`mfa:jti:${jti}`);
    return { success: true };
  }

  private maskContact(contact: string, type: MfaType): string {
    if (type === MfaType.SMS) {
      return contact.replace(/(\+\d{2})\d{7,}(\d{2})/, '$1******$2');
    }
    if (type === MfaType.EMAIL) {
      const [local, domain] = contact.split('@');
      return local.slice(0, 2) + '****@' + domain;
    }
    return contact;
  }
}

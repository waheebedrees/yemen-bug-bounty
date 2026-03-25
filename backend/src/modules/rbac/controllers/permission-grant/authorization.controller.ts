import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';

import { RoleAllowedScopeService } from '../../services/role-allowed-scope/role-allowed-scope.service';
import { PermissionGuard } from 'src/common/guards/permissions.guard';
import { Scope } from 'src/common/decorators/scope.decorator';
import { RequirePermission } from 'src/common/decorators/require-permission.decorator';
import { PermissionCode } from 'src/common/constants';
import { ScopeType } from 'src/common/enums';
import { AuthorizationService } from '../../services/authorization/authorization.service';

@ApiTags('authorization')
@ApiBearerAuth()
@Controller('authz')
@UseGuards(PermissionGuard)
export class AuthorizationController {
  constructor(private readonly authService: AuthorizationService) {}

  @Post('check')
  @Scope(ScopeType.GLOBAL)
  @RequirePermission(PermissionCode.USER_PERMISSION_VIEW) // or any permission that allows checking
  @ApiOperation({ summary: 'Check multiple permissions for the current user' })
  async checkPermissions(
    @Body()
    dto: { permissions: string[]; scopeType: ScopeType; scopeId: string },
    @Req() req,
  ) {
    const { permissions, scopeType, scopeId } = dto;
    return this.authService.authorizeBatch(
      req.user.id,
      permissions,
      scopeType,
      scopeId,
    );
  }
}

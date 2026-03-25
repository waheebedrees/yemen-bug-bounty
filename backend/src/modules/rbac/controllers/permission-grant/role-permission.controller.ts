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

import { PermissionGuard } from 'src/common/guards/permissions.guard';
import { Scope } from 'src/common/decorators/scope.decorator';
import { RequirePermission } from 'src/common/decorators/require-permission.decorator';
import { PermissionCode } from 'src/common/constants';
import { ScopeType } from 'src/common/enums';
import { GrantRolePermissionDto, RolePermissionFilterDto } from '../../dto/dto';
import { RolePermissionService } from '../../services/role-permission/role-permission.service';

@ApiTags('role-permissions')
@ApiBearerAuth()
@Controller('roles/:roleId/permissions')
@UseGuards(PermissionGuard)
export class RolePermissionController {
  constructor(private readonly rolePermissionService: RolePermissionService) {}

  @Post()
  @Scope(ScopeType.GLOBAL) // Scope will be overridden by the DTO
  @RequirePermission(PermissionCode.ROLE_PERMISSION_GRANT)
  @ApiOperation({ summary: 'Grant a permission to a role' })
  @ApiParam({ name: 'roleId', type: String })
  async grantPermission(
    @Param('roleId') roleId: string,
    @Body() dto: GrantRolePermissionDto,
    @Req() req,
  ) {
    const grantedByUserId = req.user.id;
    return this.rolePermissionService.grantPermissionToRole(
      { ...dto, roleId },
      grantedByUserId,
    );
  }

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Scope(ScopeType.GLOBAL)
  @RequirePermission(PermissionCode.ROLE_PERMISSION_REVOKE)
  @ApiOperation({ summary: 'Revoke a permission from a role' })
  @ApiParam({ name: 'roleId', type: String })
  @ApiQuery({ name: 'permissionId', required: true, type: String })
  @ApiQuery({ name: 'scopeType', required: true, enum: ScopeType })
  @ApiQuery({ name: 'scopeId', required: true, type: String })
  async revokePermission(
    @Param('roleId') roleId: string,
    @Query('permissionId') permissionId: string,
    @Query('scopeType') scopeType: ScopeType,
    @Query('scopeId') scopeId: string,
    @Req() req,
  ) {
    const revokedByUserId = req.user.id;
    await this.rolePermissionService.revokePermissionFromRole(
      roleId,
      permissionId,
      scopeType,
      scopeId,
      revokedByUserId,
    );
  }

  @Get()
  @Scope(ScopeType.GLOBAL)
  @RequirePermission(PermissionCode.ROLE_PERMISSION_VIEW)
  @ApiOperation({ summary: 'Get permissions granted to a role' })
  @ApiParam({ name: 'roleId', type: String })
  @ApiQuery({ name: 'scopeType', required: false, enum: ScopeType })
  @ApiQuery({ name: 'scopeId', required: false, type: String })
  @ApiQuery({ name: 'includeExpired', required: false, type: Boolean })
  async getPermissionsForRole(
    @Param('roleId') roleId: string,
    @Query('scopeType') scopeType?: ScopeType,
    @Query('scopeId') scopeId?: string,
    @Query('includeExpired') includeExpired?: boolean,
  ) {
    const filter: RolePermissionFilterDto = {
      roleId,
      scopeType,
      scopeId,
      includeExpired,
    };
    return this.rolePermissionService.findMany(filter);
  }
}

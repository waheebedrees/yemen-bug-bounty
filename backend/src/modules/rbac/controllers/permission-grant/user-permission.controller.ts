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
import {
  ApproveUserRoleDto,
  AssignUserRoleDto,
  GrantRolePermissionDto,
  GrantUserPermissionDto,
  RolePermissionFilterDto,
  UserRoleFilterDto,
} from '../../dto/dto';
import { RolePermissionService } from '../../services/role-permission/role-permission.service';
import { UserRoleService } from '../../services/user-role/user-role.service';
import { UserPermissionService } from '../../services/user-permission/user-permission.service';
import { AuthorizationService } from '../../services/authorization/authorization.service';

@ApiTags('user-permissions')
@ApiBearerAuth()
@Controller('users/:userId/permissions')
@UseGuards(PermissionGuard)
export class UserPermissionController {
  constructor(
    private readonly userPermissionService: UserPermissionService,
    private readonly authorizationService: AuthorizationService, // for effective permissions
  ) {}

  @Post()
  @Scope(ScopeType.GLOBAL) // Scope will be determined by DTO
  @RequirePermission(PermissionCode.USER_PERMISSION_GRANT)
  @ApiOperation({ summary: 'Grant a direct permission to a user' })
  @ApiParam({ name: 'userId', type: String })
  async grantPermission(
    @Param('userId') userId: string,
    @Body() dto: GrantUserPermissionDto,
    @Req() req,
  ) {
    const grantedByUserId = req.user.id;
    return this.userPermissionService.grantPermissionToUser(
      { ...dto, userId },
      grantedByUserId,
    );
  }

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Scope(ScopeType.GLOBAL)
  @RequirePermission(PermissionCode.USER_PERMISSION_REVOKE)
  @ApiOperation({ summary: 'Revoke a direct permission grant' })
  @ApiParam({ name: 'userId', type: String })
  @ApiQuery({ name: 'permissionId', required: true, type: String })
  @ApiQuery({ name: 'scopeType', required: true, enum: ScopeType })
  @ApiQuery({ name: 'scopeId', required: true, type: String })
  async revokePermission(
    @Param('userId') userId: string,
    @Query('permissionId') permissionId: string,
    @Query('scopeType') scopeType: ScopeType,
    @Query('scopeId') scopeId: string,
    @Req() req,
  ) {
    const revokedByUserId = req.user.id;
    await this.userPermissionService.revokePermissionFromUser(
      userId,
      permissionId,
      scopeType,
      scopeId,
      revokedByUserId,
    );
  }

  @Patch(':grantId')
  @Scope(ScopeType.GLOBAL)
  @RequirePermission(PermissionCode.USER_PERMISSION_UPDATE)
  @ApiOperation({ summary: 'Update a direct permission grant' })
  @ApiParam({ name: 'userId', type: String })
  @ApiParam({ name: 'grantId', type: String })
  async updateGrant(
    @Param('grantId') grantId: string,
    @Body() dto: Partial<GrantUserPermissionDto>,
    @Req() req,
  ) {
    const updatedByUserId = req.user.id;
    return this.userPermissionService.updateUserPermission(
      grantId,
      dto,
      updatedByUserId,
    );
  }
}

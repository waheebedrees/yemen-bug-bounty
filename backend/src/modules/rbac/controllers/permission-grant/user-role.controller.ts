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
  RolePermissionFilterDto,
  UserRoleFilterDto,
} from '../../dto/dto';
import { RolePermissionService } from '../../services/role-permission/role-permission.service';
import { UserRoleService } from '../../services/user-role/user-role.service';

@ApiTags('user-roles')
@ApiBearerAuth()
@Controller('users/:userId/roles')
@UseGuards(PermissionGuard)
export class UserRoleController {
  constructor(private readonly userRoleService: UserRoleService) {}

  @Post()
  @Scope(ScopeType.GLOBAL) // Scope will be determined by DTO
  @RequirePermission(PermissionCode.USER_ROLE_ASSIGN)
  @ApiOperation({ summary: 'Assign a role to a user' })
  @ApiParam({ name: 'userId', type: String })
  async assignRole(
    @Param('userId') userId: string,
    @Body() dto: AssignUserRoleDto,
    @Req() req,
  ) {
    const assignedByUserId = req.user.id;
    return this.userRoleService.assignRoleToUser(
      { ...dto, userId },
      assignedByUserId,
    );
  }

  @Get()
  @Scope(ScopeType.GLOBAL)
  @RequirePermission(PermissionCode.USER_ROLE_VIEW)
  @ApiOperation({ summary: 'Get roles assigned to a user' })
  @ApiParam({ name: 'userId', type: String })
  @ApiQuery({ name: 'scopeType', required: false, enum: ScopeType })
  @ApiQuery({ name: 'scopeId', required: false, type: String })
  @ApiQuery({ name: 'includePending', required: false, type: Boolean })
  async getUserRoles(
    @Param('userId') userId: string,
    @Query('scopeType') scopeType?: ScopeType,
    @Query('scopeId') scopeId?: string,
    @Query('includePending') includePending?: boolean,
  ) {
    if (scopeType && scopeId) {
      return this.userRoleService.getUserRoles(
        userId,
        scopeType,
        scopeId,
        includePending,
      );
    }
    const filter: UserRoleFilterDto = { userId };
    return this.userRoleService.findMany(filter);
  }

  @Patch(':assignmentId/approve')
  @Scope(ScopeType.GLOBAL)
  @RequirePermission(PermissionCode.USER_ROLE_APPROVE)
  @ApiOperation({ summary: 'Approve a pending role assignment' })
  @ApiParam({ name: 'userId', type: String })
  @ApiParam({ name: 'assignmentId', type: String })
  async approveAssignment(
    @Param('assignmentId') assignmentId: string,
    @Body() dto: ApproveUserRoleDto,
    @Req() req,
  ) {
    // The DTO already contains approvedByUserId, but we can override with current user if needed
    return this.userRoleService.approveUserRole(assignmentId, {
      ...dto,
      approvedByUserId: req.user.id,
    });
  }
}

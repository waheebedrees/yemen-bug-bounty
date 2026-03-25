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

import { SystemRoleService } from '../../services/system-role/system-role.service';
import { CreateSystemRoleDto } from '../../dto/dto';
import { Public } from 'src/common/decorators/public.decorator';

// @ApiTags('roles')
// @ApiBearerAuth()
@UseGuards(PermissionGuard)
@Controller('roles')
export class RoleController {
  constructor(private readonly roleService: SystemRoleService) {}

  @Post()
  @Scope(ScopeType.GLOBAL)
  @RequirePermission(PermissionCode.ROLE_CREATE)
  @ApiOperation({ summary: 'Create a new role' })
  @ApiResponse({ status: 201, description: 'Role created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 409, description: 'Role code already exists' })
  async createRole(@Body() dto: CreateSystemRoleDto, @Req() req) {
    const grantedByUserId = req.user.id;
    return this.roleService.createRole(dto, grantedByUserId);
  }

  @Public()
  @Get()
  @Scope(ScopeType.GLOBAL)
  // @RequirePermission(PermissionCode.ROLE_VIEW)
  @ApiOperation({ summary: 'Get all roles' })
  @ApiQuery({ name: 'includeDeleted', required: false, type: Boolean })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  @ApiQuery({ name: 'isDefaultRole', required: false, type: Boolean })
  @ApiQuery({
    name: 'requiresYemeniVerification',
    required: false,
    type: Boolean,
  })
  async getAllRoles(
    @Query('includeDeleted') includeDeleted?: boolean,
    @Query('isActive') isActive?: boolean,
    @Query('isDefaultRole') isDefaultRole?: boolean,
    @Query('requiresYemeniVerification') requiresYemeniVerification?: boolean,
  ) {
    const filter = { isActive, isDefaultRole, requiresYemeniVerification };
    return this.roleService.getAllRoles(filter, includeDeleted);
  }

  @Get(':id')
  @Scope(ScopeType.GLOBAL)
  @RequirePermission(PermissionCode.ROLE_VIEW)
  @ApiOperation({ summary: 'Get role by ID' })
  @ApiParam({ name: 'id', type: String })
  @ApiQuery({ name: 'includeDeleted', required: false, type: Boolean })
  async getRoleById(
    @Param('id') id: string,
    @Query('includeDeleted') includeDeleted?: boolean,
  ) {
    return this.roleService.getRoleById(id, includeDeleted);
  }
}

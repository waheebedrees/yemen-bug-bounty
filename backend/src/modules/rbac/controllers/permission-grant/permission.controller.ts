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
import { PermissionService } from '../../services/permission/permission.service';
import { CreatePermissionDto } from '../../dto/dto';
import { Public } from 'src/common/decorators/public.decorator';

@ApiTags('permissions')
// @ApiBearerAuth()
@Controller('permissions')
// @UseGuards(PermissionGuard)
export class PermissionController {
  constructor(private readonly permissionService: PermissionService) {}

  @Post()
  @Public()
  // @Scope(ScopeType.GLOBAL)
  // @RequirePermission(PermissionCode.PERMISSION_CREATE)
  @ApiOperation({ summary: 'Create a new permission' })
  async createPermission(@Body() dto: CreatePermissionDto, @Req() req) {
    const grantedByUserId = '5fd5f52b-8411-47c8-8add-7353e4fa90e2';
    return this.permissionService.createPermission(dto, grantedByUserId);
  }

  @Get(':id')
  @Scope(ScopeType.GLOBAL)
  @RequirePermission(PermissionCode.PERMISSION_VIEW)
  @ApiOperation({ summary: 'Get permission by ID' })
  @ApiParam({ name: 'id', type: String })
  @ApiQuery({ name: 'includeDeleted', required: false, type: Boolean })
  async getPermissionById(
    @Param('id') id: string,
    @Query('includeDeleted') includeDeleted?: boolean,
  ) {
    return this.permissionService.getPermissionById(id, includeDeleted);
  }

  @Get('code/:code')
  @Scope(ScopeType.GLOBAL)
  @RequirePermission(PermissionCode.PERMISSION_VIEW)
  @ApiOperation({ summary: 'Get permission by code' })
  @ApiParam({ name: 'code', type: String })
  @ApiQuery({ name: 'includeDeleted', required: false, type: Boolean })
  async getPermissionByCode(
    @Param('code') code: string,
    @Query('includeDeleted') includeDeleted?: boolean,
  ) {
    return this.permissionService.getPermissionByCode(code, includeDeleted);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Scope(ScopeType.GLOBAL)
  @RequirePermission(PermissionCode.PERMISSION_DELETE)
  @ApiOperation({ summary: 'Soft delete permission' })
  @ApiParam({ name: 'id', type: String })
  async softDeletePermission(@Param('id') id: string, @Req() req) {
    const deletedByUserId = req.user.id;
    await this.permissionService.softDeletePermission(id, deletedByUserId);
  }

  // @Get()
  // @Scope(ScopeType.GLOBAL)
  // @RequirePermission(PermissionCode.PERMISSION_VIEW)
  // @ApiOperation({ summary: 'Get all permissions' })
  // @ApiQuery({ name: 'includeDeleted', required: false, type: Boolean })
  // @ApiQuery({ name: 'permissionCategory', required: false, type: String })
  // @ApiQuery({ name: 'riskLevel', required: false, enum: 'PermissionRiskLevel' })
  // @ApiQuery({ name: 'requiresYemeniApproval', required: false, type: Boolean })
  // @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  // async getAllPermissions(
  //   @Query('includeDeleted') includeDeleted?: boolean,
  //   @Query('permissionCategory') permissionCategory?: string,
  //   @Query('riskLevel') riskLevel?: string,
  //   @Query('requiresYemeniApproval') requiresYemeniApproval?: boolean,
  //   @Query('isActive') isActive?: boolean,
  // ) {
  //   const filter = { permissionCategory, riskLevel, requiresYemeniApproval, isActive };
  //   return this.permissionService.getAllPermissions(filter, includeDeleted);
  // }
}

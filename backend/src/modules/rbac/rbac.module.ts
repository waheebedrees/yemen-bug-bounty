// rbac.module.ts
import { Module, forwardRef } from '@nestjs/common';
import { SystemRoleService } from './services/system-role/system-role.service';
import { PermissionService } from './services/permission/permission.service';
import { RolePermissionService } from './services/role-permission/role-permission.service';
import { RoleAllowedScopeService } from './services/role-allowed-scope/role-allowed-scope.service';
import { UserRoleService } from './services/user-role/user-role.service';
import { UserPermissionService } from './services/user-permission/user-permission.service';
import { AuthorizationService } from './services/authorization/authorization.service';
import { ProgramAccessService } from './services/program-access/program-access.service';
import { RoleController } from './controllers/role/role.controller';
import { PermissionController } from './controllers/permission-grant/permission.controller';
import { RolePermissionController } from './controllers/permission-grant/role-permission.controller';
import { UserRoleController } from './controllers/permission-grant/user-role.controller';
import { UserPermissionController } from './controllers/permission-grant/user-permission.controller';
import { AuthorizationController } from './controllers/permission-grant/authorization.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  SystemRole,
  RoleAllowedScope,
  Permission,
  RolePermission,
  UserRole,
  UserPermission,
  ProgramAccess,
} from 'src/database/entities';
import { CacheModule } from '@nestjs/cache-manager';
import { ResourcePermissionService } from './services/resource-permission.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      SystemRole,
      RoleAllowedScope,
      Permission,
      RolePermission,
      UserRole,
      UserPermission,
      ProgramAccess,
    ]),

    CacheModule.register({
      ttl: 300, // seconds
      max: 100, // maximum number of items in cache
    }),
  ],
  providers: [
    SystemRoleService,
    PermissionService,
    RolePermissionService,
    RoleAllowedScopeService,
    UserRoleService,
        ResourcePermissionService,
    UserPermissionService,
    AuthorizationService,
    ProgramAccessService,
  ],
  controllers: [
    RoleController,
    PermissionController,
    RolePermissionController,
    UserRoleController,
    UserPermissionController,
    AuthorizationController,
  ],
  exports: [
    AuthorizationService,
    UserRoleService,
    UserPermissionService,
    SystemRoleService,
    PermissionService,
    RolePermissionService,
    RoleAllowedScopeService,
    ProgramAccessService,
    ResourcePermissionService
  ],
})
export class RbacModule {}

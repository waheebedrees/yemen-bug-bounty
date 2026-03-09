import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RoleService } from './role.service';
import { PermissionService } from './permission.service';
import { UserRoleService } from './user-role.service';
import { AuthorizationService } from './authorization.service';
import { RolesGuard } from './guards/roles.guard';
import { PermissionsGuard } from './guards/permissions.guard';
import { CombinedGuard } from './guards/combined.guard';
import {
  InstitutionMemberEntity,
  Permission,
  RolePermission,
  SystemRole,
  UserPermission,
  UserRole,
} from 'src/database/entities';

@Global()
@Module({
  imports: [
    TypeOrmModule.forFeature([
      SystemRole,
      Permission,
      InstitutionMemberEntity,
      RolePermission,
      UserRole,
      UserPermission,
    ]),
  ],
  providers: [
    RoleService,
    PermissionService,
    UserRoleService,
    AuthorizationService,
    RolesGuard,
    PermissionsGuard,
    CombinedGuard,
  ],
  exports: [
    RoleService,
    PermissionService,
    UserRoleService,
    AuthorizationService,
    RolesGuard,
    PermissionsGuard,
    CombinedGuard,
  ],
})
export class RbacModule {}

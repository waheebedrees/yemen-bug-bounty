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
  User,
  UserPermission,
  UserRole,
} from 'src/database/entities';
import { CacheModule } from '@nestjs/cache-manager';

@Global()
@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      SystemRole,
      Permission,
      InstitutionMemberEntity,
      RolePermission,
      UserRole,
      UserPermission,
    ]),
    CacheModule.register({
      ttl: 300, // seconds
      max: 100, // maximum number of items in cache
    }),
  ],
  providers: [
    RoleService,
    PermissionService,
    UserRoleService,
    AuthorizationService,
    RolesGuard,
    PermissionsGuard,
    CombinedGuard,
    CacheModule,
  ],
  exports: [
    CacheModule,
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

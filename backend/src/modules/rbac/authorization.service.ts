import { Injectable } from '@nestjs/common';
import { UserRoleService } from './user-role.service';
import { RbacScope } from 'src/common/interfaces/rbac-scope.interface';

@Injectable()
export class AuthorizationService {
  constructor(private userRoleService: UserRoleService) {}

  async canActivate(
    userId: string,
    requiredRoles?: string[],
    requiredPermissions?: string[],
    scope?: RbacScope,
    match: 'AND' | 'OR' = 'AND',
  ): Promise<boolean> {
    if (
      (!requiredRoles || requiredRoles.length === 0) &&
      (!requiredPermissions || requiredPermissions.length === 0)
    ) {
      return true;
    }

    const userRoles = await this.userRoleService.getUserRoles(userId, scope);
    const userRoleCodes = userRoles.map((ur) => ur.role.roleCode);

    let roleOk = true;
    if (requiredRoles && requiredRoles.length > 0) {
      if (match === 'AND') {
        roleOk = requiredRoles.every((r) => userRoleCodes.includes(r));
      } else {
        roleOk = requiredRoles.some((r) => userRoleCodes.includes(r));
      }
    }

    let permOk = true;
    if (requiredPermissions && requiredPermissions.length > 0) {
      if (match === 'AND') {
        permOk = await this.userRoleService.hasAllPermissions(
          userId,
          requiredPermissions,
          scope,
        );
      } else {
        permOk = await this.userRoleService.hasAnyPermission(
          userId,
          requiredPermissions,
          scope,
        );
      }
    }

    return roleOk && permOk;
  }
}

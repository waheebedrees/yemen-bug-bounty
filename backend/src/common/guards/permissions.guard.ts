import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthorizationService } from 'src/modules/rbac/services/authorization/authorization.service';
import { REQUIRED_PERMISSIONS } from '../decorators/require-permission.decorator';
import { ScopeType } from '../enums';
import { SCOPE_TYPE } from '../decorators/scope.decorator';
import { GLOBAL_SCOPE_SENTINEL } from '../constants';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private authService: AuthorizationService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // 1. Get required permissions from metadata
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      REQUIRED_PERMISSIONS,
      [context.getHandler(), context.getClass()],
    );

    // If no permissions required, allow access
    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    // 2. Get user from request (already attached by AuthGuard)
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new UnauthorizedException('User not authenticated');
    }

    // 3. Determine scope from metadata (or fallback to GLOBAL)
    const scopeMeta = this.reflector.get<{
      scopeType: ScopeType;
      scopeIdParam?: string;
    }>(SCOPE_TYPE, context.getHandler());

    let scopeType = scopeMeta?.scopeType ?? ScopeType.GLOBAL;
    let scopeId = GLOBAL_SCOPE_SENTINEL;

    if (scopeMeta?.scopeIdParam) {
      // Extract scope ID from request parameters
      scopeId = request.params[scopeMeta.scopeIdParam];
      if (!scopeId) {
        throw new ForbiddenException(
          `Scope ID parameter '${scopeMeta.scopeIdParam}' not found`,
        );
      }
    } else if (scopeType !== ScopeType.GLOBAL) {
      // If scope type is not GLOBAL but no parameter is provided, try to infer from route
      // This is a fallback – you can customize as needed
      if (request.params.institutionId) {
        scopeType = ScopeType.INSTITUTION;
        scopeId = request.params.institutionId;
      } else if (request.params.programId) {
        scopeType = ScopeType.PROGRAM;
        scopeId = request.params.programId;
      }
    }

    // 4. Check each required permission
    for (const permission of requiredPermissions) {
      const result = await this.authService.authorize(
        user.id,
        permission,
        scopeType,
        scopeId,
      );
      if (!result.allowed) {
        throw new ForbiddenException(
          `Missing required permission: ${permission}`,
        );
      }
    }

    return true;
  }
}

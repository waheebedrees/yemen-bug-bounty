import { Injectable, ForbiddenException } from '@nestjs/common';
import { AuthorizationService } from './authorization/authorization.service';
import { ScopeType } from '../../../common/enums';
import { GLOBAL_SCOPE_SENTINEL } from '../../../common/constants';

@Injectable()
export class ResourcePermissionService {
  constructor(private readonly authService: AuthorizationService) {}

  /**
   * Check if a user has permission to access a resource.
   * The user is allowed if:
   * - they have the `anyPermission` in the given scope, OR
   * - they are the resource owner AND have the `ownPermission` in the given scope.
   *
   * @param userId - ID of the user trying to access the resource.
   * @param resourceOwnerId - ID of the user who owns the resource.
   * @param anyPermission - Permission code that grants access regardless of ownership (e.g., 'institution:read:any').
   * @param ownPermission - Permission code that grants access only if the user is the owner.
   * @param scope - (Optional) Scope in which to check the permissions. Defaults to GLOBAL.
   * @param scopeId - (Optional) Scope ID, required if scope is not GLOBAL.
   */
  async checkResourcePermission(
    userId: string,
    resourceOwnerId: string,
    anyPermission: string,
    ownPermission: string,
    scope: ScopeType = ScopeType.GLOBAL,
    scopeId: string = GLOBAL_SCOPE_SENTINEL,
  ): Promise<boolean> {
    // First, check if the user has the "any" permission
    const anyResult = await this.authService.authorize(
      userId,
      anyPermission,
      scope,
      scopeId,
    );
    if (anyResult.allowed) {
      return true;
    }

    // If not, check if the user is the resource owner and has the "own" permission
    if (userId === resourceOwnerId) {
      const ownResult = await this.authService.authorize(
        userId,
        ownPermission,
        scope,
        scopeId,
      );
      if (ownResult.allowed) {
        return true;
      }
    }

    return false;
  }
}

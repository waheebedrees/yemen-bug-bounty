import {
  Injectable,
  ForbiddenException,
  UnauthorizedException,
  Inject,
  forwardRef,
  NotFoundException,
} from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, IsNull } from 'typeorm';

import { GLOBAL_SCOPE_SENTINEL } from 'src/common/constants';
import { ScopeType } from 'src/common/enums';
import { RoleAllowedScopeService } from '../role-allowed-scope/role-allowed-scope.service';
import {
  AuthorizationResult,
  EffectivePermission,
  IAuthorizationService,
} from '../../interfaces/authorization/authorization';
import {
  UserRole,
  UserPermission,
  SystemRole,
  Permission,
  RolePermission,
  User,
} from 'src/database/entities';
import { UserRoleService } from '../user-role/user-role.service';
import { RolePermissionService } from '../role-permission/role-permission.service';
import { UserPermissionService } from '../user-permission/user-permission.service';
import { SystemRoleService } from '../system-role/system-role.service';
import { PermissionService } from '../permission/permission.service';
import { AuthorizationContextDto } from '../../dto/dto';

@Injectable()
export class AuthorizationService implements IAuthorizationService {
  constructor(
    @Inject(forwardRef(() => UserRoleService))
    private readonly userRoleService: UserRoleService,
    @Inject(forwardRef(() => RolePermissionService))
    private readonly rolePermissionService: RolePermissionService,
    @Inject(forwardRef(() => UserPermissionService))
    private readonly userPermissionService: UserPermissionService,
    @Inject(forwardRef(() => SystemRoleService)) // Add forwardRef here
    private readonly systemRoleService: SystemRoleService,
    @Inject(forwardRef(() => PermissionService)) // Add forwardRef here
    private readonly permissionService: PermissionService,
    @Inject(forwardRef(() => RoleAllowedScopeService)) // Add forwardRef here
    private readonly roleAllowedScopeService: RoleAllowedScopeService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}
  // --------------------------------------------------------------------------
  // Core Permission Checks
  // --------------------------------------------------------------------------

  async checkPermission(
    userId: string,
    permissionCode: string,
    scopeType: ScopeType,
    scopeId: string,
    options?: { includeExpired?: boolean; ignoreCache?: boolean },
  ): Promise<boolean> {
    const result = await this.authorize(
      userId,
      permissionCode,
      scopeType,
      scopeId,
      options,
    );
    return result.allowed;
  }

  async authorize(
    userIdOrContext: string | AuthorizationContextDto,
    permissionCode?: string,
    scopeType?: ScopeType,
    scopeId?: string,
    options?: { includeExpired?: boolean; ignoreCache?: boolean },
  ): Promise<AuthorizationResult> {
    let userId: string;
    let sType: ScopeType;
    let sId: string;
    let permCode: string;

    if (typeof userIdOrContext === 'string') {
      userId = userIdOrContext;
      permCode = permissionCode!;
      sType = scopeType!;
      sId = scopeId!;
    } else {
      userId = userIdOrContext.userId;
      permCode = permissionCode!;
      sType = userIdOrContext.scopeType;
      sId = userIdOrContext.scopeId;
    }

    const permission =
      await this.permissionService.getPermissionByCode(permCode);
    if (!permission) {
      return { allowed: false, reason: 'Permission not found' };
    }

    const cacheKey = `auth:${userId}:${permCode}:${sType}:${sId}`;
    if (!options?.ignoreCache) {
      const cached = await this.cacheManager.get<AuthorizationResult>(cacheKey);
      if (cached) return cached;
    }

    // 1. Direct DENY
    const denyGrant = await this.userPermissionService.findOne(
      userId,
      permission.id,
      sType,
      sId,
      false,
    );
    if (denyGrant && !denyGrant.isAllow && denyGrant.isActive) {
      const result: AuthorizationResult = {
        allowed: false,
        reason: 'Explicitly denied by direct permission',
        source: { type: 'direct', id: denyGrant.id, permissionCode: permCode },
      };
      await this.cacheManager.set(cacheKey, result, 600);
      return result;
    }

    // 2. Direct ALLOW (highest precedence)
    const allowGrants = await this.userPermissionService.findMany({
      userId,
      permissionId: permission.id,
      scopeType: sType,
      scopeId: sId,
      isAllow: true,
      includeExpired: options?.includeExpired ?? false,
      includeDeleted: false,
    });
    if (allowGrants.length > 0) {
      const highest = allowGrants.reduce((max, g) =>
        g.precedence > max.precedence ? g : max,
      );
      const result: AuthorizationResult = {
        allowed: true,
        reason: 'Allowed by direct permission',
        source: { type: 'direct', id: highest.id, permissionCode: permCode },
      };
      await this.cacheManager.set(cacheKey, result, 600);
      return result;
    }

    // 3. Role‑based
    const userRoles = await this.userRoleService.findMany({
      userId,
      scopeType: sType,
      scopeId: sId,
      isActive: true,
      includeExpired: options?.includeExpired ?? false,
      includeDeleted: false,
    });
    for (const ur of userRoles) {
      const hasRolePerm = await this.rolePermissionService.roleHasPermission(
        ur.roleId,
        permCode,
        sType,
        sId,
      );
      if (hasRolePerm) {
        const result: AuthorizationResult = {
          allowed: true,
          reason: 'Allowed by role',
          source: {
            type: 'role',
            id: ur.roleId,
            roleCode: ur.role?.roleCode, // populated if relation loaded
            permissionCode: permCode,
          },
        };
        await this.cacheManager.set(cacheKey, result, 600);
        return result;
      }
    }

    const result: AuthorizationResult = {
      allowed: false,
      reason: 'No granting permission found',
    };
    await this.cacheManager.set(cacheKey, result, 600);
    return result;
  }

  async authorizeBatch(
    userId: string,
    permissionCodes: string[],
    scopeType: ScopeType,
    scopeId: string,
  ): Promise<Record<string, AuthorizationResult>> {
    const results: Record<string, AuthorizationResult> = {};
    await Promise.all(
      permissionCodes.map(async (code) => {
        results[code] = await this.authorize(userId, code, scopeType, scopeId);
      }),
    );
    return results;
  }

  // --------------------------------------------------------------------------
  // User Capability Introspection
  // --------------------------------------------------------------------------

  async getUserEffectivePermissions(
    userId: string,
    scopeType: ScopeType,
    scopeId: string,
    includeExpired = false,
  ): Promise<EffectivePermission[]> {
    // 1. Get all active user roles
    const userRoles = await this.userRoleService.findMany({
      userId,
      scopeType,
      scopeId,
      isActive: true,
      includeExpired,
      includeDeleted: false,
    });

    // 2. Collect role permissions – we need to know which role grants which permission
    const rolePermissionsMap = new Map<
      string,
      { permission: Permission; roleId: string; roleCode?: string }[]
    >();
    for (const ur of userRoles) {
      const perms = await this.rolePermissionService.getPermissionsForRole(
        ur.roleId,
        scopeType,
        scopeId,
        includeExpired,
      );
      for (const p of perms) {
        if (!rolePermissionsMap.has(p.id)) {
          rolePermissionsMap.set(p.id, []);
        }
        rolePermissionsMap.get(p.id)!.push({
          permission: p,
          roleId: ur.roleId,
          roleCode: ur.role?.roleCode,
        });
      }
    }

    // 3. Get direct grants
    const directGrants = await this.userPermissionService.findMany({
      userId,
      scopeType,
      scopeId,
      includeExpired,
      includeDeleted: false,
    });

    // 4. Build final effective permissions map
    const permMap = new Map<string, EffectivePermission>();

    // Helper to get permission object (from role or direct)
    const getPermission = async (
      permId: string,
    ): Promise<Permission | null> => {
      // First try from role map
      const roleEntries = rolePermissionsMap.get(permId);
      if (roleEntries && roleEntries.length > 0) {
        return roleEntries[0].permission;
      }
      // Otherwise fetch from DB
      return this.permissionService.getPermissionById(permId);
    };

    // Process role permissions first
    for (const [permId, entries] of rolePermissionsMap) {
      const perm = entries[0].permission; // all entries share same permission object
      const grantedVia = entries.map((e) => ({
        type: 'role' as const,
        roleId: e.roleId,
        roleCode: e.roleCode,
      }));
      permMap.set(permId, {
        permission: perm,
        grantedVia,
        isAllowed: true,
      });
    }

    // Process direct grants
    for (const grant of directGrants) {
      const perm = await getPermission(grant.permissionId);
      if (!perm) continue;

      if (!grant.isAllow) {
        // DENY: completely override
        permMap.set(grant.permissionId, {
          permission: perm,
          grantedVia: [
            {
              type: 'direct',
              precedence: grant.precedence,
              expiresAt: grant.expiresAt,
            },
          ],
          isAllowed: false,
        });
      } else {
        // ALLOW: add to grantedVia; if already exists, combine
        const existing = permMap.get(grant.permissionId);
        if (existing) {
          existing.grantedVia.push({
            type: 'direct',
            precedence: grant.precedence,
            expiresAt: grant.expiresAt,
          });
          // existing.isAllowed remains true unless overridden by DENY (already handled)
        } else {
          permMap.set(grant.permissionId, {
            permission: perm,
            grantedVia: [
              {
                type: 'direct',
                precedence: grant.precedence,
                expiresAt: grant.expiresAt,
              },
            ],
            isAllowed: true,
          });
        }
      }
    }

    return Array.from(permMap.values());
  }

  async getUserRoles(
    userId: string,
    scopeType: ScopeType,
    scopeId: string,
    includePending = false,
  ): Promise<UserRole[]> {
    return this.userRoleService.getUserRoles(
      userId,
      scopeType,
      scopeId,
      includePending,
    );
  }

  async getUserDirectPermissions(
    userId: string,
    scopeType: ScopeType,
    scopeId: string,
  ): Promise<UserPermission[]> {
    return this.userPermissionService.findMany({
      userId,
      scopeType,
      scopeId,
      includeExpired: false,
      includeDeleted: false,
    });
  }

  async userHasScopeType(
    userId: string,
    scopeType: ScopeType,
  ): Promise<boolean> {
    const assignments = await this.userRoleService.findMany({
      userId,
      scopeType,
      isActive: true,
      includeExpired: false,
      includeDeleted: false,
    });
    return assignments.length > 0;
  }

  async getUserAccessibleScopes(
    userId: string,
    scopeType?: ScopeType,
  ): Promise<string[]> {
    const filter: any = { userId, isActive: true, includeExpired: false };
    if (scopeType) filter.scopeType = scopeType;
    const assignments = await this.userRoleService.findMany(filter);
    const scopeIds = assignments.map((a) => a.scopeId);
    return [...new Set(scopeIds)];
  }

  async validateScopeAccess(
    userId: string,
    scopeType: ScopeType,
    scopeId: string,
  ): Promise<void> {
    const hasAccess = await this.userRoleService.findMany({
      userId,
      scopeType,
      scopeId,
      isActive: true,
      includeExpired: false,
      includeDeleted: false,
    });
    if (hasAccess.length === 0) {
      throw new UnauthorizedException(
        `User does not have access to scope ${scopeType}:${scopeId}`,
      );
    }
  }

  // --------------------------------------------------------------------------
  // Delegation & Management Capabilities
  // --------------------------------------------------------------------------

  async canAssignRole(
    granterId: string,
    targetRoleId: string,
    scopeType: ScopeType,
    scopeId: string,
  ): Promise<boolean> {
    const auth = await this.authorize(
      granterId,
      'role:assign',
      scopeType,
      scopeId,
    );
    if (!auth.allowed) return false;

    const anyAuth = await this.authorize(
      granterId,
      'role:assign-any',
      scopeType,
      scopeId,
    );
    if (anyAuth.allowed) return true;

    const targetRole = await this.systemRoleService.getRoleById(targetRoleId);
    if (!targetRole) return false;

    const granterRoles = await this.userRoleService.findMany({
      userId: granterId,
      scopeType,
      scopeId,
      isActive: true,
      includeExpired: false,
      includeDeleted: false,
    });
    if (granterRoles.length === 0) return false;

    const roles = await this.systemRoleService.getAllRoles({ isActive: true });
    const granterRoleIds = granterRoles.map((r) => r.roleId);
    const granterHighestPrecedence = Math.min(
      ...roles
        .filter((r) => granterRoleIds.includes(r.id))
        .map((r) => r.precedenceLevel),
    );
    return targetRole.precedenceLevel > granterHighestPrecedence;
  }

  async getAssignableRoles(
    userId: string,
    scopeType: ScopeType,
    scopeId: string,
  ): Promise<SystemRole[]> {
    const allowedRoles =
      await this.roleAllowedScopeService.getRolesByAllowedScope(scopeType);
    const assignable: SystemRole[] = [];
    for (const role of allowedRoles) {
      if (await this.canAssignRole(userId, role.id, scopeType, scopeId)) {
        assignable.push(role);
      }
    }
    return assignable;
  }

  async canGrantPermission(
    granterId: string,
    permissionCode: string,
    scopeType: ScopeType,
    scopeId: string,
  ): Promise<boolean> {
    const auth = await this.authorize(
      granterId,
      'permission:grant',
      scopeType,
      scopeId,
    );
    if (!auth.allowed) return false;
    return true;
  }

  async getGrantablePermissions(
    userId: string,
    scopeType: ScopeType,
    scopeId: string,
  ): Promise<Permission[]> {
    const canGrantAny = await this.authorize(
      userId,
      'permission:grant-any',
      scopeType,
      scopeId,
    );
    if (canGrantAny.allowed) {
      return this.permissionService.getAllPermissions({ isActive: true });
    }
    const effective = await this.getUserEffectivePermissions(
      userId,
      scopeType,
      scopeId,
    );
    return effective.filter((p) => p.isAllowed).map((p) => p.permission);
  }

  // --------------------------------------------------------------------------
  // Role & Permission Introspection (for admins)
  // --------------------------------------------------------------------------

  async getRolePermissions(
    roleId: string,
    scopeType: ScopeType,
    scopeId: string,
  ): Promise<RolePermission[]> {
    return this.rolePermissionService.findMany({
      roleId,
      scopeType,
      scopeId,
      includeExpired: false,
      includeInactive: false,
      includeDeleted: false,
    });
  }

  async getUsersWithRole(
    roleId: string,
    scopeType: ScopeType,
    scopeId: string,
    includeInactive = false,
  ): Promise<any[]> {
    return this.userRoleService.getUsersByRole(
      roleId,
      scopeType,
      scopeId,
      includeInactive,
    );
  }

  async getRolesAllowedInScope(scopeType: ScopeType): Promise<SystemRole[]> {
    return this.roleAllowedScopeService.getRolesByAllowedScope(scopeType);
  }

  // --------------------------------------------------------------------------
  // Approval Workflow
  // --------------------------------------------------------------------------

  async getPendingRoleApprovals(
    approverId: string,
    scopeType?: ScopeType,
    scopeId?: string,
  ): Promise<UserRole[]> {
    const pending = await this.userRoleService.getPendingApprovals(
      scopeType,
      scopeId,
    );
    const authorized: UserRole[] = [];
    for (const p of pending) {
      const auth = await this.authorize(
        approverId,
        'user-role:approve',
        p.scopeType,
        p.scopeId,
      );
      if (auth.allowed) authorized.push(p);
    }
    return authorized;
  }

  async getPendingYemeniApprovals(
    approverId: string,
    scopeType?: ScopeType,
    scopeId?: string,
  ): Promise<UserRole[]> {
    const pending = await this.userRoleService.getPendingYemeniApprovals(
      scopeType,
      scopeId,
    );
    const authorized: UserRole[] = [];
    for (const p of pending) {
      const auth = await this.authorize(
        approverId,
        'user-role:yemeni-approve',
        p.scopeType,
        p.scopeId,
      );
      if (auth.allowed) authorized.push(p);
    }
    return authorized;
  }

  async approveRoleAssignment(
    assignmentId: string,
    approverId: string,
    notes?: string,
  ): Promise<UserRole> {
    // Assuming UserRoleService has a method findOneById (needs to be implemented)
    const assignment = await this.userRoleService.findOneById(assignmentId);
    if (!assignment) throw new NotFoundException('Assignment not found');

    const auth = await this.authorize(
      approverId,
      'user-role:approve',
      assignment.scopeType,
      assignment.scopeId,
    );
    if (!auth.allowed)
      throw new ForbiddenException('Not authorized to approve this assignment');

    return this.userRoleService.approveUserRole(assignmentId, {
      approvedByUserId: approverId,
      approvalNotes: notes,
    });
  }

  async yemeniApproveRoleAssignment(
    assignmentId: string,
    yemeniApproverId: string,
  ): Promise<UserRole> {
    const assignment = await this.userRoleService.findOneById(assignmentId);
    if (!assignment) throw new NotFoundException('Assignment not found');

    const auth = await this.authorize(
      yemeniApproverId,
      'user-role:yemeni-approve',
      assignment.scopeType,
      assignment.scopeId,
    );
    if (!auth.allowed)
      throw new ForbiddenException('Not authorized to provide Yemeni approval');

    return this.userRoleService.yemeniApproveUserRole(assignmentId, {
      yemeniApprovedByUserId: yemeniApproverId,
    });
  }

  // --------------------------------------------------------------------------
  // Cache Management
  // --------------------------------------------------------------------------

  async invalidateUserCache(userId: string): Promise<void> {
    // TODO: Implement cache invalidation (e.g., emit event or delete keys by pattern)
    // For now, this is a no-op.
  }
}

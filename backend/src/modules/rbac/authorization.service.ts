import { UserRoleService } from './user-role.service';

import { Injectable, Inject, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, IsNull } from 'typeorm';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from '@nestjs/cache-manager';
import { UserRole } from 'src/database/entities';
import { RbacScope } from 'src/common/interfaces/rbac-scope.interface';
import { User } from 'src/database/entities';
import { Permission } from 'src/database/entities';
import { RolePermission } from 'src/database/entities';
import { SystemRole } from 'src/database/entities';
import { INSTITUTION_PERMISSION_MAP } from '../../common/enums/institution-permission-map';
import { InstitutionMemberEntity } from 'src/database/entities';
import { UserPermission } from 'src/database/entities';
import { ScopeType } from 'src/common/enums';

@Injectable()
export class AuthorizationService {
  private readonly logger = new Logger(AuthorizationService.name);
  private readonly CACHE_TTL = 300; // 5 minutes

  constructor(
    @InjectRepository(UserRole)
    private userRoleRepo: Repository<UserRole>,
    @InjectRepository(RolePermission)
    private rolePermissionRepo: Repository<RolePermission>,
    @InjectRepository(InstitutionMemberEntity)
    private institutionMemberRepo: Repository<InstitutionMemberEntity>,
    @InjectRepository(SystemRole)
    private systemRoleRepo: Repository<SystemRole>,
    @InjectRepository(Permission)
    private permissionRepo: Repository<Permission>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectRepository(UserPermission) // NEW
    private userPermissionRepo: Repository<UserPermission>,
    @Inject(CACHE_MANAGER)
    private cacheManager: Cache,

    private userRoleService: UserRoleService,
  ) {}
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

  private getCacheKey(userId: string, scope: RbacScope): string {
    const scopePart =
      scope.type === ScopeType.GLOBAL
        ? ScopeType.GLOBAL
        : `${scope.type}:${scope.id}`;
    return `rbac:${userId}:${scopePart}`;
  }

  async getUserPermissions(userId: string, scope: RbacScope) {
    const cacheKey = this.getCacheKey(userId, scope);
    const cached = await this.cacheManager.get<string[]>(cacheKey);
    if (cached) return cached;
    const permissions = await this.fetchUserPermissions(userId, scope);
    await this.cacheManager.set(cacheKey, permissions, this.CACHE_TTL);
    return permissions;
  }

  /**
   * Fetch permissions from database (called when cache misses).
   */
  private async fetchUserPermissions(userId: string, scope: RbacScope) {
    const permissionSet = new Set<string>();
    let where: any = { userId };
    if (scope.type === ScopeType.GLOBAL) {
      where = { ...where, scopeType: ScopeType.GLOBAL, scopeId: IsNull() };
    } else {
      where = { ...where, scopeType: scope.type, scopeId: scope.id };
    }
    const userRoles = await this.userRoleRepo.find({
      where: where,
      relations: ['role'],
    });

    console.log('userRoles found:', userRoles.length);

    if (userRoles.length > 0) {
      const roleIds = userRoles.map((ur) => ur.roleId);
      console.log('roleIds:', roleIds);

      const rolePermissions = await this.rolePermissionRepo.find({
        where: {
          roleId: In(roleIds),
          isActive: true,
        },
      });
      console.log('rolePermissions found:', rolePermissions.length);
      console.log('rolePermissions found:', rolePermissions);

      if (rolePermissions.length > 0) {
        const permissionIds = rolePermissions.map((rp) => rp.permissionId);
        const permissions = await this.permissionRepo.find({
          where: { id: In(permissionIds) },
        });
        const permissionMap = new Map(
          permissions.map((p) => [p.id, p.permissionCode]),
        );

        rolePermissions.forEach((rp) => {
          const code = permissionMap.get(rp.permissionId);
          if (code) permissionSet.add(code);
        });
      }
    }

    // 2. Institution member flags (only if scope is 'institution')
    if (scope.type === ScopeType.INSTITUTION && scope.id) {
      const membership = await this.institutionMemberRepo.findOne({
        where: { userId, institutionId: scope.id },
      });

      if (membership) {
        // Map each boolean flag to a permission code
        for (const [permCode, field] of Object.entries(
          INSTITUTION_PERMISSION_MAP,
        )) {
          if (membership[field] === true) {
            permissionSet.add(permCode);
          }
        }
      }
    }

    const directPermissions = this.getDirectUserPermission(userId, scope);

    for (const perm in directPermissions) {
      permissionSet.add(perm);
    }

    console.log('Final permissions:', Array.from(permissionSet));

    return Array.from(permissionSet);
  }

  async getDirectUserPermission(userId: string, scope: RbacScope) {
    const permissionSet = new Set<string>();
    const directPermissions = await this.userPermissionRepo.find({
      where: [
        // Global scope permissions
        { userId, scopeType: ScopeType.GLOBAL, scopeId: IsNull() },
        // Specific scope permissions matching the given scope
        { userId, scopeType: scope.type, scopeId: scope.id },
      ],
      relations: ['permission'],
    });

    // Process: first add all allows, then remove any denies.
    // This ensures denies override any previous allows.
    for (const dp of directPermissions) {
      // Skip expired permissions
      if (dp.expiresAt && dp.expiresAt < new Date()) {
        continue;
      }

      if (!dp.isDeny) {
        // Allow: add permission code
        if (dp.permission?.permissionCode) {
          permissionSet.add(dp.permission.permissionCode);
        }
      }
    }
    for (const dp of directPermissions) {
      if (dp.expiresAt && dp.expiresAt < new Date()) continue;
      if (dp.isDeny && dp.permission?.permissionCode) {
        permissionSet.delete(dp.permission.permissionCode);
      }
    }

    return permissionSet;
  }

  async getUserRoles(userId: string, scope?: RbacScope): Promise<SystemRole[]> {
    // Build query for user roles
    const where: any = { userId, isActive: true };
    if (scope) {
      where.scopeType = scope.type;
      where.scopeId = scope.type === ScopeType.GLOBAL ? IsNull() : scope.id;
    }

    const userRoles = await this.userRoleRepo.find({ where });
    if (userRoles.length === 0) return [];

    // Collect unique role IDs
    const roleIds = userRoles.map((ur) => ur.roleId);

    // Fetch the actual SystemRole entities
    const roles = await this.systemRoleRepo.find({
      where: { id: In(roleIds) },
    });

    return roles;
  }

  async getAllPermissionsForRole(roleCode: string): Promise<Permission[]> {
    // 1. Find the role
    const role = await this.systemRoleRepo.findOne({
      where: { roleCode: roleCode },
    });
    if (!role) {
      this.logger.warn(`Role with code ${roleCode} not found`);
      return [];
    }

    // 2. Fetch all active role-permission associations for this role (global scope)
    const rolePermissions = await this.rolePermissionRepo.find({
      where: {
        roleId: role.id,
        scopeType: ScopeType.GLOBAL,
        scopeId: IsNull(),
        isActive: true,
      },
    });

    if (rolePermissions.length === 0) return [];

    // 3. Collect unique permission IDs
    const permissionIds = rolePermissions.map((rp) => rp.permissionId);

    // 4. Fetch the actual Permission entities
    const permissions = await this.permissionRepo.find({
      where: { id: In(permissionIds) },
    });

    return permissions;
  }

  /**
   * Check if a user has a specific permission in the given scope.
   * Optionally verify clearance level.
   */
  async hasPermission(
    userId: string,
    permissionCode: string,
    scope: RbacScope,
    options?: { checkClearance?: boolean },
  ): Promise<boolean> {
    const permissions = await this.getUserPermissions(userId, scope);
    if (!permissions.includes(permissionCode)) return false;

    // Optional clearance check
    if (options?.checkClearance) {
      const user = await this.userRepo.findOne({ where: { id: userId } });
      if (!user) return false;

      const permission = await this.permissionRepo.findOne({
        where: { permissionCode: permissionCode },
      });
      if (!permission) return false;

      // if (user.securityClearanceLevel < permission.minimumClearanceLevel) {
      //   return false;
      // }
    }

    return true;
  }

  async hasRole(
    userId: string,
    roleCode: string,
    scope?: RbacScope,
  ): Promise<boolean> {
    const role = await this.systemRoleRepo.findOne({
      where: { roleCode: roleCode },
    });
    if (!role) return false;

    const where: any = {
      userId,
      roleId: role.id,
      isActive: true,
    };
    if (scope) {
      where.scopeType = scope.type;
      where.scopeId = scope.type === ScopeType.GLOBAL ? IsNull() : scope.id;
    }
    const count = await this.userRoleRepo.count({ where });
    return count > 0;
  }

  /**
   * Assign a role to a user within a scope.
   * roleCode is the unique code of the SystemRole.
   */
  async assignRoleToUser(
    userId: string,
    roleCode: string,
    scope: RbacScope,
    assignedBy?: string | null,
  ): Promise<void> {
    const role = await this.systemRoleRepo.findOne({
      where: { roleCode: roleCode },
    });
    if (!role) throw new Error(`Role ${roleCode} not found`);

    // Build the where clause – use null for global scopeId
    const where: any = {
      userId,
      roleId: role.id,
      scopeType: scope.type,
      isActive: true,
    };
    if (scope.type === ScopeType.GLOBAL) {
      where.scopeId = IsNull(); // use TypeORM's IsNull() for query
    } else {
      where.scopeId = scope.id;
    }

    const existing = await this.userRoleRepo.findOne({ where });

    if (existing) {
      // Reactivate if needed
      if (!existing.isActive) {
        existing.isActive = true;
        existing.assignedAt = new Date();
        // existing.assignedByUserId = assignedBy ?? null;
        await this.userRoleRepo.save(existing);
      }
      // Even if already active, we might still need to refresh cache
      await this.clearUserCache(userId, scope);
      return;
    }

    // Create new assignment – use null for nullable columns
    // const userRole = this.userRoleRepo.create({
    //   userId,
    //   roleId: role.id,
    //   scopeType: scope.type,
    //   scopeId: scope.type === ScopeType.GLOBAL ? ScopeType.GLOBAL : scope.id,
    //   assignedByUserId: assignedBy,

    //   assignedAt: new Date(),
    //   isActive: true,
    // });
    // await this.userRoleRepo.save(userRole);

    // Invalidate cache
    await this.clearUserCache(userId, scope);
  }

  async assignDefaultRolesToUser(
    userId: string,
    scope: RbacScope,
    assignedBy?: string | null,
  ): Promise<void> {
    const defaultRoles = await this.systemRoleRepo.find({
      where: { isDefaultRole: true },
    });
    for (const role of defaultRoles) {
      await this.assignRoleToUser(userId, role.roleCode, scope, assignedBy);
    }
  }

  async grantPermissionToUser(
    userId: string,
    permissionCode: string,
    scope: RbacScope,
    grantedBy?: string,
    grantReason?: string,
    expiresAt?: Date,
  ): Promise<void> {
    const permission = await this.permissionRepo.findOne({
      where: { permissionCode: permissionCode },
    });
    if (!permission) throw new Error(`Permission ${permissionCode} not found`);

    // Check if there's an existing active grant for the same scope
    const existing = await this.userPermissionRepo.findOne({
      where: {
        userId,
        permissionId: permission.id,
        scopeType: scope.type,
        scopeId: scope.type === ScopeType.GLOBAL ? IsNull() : scope.id,
        isDeny: false,
      },
    });

    if (existing) {
      // Update expiration or reactivate
      existing.expiresAt = expiresAt ?? existing.expiresAt;
      existing.grantedByUserId = grantedBy ?? existing.grantedByUserId;
      existing.grantReason = grantReason ?? existing.grantReason;
      await this.userPermissionRepo.save(existing);
    } else {
      const userPerm = this.userPermissionRepo.create({
        userId,
        permissionId: permission.id,
        scopeType: scope.type,
        scopeId: scope.type === ScopeType.GLOBAL ? null : scope.id,
        grantedByUserId: grantedBy,
        grantReason,
        expiresAt,
        isDeny: false,
      });
      await this.userPermissionRepo.save(userPerm);
    }

    // Invalidate cache
    await this.clearUserCache(userId, scope);
  }

  async denyPermissionToUser(
    userId: string,
    permissionCode: string,
    scope: RbacScope,
    grantedBy?: string,
    grantReason?: string,
    expiresAt?: Date,
  ): Promise<void> {
    const permission = await this.permissionRepo.findOne({
      where: { permissionCode: permissionCode },
    });
    if (!permission) throw new Error(`Permission ${permissionCode} not found`);

    // Check for existing deny record
    const existing = await this.userPermissionRepo.findOne({
      where: {
        userId,
        permissionId: permission.id,
        scopeType: scope.type,
        scopeId: scope.type === ScopeType.GLOBAL ? IsNull() : scope.id,
        isDeny: true,
      },
    });

    if (existing) {
      existing.expiresAt = expiresAt ?? existing.expiresAt;
      existing.grantedByUserId = grantedBy ?? existing.grantedByUserId;
      existing.grantReason = grantReason ?? existing.grantReason;
      await this.userPermissionRepo.save(existing);
    } else {
      const userPerm = this.userPermissionRepo.create({
        userId,
        permissionId: permission.id,
        scopeType: scope.type,
        scopeId: scope.type === ScopeType.GLOBAL ? null : scope.id,
        grantedByUserId: grantedBy,
        grantReason,
        expiresAt,
        isDeny: true,
      });
      await this.userPermissionRepo.save(userPerm);
    }
    await this.clearUserCache(userId, scope);
  }

  async revokePermissionFromUser(
    userId: string,
    permissionCode: string,
    scope: RbacScope,
    isDeny?: boolean, // if true, revoke deny; else revoke grant
  ): Promise<void> {
    const permission = await this.permissionRepo.findOne({
      where: { permissionCode: permissionCode },
    });
    if (!permission) throw new Error(`Permission ${permissionCode} not found`);

    const where: any = {
      userId,
      permissionId: permission.id,
      scopeType: scope.type,
      scopeId: scope.type === ScopeType.GLOBAL ? null : scope.id,
    };
    if (isDeny !== undefined) where.isDeny = isDeny;

    await this.userPermissionRepo.delete(where);
    await this.clearUserCache(userId, scope);
  }

  async clearUserCache(userId: string, scope?: RbacScope): Promise<void> {
    if (scope) {
      const key = this.getCacheKey(userId, scope);
      await this.cacheManager.del(key);
    } else {
      // Clear all keys for this user (pattern deletion not supported by all cache stores)
      // Alternative: store user's keys and iterate, but for simplicity we can skip.
      this.logger.warn(
        'Clearing all scopes for a user is not implemented; use specific scope.',
      );
    }
  }
}

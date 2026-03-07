import { Injectable, Inject, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Repository,
  In,
  LessThanOrEqual,
  MoreThanOrEqual,
  IsNull,
} from 'typeorm';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from '@nestjs/cache-manager';

import { RoleService } from './role.service';
import { RbacScope } from 'src/common/interfaces/rbac-scope.interface';
import { UserRoleService } from './user-role.service';
import { PermissionService } from './permission.service';
import { Permission, SystemRole, User, UserRole } from 'src/database/entities';
import { UserPermissionService } from './user-permission.service';

export class RBACService {
  private readonly logger = new Logger(RBACService.name);
  private readonly CACHE_TTL = 300; // 5 minutes

  constructor(
    @Inject(CACHE_MANAGER)
    private cacheManager: Cache,

    @InjectRepository(User)
    private userRepo: Repository<User>,
    private roleService: RoleService,
    private userRoleService: UserRoleService,
    private permissionService: PermissionService,
    private userPermissionService: UserPermissionService,
  ) {}

  private getCacheKey(userId: string, scope: RbacScope): string {
    const scopePart =
      scope.type === 'GLOBAL' ? 'GLOBAL' : `${scope.type}:${scope.id}`;
    return `rbac:${userId}:${scopePart}`;
  }

  async getAllPermissionsForRole(roleCode: string): Promise<Permission[]> {
    const role = await this.roleService.findRoleByCode(roleCode);
    if (!role) {
      this.logger.warn(`Role with code ${roleCode} not found`);
      return [];
    }

    const rolePermissions = await this.userRoleService.getActiveRolePermission(
      role.id,
    );
    if (rolePermissions.length === 0) return [];

    const permissionIds = rolePermissions.map((rp) => rp.permissionId);
    const permissions = await this.permissionService.find({
      id: In(permissionIds),
    });
    return permissions;
  }

  async hasRole(
    userId: string,
    roleCode: string,
    scope?: RbacScope,
  ): Promise<boolean> {
    const role = await this.roleService.findRoleByCode(roleCode);
    if (!role) return false;
    const where: any = {
      userId,
      roleId: role.id,
      isActive: true,
    };
    if (scope) {
      where.scopeType = scope.type;
      where.scopeId = scope.type === 'GLOBAL' ? IsNull() : scope.id;
    }
    const count = await this.userRoleService.count({ where });
    return count > 0;
  }

  async assignDefaultRolesToUser(
    userId: string,
    scope: RbacScope,
    assignedBy?: string | null,
  ): Promise<void> {
    const defaultRoles = await this.roleService.getDefaultRole();
    for (const role of defaultRoles) {
      await this.userRoleService.assignRole({
        roleId: role.id,
        userId: userId,
        assignedByUserId: assignedBy ?? null,
        scopeId: scope.id,
        scopeType: scope.type,
      });
    }
  }

  async getUserRoles(userId: string, scope?: RbacScope): Promise<UserRole[]> {
    return await this.userRoleService.getUserRoles(userId, scope);
  }

  async getUserSystemRoles(
    userId: string,
    scope?: RbacScope,
  ): Promise<SystemRole[]> {
    return await this.userRoleService.getUserSystemRoles(userId, scope);
  }

  async getDirectUserPermission(userId: string, scope: RbacScope) {
    return await this.userPermissionService.getDirectUserPermission(
      userId,
      scope,
    );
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

import {
  Injectable,
  ConflictException,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  Inject,
  forwardRef,
  Logger,
} from '@nestjs/common';

import { getRepositoryToken, InjectRepository } from '@nestjs/typeorm';
import { Repository, In, IsNull } from 'typeorm';
import { GLOBAL_SCOPE_SENTINEL } from 'src/common/constants';
import { AuthorizationService } from '../authorization/authorization.service';
import { ScopeType } from 'src/common/enums';
import {
  Permission,
  RolePermission,
  UserPermission,
  UserRole,
} from 'src/database/entities';
import { UserPermissionFilterDto, GrantUserPermissionDto } from '../../dto/dto';

import { IUserPermissionService } from '../../interfaces/authorization/authorization';
import { UserRoleService } from '../user-role/user-role.service';
import { RolePermissionService } from '../role-permission/role-permission.service';
@Injectable()
export class UserPermissionService implements IUserPermissionService {
  private readonly logger = new Logger(UserPermissionService.name);

  constructor(
    @InjectRepository(UserPermission)
    private readonly userPermissionRepo: Repository<UserPermission>,
    @InjectRepository(Permission)
    private readonly permissionRepo: Repository<Permission>,
    @InjectRepository(UserRole)
    private readonly userRoleRepo: Repository<UserRole>,
    @InjectRepository(RolePermission)
    private readonly rolePermissionRepo: Repository<RolePermission>,
    @Inject(forwardRef(() => AuthorizationService))
    private readonly authorizationService: AuthorizationService,
    private readonly userRoleService: UserRoleService,
    private readonly rolePermissionService: RolePermissionService,
  ) {}

  /**
   * Grants a direct permission to a user.
   */
  async grantPermissionToUser(
    dto: GrantUserPermissionDto,
    grantedByUserId?: string | null,
  ): Promise<UserPermission> {
    // 1. Normalize scope
    const scopeType = dto.scopeType ?? ScopeType.GLOBAL;
    const scopeId =
      scopeType === ScopeType.GLOBAL ? GLOBAL_SCOPE_SENTINEL : dto.scopeId!;

    // 2. Authorization: check 'user-permission:grant' permission in the target scope
    if (grantedByUserId) {
      const authResult = await this.authorizationService.authorize(
        grantedByUserId,
        'user-permission:grant',
        scopeType,
        scopeId,
      );
      if (!authResult.allowed) {
        throw new ForbiddenException(
          'You do not have permission to grant direct permissions in this scope',
        );
      }
    }

    // 3. Validate that the permission exists and is active
    const permission = await this.permissionRepo.findOne({
      where: { id: dto.permissionId, isActive: true },
    });
    if (!permission) {
      throw new NotFoundException(
        `Permission with id ${dto.permissionId} not found or inactive`,
      );
    }

    // 4. Check for existing grant (including soft‑deleted)
    const existing = await this.userPermissionRepo.findOne({
      where: {
        userId: dto.userId,
        permissionId: dto.permissionId,
        scopeType,
        scopeId,
      },
      withDeleted: true,
    });
    if (existing) {
      if (existing.deletedAt) {
        // Could potentially restore, but for simplicity throw conflict
        throw new ConflictException(
          'This user already had this permission grant (soft‑deleted). Restore it instead.',
        );
      } else {
        throw new ConflictException('User already has this permission grant');
      }
    }

    // 5. Create and save
    const grant = this.userPermissionRepo.create({
      ...dto,
      scopeType,
      scopeId,
      isAllow: dto.isAllow ?? true,
      precedence: dto.precedence ?? 100,
      expiresAt: dto.expiresAt ?? null,
      grantReason: dto.grantReason ?? null,
      isActive: dto.isActive ?? true,
      grantedByUserId: grantedByUserId,
    });
    return this.userPermissionRepo.save(grant);
  }

  /**
   * Revokes a direct permission grant (soft delete).
   */
  async revokePermissionFromUser(
    userId: string,
    permissionId: string,
    scopeType: ScopeType,
    scopeId: string,
    revokedByUserId?: string | null,
  ): Promise<void> {
    const grant = await this.userPermissionRepo.findOne({
      where: { userId, permissionId, scopeType, scopeId },
    });
    if (!grant) {
      throw new NotFoundException('User permission grant not found');
    }

    if (revokedByUserId) {
      const authResult = await this.authorizationService.authorize(
        revokedByUserId,
        'user-permission:revoke',
        grant.scopeType,
        grant.scopeId,
      );
      if (!authResult.allowed) {
        throw new ForbiddenException(
          'You do not have permission to revoke this direct permission',
        );
      }
    }

    await this.userPermissionRepo.softDelete(grant.id);
    // Optionally update revokedBy if column exists
  }

  /**
   * Permanently deletes a user permission grant.
   */
  async hardDeleteUserPermission(
    id: string,
    deletedByUserId?: string | null,
  ): Promise<void> {
    const grant = await this.userPermissionRepo.findOne({
      where: { id },
      withDeleted: true,
    });
    if (!grant) {
      throw new NotFoundException('User permission grant not found');
    }

    if (deletedByUserId) {
      const authResult = await this.authorizationService.authorize(
        deletedByUserId,
        'user-permission:hard-delete',
        grant.scopeType,
        grant.scopeId,
      );
      if (!authResult.allowed) {
        throw new ForbiddenException(
          'You do not have permission to permanently delete this grant',
        );
      }
    }

    await this.userPermissionRepo.remove(grant);
  }

  /**
   * Updates an existing user permission grant.
   */
  async updateUserPermission(
    id: string,
    dto: Partial<{
      isAllow: boolean;
      precedence: number;
      expiresAt: Date | null;
      isActive: boolean;
      grantReason: string | null;
    }>,
    updatedByUserId?: string | null,
  ): Promise<UserPermission> {
    const grant = await this.userPermissionRepo.findOne({ where: { id } });
    if (!grant) {
      throw new NotFoundException('User permission grant not found');
    }

    if (updatedByUserId) {
      const authResult = await this.authorizationService.authorize(
        updatedByUserId,
        'user-permission:update',
        grant.scopeType,
        grant.scopeId,
      );
      if (!authResult.allowed) {
        throw new ForbiddenException(
          'You do not have permission to update this grant',
        );
      }
    }

    Object.assign(grant, dto);
    // grant.updatedBy = updatedByUserId;
    return this.userPermissionRepo.save(grant);
  }

  /**
   * Finds a user permission grant by its composite key.
   */
  async findOne(
    userId: string,
    permissionId: string,
    scopeType: ScopeType,
    scopeId: string,
    includeDeleted = false,
  ): Promise<UserPermission | null> {
    const query = this.userPermissionRepo
      .createQueryBuilder('up')
      .where('up.userId = :userId', { userId })
      .andWhere('up.permissionId = :permissionId', { permissionId })
      .andWhere('up.scopeType = :scopeType', { scopeType })
      .andWhere('up.scopeId = :scopeId', { scopeId });
    if (!includeDeleted) {
      query.andWhere('up.deletedAt IS NULL');
    }
    return query.getOne();
  }

  /**
   * Finds many user permission grants matching the filter.
   */
  async findMany(filter: UserPermissionFilterDto): Promise<UserPermission[]> {
    const query = this.userPermissionRepo.createQueryBuilder('up');
    if (filter.userId) {
      query.andWhere('up.userId = :userId', { userId: filter.userId });
    }
    if (filter.permissionId) {
      query.andWhere('up.permissionId = :permissionId', {
        permissionId: filter.permissionId,
      });
    }
    if (filter.scopeType) {
      query.andWhere('up.scopeType = :scopeType', {
        scopeType: filter.scopeType,
      });
    }
    if (filter.scopeId) {
      query.andWhere('up.scopeId = :scopeId', { scopeId: filter.scopeId });
    }
    if (filter.isAllow !== undefined) {
      query.andWhere('up.isAllow = :isAllow', { isAllow: filter.isAllow });
    }
    if (filter.isActive !== undefined) {
      query.andWhere('up.isActive = :isActive', { isActive: filter.isActive });
    }
    if (!filter.includeExpired) {
      query.andWhere('(up.expiresAt IS NULL OR up.expiresAt > NOW())');
    }
    if (!filter.includeDeleted) {
      query.andWhere('up.deletedAt IS NULL');
    }
    return query.getMany();
  }

  /**
   * Retrieves all effective permissions for a user in a given scope.
   * Combines role‑based permissions and direct grants, applying precedence and DENY overrides.
   */

  // async getUserEffectivePermissions(
  //   userId: string,
  //   scopeType: ScopeType,
  //   scopeId: string,
  //   includeExpired = false,
  // ): Promise<{ allowed: Permission[]; denied: Permission[] }> {
  //   // 1. Get all active roles for the user in this scope
  //   const userRoles = await this.userRoleRepo.find({
  //     where: {
  //       userId,
  //       scopeType,
  //       scopeId,
  //       isActive: true,
  //       ...(includeExpired ? {} : { expiresAt: IsNull() }),
  //     },
  //   });

  //   // 2. Initialize maps
  //   const rolePermMap = new Map<string, Permission>();
  //   const allowMap = new Map<
  //     string,
  //     { permissionId: string; precedence: number }
  //   >();
  //   const denySet = new Set<string>();

  //   // 3. If user has roles, fetch role permissions
  //   if (userRoles.length > 0) {
  //     const roleIds = userRoles.map((ur) => ur.roleId);

  //     const rolePermissions = await this.rolePermissionRepo
  //       .createQueryBuilder('rp')
  //       .innerJoinAndSelect('rp.permission', 'permission')
  //       .where('rp.roleId IN (:...roleIds)', { roleIds })
  //       .andWhere('rp.scopeType = :scopeType', { scopeType })
  //       .andWhere('rp.scopeId = :scopeId', { scopeId })
  //       .andWhere('rp.isActive = true')
  //       .andWhere('rp.deletedAt IS NULL')
  //       .andWhere(
  //         includeExpired
  //           ? '1=1'
  //           : '(rp.expiresAt IS NULL OR rp.expiresAt > NOW())',
  //       )
  //       .getMany();

  //     rolePermissions.forEach((rp) =>
  //       rolePermMap.set(rp.permission.id, rp.permission),
  //     );
  //     this.logger.log("rolePermissions role", rolePermissions)
  //   }

  //   // 4. Fetch direct user grants
  //   const directGrants = await this.userPermissionRepo.find({
  //     where: {
  //       userId,
  //       scopeType,
  //       scopeId,
  //       isActive: true,
  //       deletedAt: IsNull(),
  //       ...(includeExpired ? {} : { expiresAt: IsNull() }),
  //     },
  //     // No need to join permission yet – we'll fetch IDs and batch later
  //   });

  //   // 5. Process direct grants: collect IDs and precedence info
  //   directGrants.forEach((grant) => {
  //     if (!grant.isAllow) {
  //       denySet.add(grant.permissionId);
  //     } else {
  //       const existing = allowMap.get(grant.permissionId);
  //       if (!existing || grant.precedence > existing.precedence) {
  //         allowMap.set(grant.permissionId, {
  //           permissionId: grant.permissionId,
  //           precedence: grant.precedence,
  //         });
  //       }
  //     }
  //   });

  //   // 6. Collect all permission IDs we need (from role permissions, allowMap, and denySet)
  //   const permissionIds = new Set<string>();

  //   // Add all permission IDs from role permissions
  //   rolePermMap.forEach((_, id) => permissionIds.add(id));

  //   // Add from allowMap
  //   allowMap.forEach((_, id) => permissionIds.add(id));

  //   // Add from denySet
  //   denySet.forEach((id) => permissionIds.add(id));

  //   // 7. Fetch all needed permission details in a single query
  //   let permissions: Permission[] = [];
  //   if (permissionIds.size > 0) {
  //     permissions = await this.permissionRepo.find({
  //       where: { id: In([...permissionIds]) },
  //     });
  //   }
  //   const permissionMap = new Map(permissions.map((p) => [p.id, p]));

  //   // 8. Build allowed permissions (start with role permissions)
  //   const allowedPermissions = new Map<string, Permission>(rolePermMap);

  //   // Apply direct ALLOW: override role permissions with the highest precedence
  //   allowMap.forEach((value, id) => {
  //     const perm = permissionMap.get(id);
  //     if (perm) allowedPermissions.set(id, perm);
  //   });

  //   // Remove any denied permissions
  //   denySet.forEach((id) => allowedPermissions.delete(id));

  //   // 9. Build denied permissions list
  //   const deniedPermissions: Permission[] = [];
  //   denySet.forEach((id) => {
  //     const perm = permissionMap.get(id);
  //     if (perm) deniedPermissions.push(perm);
  //   });

  //   return {
  //     allowed: Array.from(allowedPermissions.values()),
  //     denied: deniedPermissions,
  //   };
  // }

  async getUserEffectivePermissions(
    userId: string,
    scopeType: ScopeType,
    scopeId: string,
    includeExpired = false,
  ): Promise<{ allowed: Permission[]; denied: Permission[] }> {
    // 1. Query: get all permissions from user's active roles in this scope (single query)
    const rolePermissionsQuery = this.rolePermissionRepo
      .createQueryBuilder('rp')
      .innerJoin('rp.role', 'role')
      .innerJoin(
        'user_roles',
        'ur',
        'ur.roleId = role.id AND ur.userId = :userId AND ur.scopeType = :scopeType AND ur.scopeId = :scopeId',
      )
      .innerJoinAndSelect('rp.permission', 'permission')
      .where('ur.isActive = true')
      .andWhere('rp.scopeType = :scopeType')
      .andWhere('rp.scopeId = :scopeId')
      .andWhere('rp.isActive = true')
      .andWhere('rp.deletedAt IS NULL')
      .setParameters({ userId, scopeType, scopeId });

    if (!includeExpired) {
      rolePermissionsQuery
        .andWhere('(ur.expiresAt IS NULL OR ur.expiresAt > NOW())')
        .andWhere('(rp.expiresAt IS NULL OR rp.expiresAt > NOW())');
    }

    const rolePermissionRows = await rolePermissionsQuery.getMany();
    // rolePermissionRows are RolePermission entities with permission relation loaded

    // 2. Query: get direct user permission grants in this scope
    const directGrants = await this.userPermissionRepo.find({
      where: {
        userId,
        scopeType,
        scopeId,
        isActive: true,
        deletedAt: IsNull(),
        ...(includeExpired ? {} : { expiresAt: IsNull() }),
      },
      // Don't join permission yet – we'll batch fetch later
    });

    // 3. Build maps from role permissions
    const rolePermMap = new Map<string, Permission>();
    rolePermissionRows.forEach((rp) =>
      rolePermMap.set(rp.permission.id, rp.permission),
    );

    // 4. Process direct grants: collect IDs and precedence
    const allowMap = new Map<
      string,
      { permissionId: string; precedence: number }
    >();
    const denySet = new Set<string>();

    directGrants.forEach((grant) => {
      if (!grant.isAllow) {
        denySet.add(grant.permissionId);
      } else {
        const existing = allowMap.get(grant.permissionId);
        if (!existing || grant.precedence > existing.precedence) {
          allowMap.set(grant.permissionId, {
            permissionId: grant.permissionId,
            precedence: grant.precedence,
          });
        }
      }
    });

    // 5. Collect all permission IDs we need
    const permissionIds = new Set<string>();

    // From role permissions
    rolePermMap.forEach((_, id) => permissionIds.add(id));
    // From allowMap
    allowMap.forEach((_, id) => permissionIds.add(id));
    // From denySet
    denySet.forEach((id) => permissionIds.add(id));

    // 6. Fetch full permission details for any IDs not already loaded
    //    (role permissions are already loaded, but we need details for direct-only permissions)
    let permissions: Permission[] = [];
    const missingIds = [...permissionIds].filter((id) => !rolePermMap.has(id));
    if (missingIds.length > 0) {
      permissions = await this.permissionRepo.find({
        where: { id: In(missingIds) },
      });
    }
    const permissionMap = new Map(permissions.map((p) => [p.id, p]));

    // 7. Build allowed permissions (start with role permissions)
    const allowedPermissions = new Map<string, Permission>(rolePermMap);

    // Apply direct ALLOW: override role permissions with highest precedence
    allowMap.forEach((value, id) => {
      const perm = permissionMap.get(id) || rolePermMap.get(id);
      if (perm) allowedPermissions.set(id, perm);
    });

    // Remove any denied permissions
    denySet.forEach((id) => allowedPermissions.delete(id));

    // 8. Build denied permissions list
    const deniedPermissions: Permission[] = [];
    denySet.forEach((id) => {
      const perm = permissionMap.get(id) || rolePermMap.get(id);
      if (perm) deniedPermissions.push(perm);
    });

    return {
      allowed: Array.from(allowedPermissions.values()),
      denied: deniedPermissions,
    };
  }
  /**
   * Checks if a user has a specific permission in a given scope.
   * Considers role‑based and direct grants, with precedence and DENY override.
   */
  async userHasPermission(
    userId: string,
    permissionCode: string,
    scopeType: ScopeType,
    scopeId: string,
  ): Promise<boolean> {
    // 1. Resolve permission
    const permission = await this.permissionRepo.findOne({
      where: { permissionCode },
    });
    if (!permission) return false;

    // 2. Check for direct DENY (overrides everything)
    const denyGrant = await this.userPermissionRepo.findOne({
      where: {
        userId,
        permissionId: permission.id,
        scopeType,
        scopeId,
        isAllow: false,
        isActive: true,
        deletedAt: IsNull(),
      },
    });
    if (denyGrant) {
      return false;
    }

    // 3. Check for direct ALLOW with highest precedence
    const allowGrants = await this.userPermissionRepo.find({
      where: {
        userId,
        permissionId: permission.id,
        scopeType,
        scopeId,
        isAllow: true,
        isActive: true,
        deletedAt: IsNull(),
      },
    });
    if (allowGrants.length > 0) {
      // If any allow grant exists (we could check expiration separately), user has permission
      return true;
    }

    // 4. Check role‑based permissions
    const userRoles = await this.userRoleService.findMany({
      userId,
      scopeType,
      scopeId,
      isActive: true,
      includeExpired: false,
    });
    for (const ur of userRoles) {
      const hasRolePerm = await this.rolePermissionService.roleHasPermission(
        ur.roleId,
        permissionCode,
        scopeType,
        scopeId,
      );
      if (hasRolePerm) return true;
    }

    return false;
  }
  /**
   * Deactivates all expired user permission grants.
   */
  async deactivateExpiredGrants(): Promise<number> {
    const result = await this.userPermissionRepo
      .createQueryBuilder()
      .update(UserPermission)
      .set({ isActive: false })
      .where('expiresAt <= NOW()')
      .andWhere('isActive = true')
      .execute();
    return result.affected || 0;
  }
}

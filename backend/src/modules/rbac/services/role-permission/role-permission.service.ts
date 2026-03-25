import { Injectable } from '@nestjs/common';
import { getRepositoryToken, InjectRepository } from '@nestjs/typeorm';
import { Repository, In, IsNull } from 'typeorm';
import { GLOBAL_SCOPE_SENTINEL } from 'src/common/constants';
import { AuthorizationService } from '../authorization/authorization.service';
import { PermissionRiskLevel, ScopeType } from 'src/common/enums';
import { Permission, RolePermission } from 'src/database/entities';
import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { IRolePermissionService } from '../../interfaces/authorization/authorization';
import { RolePermissionFilterDto, GrantRolePermissionDto } from '../../dto/dto';

@Injectable()
export class RolePermissionService implements IRolePermissionService {
  constructor(
    @InjectRepository(RolePermission)
    private readonly rolePermissionRepo: Repository<RolePermission>,
    @InjectRepository(Permission)
    private readonly permissionRepo: Repository<Permission>,
    @Inject(forwardRef(() => AuthorizationService))
    private readonly authorizationService: AuthorizationService,
  ) {}

  /**
   * Grants a permission to a role within a specific scope.
   *
   * @param dto - Data for the grant.
   * @param grantedByUserId - ID of the user performing the grant (for authorization and audit).
   * @returns The created RolePermission entity.
   * @throws {ForbiddenException} If the caller lacks the 'role-permission:grant' permission.
   * @throws {ConflictException} If the combination (roleId, permissionId, scopeType, scopeId) already exists.
   */
  async grantPermissionToRole(
    dto: GrantRolePermissionDto,
    grantedByUserId?: string | null,
  ): Promise<RolePermission> {
    // 1. Authorization
    if (grantedByUserId) {
      const authResult = await this.authorizationService.authorize(
        grantedByUserId,
        'role-permission:grant',
        dto.scopeType || ScopeType.GLOBAL,
        dto.scopeId || GLOBAL_SCOPE_SENTINEL,
      );
      if (!authResult.allowed) {
        throw new ForbiddenException(
          'You do not have permission to grant permissions to roles',
        );
      }
    }

    // 2. Normalize scope
    const scopeType = dto.scopeType ?? ScopeType.GLOBAL;
    const scopeId =
      scopeType === ScopeType.GLOBAL ? GLOBAL_SCOPE_SENTINEL : dto.scopeId;

    // 3. Check for existing grant (including soft-deleted)
    const existing = await this.rolePermissionRepo.findOne({
      where: {
        roleId: dto.roleId,
        permissionId: dto.permissionId,
        scopeType,
        scopeId,
      },
      withDeleted: true,
    });
    if (existing) {
      throw new ConflictException(
        `Permission already granted to this role in the specified scope`,
      );
    }

    // 4. Optionally verify that the permission exists and is active
    const permission = await this.permissionRepo.findOne({
      where: { id: dto.permissionId, isActive: true },
    });
    if (!permission) {
      throw new NotFoundException(
        `Permission with id ${dto.permissionId} not found or inactive`,
      );
    }

    // 5. Create and save
    const rolePermission = this.rolePermissionRepo.create({
      ...dto,
      scopeType,
      scopeId,
      expiresAt: dto.expiresAt ?? null,
      grantReason: dto.grantReason ?? null,
      isActive: dto.isActive ?? true,
      grantedByUserId: grantedByUserId,
    });
    return this.rolePermissionRepo.save(rolePermission);
  }

  /**
   * Revokes a permission from a role (soft delete).
   *
   * @param roleId - ID of the role.
   * @param permissionId - ID of the permission.
   * @param scopeType - Scope type.
   * @param scopeId - Scope identifier.
   * @throws {NotFoundException} If the grant does not exist.
   * @throws {ForbiddenException} If caller lacks permission.
   */
  async revokePermissionFromRole(
    roleId: string,
    permissionId: string,
    scopeType: ScopeType,
    scopeId: string,
    revokedByUserId?: string | null,
  ): Promise<void> {
    // Authorization
    if (revokedByUserId) {
      const authResult = await this.authorizationService.authorize(
        revokedByUserId,
        'role-permission:revoke',
        scopeType,
        scopeId,
      );
      if (!authResult.allowed) {
        throw new ForbiddenException(
          'You do not have permission to revoke permissions from roles',
        );
      }
    }

    const grant = await this.rolePermissionRepo.findOne({
      where: { roleId, permissionId, scopeType, scopeId },
    });
    if (!grant) {
      throw new NotFoundException('Role permission grant not found');
    }

    await this.rolePermissionRepo.softDelete(grant.id);
    // Optionally store who revoked it: await this.rolePermissionRepo.update(grant.id, { revokedBy: revokedByUserId });
  }

  hardDeleteRolePermission(id: string): Promise<void> {
    throw new Error('Method not implemented.');
  }
  updateRolePermission(
    id: string,
    dto: Partial<{
      expiresAt: Date | null;
      isActive: boolean;
      grantReason: string | null;
    }>,
    updatedByUserId?: string | null,
  ): Promise<RolePermission> {
    throw new Error('Method not implemented.');
  }

  /**
   * Finds a single grant by its composite key.
   */
  async findOne(
    roleId: string,
    permissionId: string,
    scopeType: ScopeType,
    scopeId: string,
    includeDeleted = false,
  ): Promise<RolePermission | null> {
    const query = this.rolePermissionRepo
      .createQueryBuilder('rp')
      .where('rp.roleId = :roleId', { roleId })
      .andWhere('rp.permissionId = :permissionId', { permissionId })
      .andWhere('rp.scopeType = :scopeType', { scopeType })
      .andWhere('rp.scopeId = :scopeId', { scopeId });
    if (!includeDeleted) {
      query.andWhere('rp.deletedAt IS NULL');
    }
    return query.getOne();
  }

  /**
   * Finds many grants matching the filter.
   */
  async findMany(filter: RolePermissionFilterDto): Promise<RolePermission[]> {
    const query = this.rolePermissionRepo.createQueryBuilder('rp');
    if (filter.roleId) {
      query.andWhere('rp.roleId = :roleId', { roleId: filter.roleId });
    }
    if (filter.permissionId) {
      query.andWhere('rp.permissionId = :permissionId', {
        permissionId: filter.permissionId,
      });
    }
    if (filter.scopeType) {
      query.andWhere('rp.scopeType = :scopeType', {
        scopeType: filter.scopeType,
      });
    }
    if (filter.scopeId) {
      query.andWhere('rp.scopeId = :scopeId', { scopeId: filter.scopeId });
    }
    if (!filter.includeInactive) {
      query.andWhere('rp.isActive = true');
    }
    if (!filter.includeExpired) {
      query.andWhere('(rp.expiresAt IS NULL OR rp.expiresAt > NOW())');
    }
    if (!filter.includeDeleted) {
      query.andWhere('rp.deletedAt IS NULL');
    }
    return query.getMany();
  }
  /**
   * Retrieves all permissions (with details) granted to a role in a specific scope.
   */
  async getPermissionsForRole(
    roleId: string,
    scopeType: ScopeType,
    scopeId: string,
    includeExpired = false,
  ): Promise<Permission[]> {
    const query = this.rolePermissionRepo
      .createQueryBuilder('rp')
      .innerJoinAndSelect('rp.permission', 'permission')
      .where('rp.roleId = :roleId', { roleId })
      .andWhere('rp.scopeType = :scopeType', { scopeType })
      .andWhere('rp.scopeId = :scopeId', { scopeId })
      .andWhere('rp.deletedAt IS NULL')
      .andWhere('rp.isActive = true');
    if (!includeExpired) {
      query.andWhere('(rp.expiresAt IS NULL OR rp.expiresAt > NOW())');
    }
    const rolePermissions = await query.getMany();
    return rolePermissions.map((rp) => rp.permission);
  }

  /**
   * Checks if a role has a specific permission in a given scope.
   */
  async roleHasPermission(
    roleId: string,
    permissionCode: string,
    scopeType: ScopeType,
    scopeId: string,
  ): Promise<boolean> {
    const permission = await this.permissionRepo.findOne({
      where: { permissionCode },
    });
    if (!permission) return false;

    const count = await this.rolePermissionRepo
      .createQueryBuilder('rp')
      .where('rp.roleId = :roleId', { roleId })
      .andWhere('rp.permissionId = :permissionId', {
        permissionId: permission.id,
      })
      .andWhere('rp.scopeType = :scopeType', { scopeType })
      .andWhere('rp.scopeId = :scopeId', { scopeId })
      .andWhere('rp.deletedAt IS NULL')
      .andWhere('rp.isActive = true')
      .andWhere('(rp.expiresAt IS NULL OR rp.expiresAt > NOW())')
      .getCount();
    return count > 0;
  }

  /**
   * Deactivates all expired role-permission grants.
   * @returns Number of grants deactivated.
   */
  async deactivateExpiredGrants(): Promise<number> {
    const result = await this.rolePermissionRepo
      .createQueryBuilder()
      .update(RolePermission)
      .set({ isActive: false })
      .where('expiresAt <= NOW()')
      .andWhere('isActive = true')
      .execute();
    return result.affected || 0;
  }
}

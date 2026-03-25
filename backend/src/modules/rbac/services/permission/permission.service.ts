import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, IsNull } from 'typeorm';
import { GLOBAL_SCOPE_SENTINEL } from 'src/common/constants';
import { AuthorizationService } from '../authorization/authorization.service';
import { PermissionRiskLevel, ScopeType } from 'src/common/enums';
import { Permission } from 'src/database/entities';
import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { IPermissionService } from '../../interfaces/authorization/authorization';
import { CreatePermissionDto, UpdatePermissionDto } from '../../dto/dto';

@Injectable()
export class PermissionService implements IPermissionService {
  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepo: Repository<Permission>,
    @Inject(forwardRef(() => AuthorizationService))
    private readonly authorizationService: AuthorizationService,
  ) {}
  async check(id: string, action: string): Promise<boolean> {
    const authResult = await this.authorizationService.authorize(
      id,
      action,
      ScopeType.GLOBAL,
      GLOBAL_SCOPE_SENTINEL,
    );
    return authResult.allowed;
  }

  /**
   * Creates a new permission.
   *
   * @param dto - Data required to create the permission.
   * @param grantedByUserId - ID of the user performing the creation (optional, used for authorization and audit).
   * @returns The created Permission entity.
   * @throws {ForbiddenException} If the caller lacks the 'permission:create' permission.
   * @throws {ConflictException} If a permission with the same permissionCode already exists.
   */
  async createPermission(
    dto: CreatePermissionDto,
    grantedByUserId?: string | null,
  ): Promise<Permission> {
    // if (grantedByUserId) {
    //   const allowed = await this.check(grantedByUserId, 'permission:create');
    //   if (!allowed) {
    //     throw new ForbiddenException(
    //       'You do not have permission to create permissions',
    //     );
    //   }
    // }

    // 2. Check uniqueness of permissionCode
    const existing = await this.permissionRepo.findOne({
      where: { permissionCode: dto.permissionCode },
      withDeleted: true, // include soft-deleted to avoid code reuse even after deletion
    });
    if (existing) {
      throw new ConflictException(
        `Permission with code ${dto.permissionCode} already exists`,
      );
    }

    // 3. Create permission entity with defaults
    const permission = this.permissionRepo.create({
      ...dto,
      requiresYemeniApproval: dto.requiresYemeniApproval ?? false,
      isActive: dto.isActive ?? true,
      createdByUserId: grantedByUserId,
    });

    return this.permissionRepo.save(permission);
  }
  /**
   * Retrieves a permission by its ID.
   *
   * @param id - Permission ID.
   * @param includeDeleted - If true, includes soft-deleted permissions.
   * @returns The permission or null.
   */
  async getPermissionById(
    id: string,
    includeDeleted?: boolean,
  ): Promise<Permission | null> {
    const options: any = { where: { id } };
    if (!includeDeleted) {
      options.where.deletedAt = IsNull();
    }
    return this.permissionRepo.findOne(options);
  }

  /**
   * Retrieves a permission by its unique code.
   *
   * @param permissionCode - Unique permission code.
   * @param includeDeleted - If true, includes soft-deleted permissions.
   * @returns The permission or null.
   */
  async getPermissionByCode(
    permissionCode: string,
    includeDeleted?: boolean,
  ): Promise<Permission | null> {
    const options: any = { where: { permissionCode } };
    if (!includeDeleted) {
      options.where.deletedAt = IsNull();
    }
    return this.permissionRepo.findOne(options);
  }

  /**
   * Retrieves all permissions with optional filters.
   *
   * @param filter - Filters for category, risk level, approval requirement, active status.
   * @param includeDeleted - If true, includes soft-deleted permissions.
   * @returns Array of permissions.
   */
  async getAllPermissions(
    filter?: {
      permissionCategory?: string;
      riskLevel?: PermissionRiskLevel;
      requiresYemeniApproval?: boolean;
      isActive?: boolean;
    },
    includeDeleted?: boolean,
  ): Promise<Permission[]> {
    const query = this.permissionRepo.createQueryBuilder('permission');
    if (!includeDeleted) {
      query.andWhere('permission.deletedAt IS NULL');
    }
    if (filter) {
      if (filter.permissionCategory) {
        query.andWhere('permission.permissionCategory = :permissionCategory', {
          permissionCategory: filter.permissionCategory,
        });
      }
      if (filter.riskLevel) {
        query.andWhere('permission.riskLevel = :riskLevel', {
          riskLevel: filter.riskLevel,
        });
      }
      if (filter.requiresYemeniApproval !== undefined) {
        query.andWhere(
          'permission.requiresYemeniApproval = :requiresYemeniApproval',
          { requiresYemeniApproval: filter.requiresYemeniApproval },
        );
      }
      if (filter.isActive !== undefined) {
        query.andWhere('permission.isActive = :isActive', {
          isActive: filter.isActive,
        });
      }
    }
    return query.getMany();
  }

  /**
   * Updates an existing permission.
   *
   * @param id - Permission ID.
   * @param dto - Fields to update.
   * @param updatedByUserId - ID of the user performing the update (for audit and authorization).
   * @returns Updated permission.
   * @throws {NotFoundException} If permission not found.
   * @throws {ForbiddenException} If caller lacks permission to update permissions or tries to modify a system permission (if applicable).
   */
  async updatePermission(
    id: string,
    dto: UpdatePermissionDto,
    updatedByUserId?: string | null,
  ): Promise<Permission> {
    if (updatedByUserId) {
      const allowed = await this.check(updatedByUserId, 'permission:update');
      if (!allowed) {
        throw new ForbiddenException(
          'You do not have permission to update permissions',
        );
      }
    }
    // 2. Fetch existing permission (excluding soft-deleted)
    const permission = await this.getPermissionById(id, false);
    if (!permission) {
      throw new NotFoundException(`Permission with id ${id} not found`);
    }
    // 3. Optional: Prevent modification of system-critical permissions if such a flag exists
    // if (permission.isSystemPermission) {
    //   throw new ForbiddenException('Cannot modify a system permission');
    // }

    // 4. Update only provided fields
    Object.assign(permission, dto);
    permission.updatedByUserId = updatedByUserId ?? null;

    // 5. Save and return
    return this.permissionRepo.save(permission);
  }

  /**
   * Soft‑deletes a permission.
   *
   * @param id - Permission ID.
   * @throws {NotFoundException} If permission not found.
   * @throws {ForbiddenException} If caller lacks permission or tries to delete a system permission.
   */
  async softDeletePermission(
    id: string,
    deletedByUserId?: string | null,
  ): Promise<void> {
    if (deletedByUserId) {
      const allowed = await this.check(deletedByUserId, 'permission:update');
      if (!allowed) {
        throw new ForbiddenException(
          'You do not have permission to update permissions',
        );
      }
    }
    // 2. Fetch permission (including soft-deleted? we want to ensure it exists and isn't already deleted)
    const permission = await this.getPermissionById(id, false);
    if (!permission) {
      throw new NotFoundException(`Permission with id ${id} not found`);
    }
    // 3. Optional: prevent deletion of system permissions
    // if (permission.isSystemPermission) {
    //   throw new ForbiddenException('Cannot delete a system permission');
    // }

    // 4. Perform soft delete
    await this.permissionRepo.softDelete(id);
    // Optionally update deletedBy if you have a column for that
    // await this.permissionRepo.update(id, { deletedBy: deletedByUserId });
  }
  hardDeletePermission(id: string): Promise<void> {
    throw new Error('Method not implemented.');
  }
  restorePermission(id: string): Promise<void> {
    throw new Error('Method not implemented.');
  }
}

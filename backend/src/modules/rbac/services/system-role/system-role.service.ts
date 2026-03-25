import {
  Injectable,
  Inject,
  forwardRef,
  ForbiddenException,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { SystemRole } from 'src/database/entities';
import { AuthorizationService } from '../authorization/authorization.service';
import { RoleAllowedScopeService } from '../role-allowed-scope/role-allowed-scope.service';
import { ScopeType } from 'src/common/enums';
import { GLOBAL_SCOPE_SENTINEL } from 'src/common/constants';
import { CreateSystemRoleDto, UpdateSystemRoleDto } from '../../dto/dto';
import { ISystemRoleService } from '../../interfaces/authorization/authorization';

@Injectable()
export class SystemRoleService implements ISystemRoleService {
  private readonly logger = new Logger(SystemRoleService.name);

  constructor(
    @InjectRepository(SystemRole)
    private readonly roleRepo: Repository<SystemRole>,
    @Inject(forwardRef(() => RoleAllowedScopeService)) // Add forwardRef
    private readonly roleAllowedScopeService: RoleAllowedScopeService,
    @Inject(forwardRef(() => AuthorizationService)) // Already has forwardRef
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
   * Creates a new system role.
   *
   * @param dto - Data required to create the role.
   * @param grantedByUserId - ID of the user performing the creation (optional, used for authorization and audit).
   * @returns The created SystemRole entity.
   * @throws {ForbiddenException} If the caller lacks the 'role:create' permission.
   * @throws {ConflictException} If a role with the same roleCode already exists.
   */
  async createRole(
    dto: CreateSystemRoleDto,
    grantedByUserId?: string | null,
  ): Promise<SystemRole> {
    // 1. Authorization: only users with 'role:create' permission can create roles
    if (grantedByUserId) {
      const allowed = await this.check(grantedByUserId, 'role:create');
      if (!allowed) {
        throw new ForbiddenException(
          'You do not have permission to create roles',
        );
      }
    }

    // 2. Check uniqueness of roleCode
    // Include soft-deleted records in the uniqueness check
    const existing = await this.roleRepo.findOne({
      where: { roleCode: dto.roleCode },
      withDeleted: true, // <-- ADD THIS
    });
    if (existing) {
      throw new ConflictException(
        `Role with code ${dto.roleCode} already exists`,
      );
    }

    // Create role entity with createdBy field
    const role = this.roleRepo.create({
      ...dto,
      isSystemRole: dto.isSystemRole ?? false,
      isDefaultRole: dto.isDefaultRole ?? false,
      precedenceLevel: dto.precedenceLevel ?? 100,
      requiresYemeniVerification: dto.requiresYemeniVerification ?? false,
      verificationLevelRequired: dto.verificationLevelRequired ?? 'NONE',
      isActive: dto.isActive ?? true,
      createdByUserId: grantedByUserId,
    });

    // 4. Use transaction to save role and allowed scopes together
    const queryRunner = this.roleRepo.manager.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const savedRole = await queryRunner.manager.save(role);

      // 5. If allowedScopeTypes provided, create RoleAllowedScope entries
      if (dto.allowedScopeTypes?.length) {
        await this.roleAllowedScopeService.setAllowedScopes(
          savedRole.id,
          dto.allowedScopeTypes,
          grantedByUserId, // pass actor for audit
        );
      }

      await queryRunner.commitTransaction();
      return savedRole;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error; // re-throw; can be wrapped in a generic exception
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Retrieves a role by its ID.
   *
   * @param id - Role ID.
   * @param includeDeleted - If true, includes soft-deleted roles.
   * @returns The role or null.
   */
  async getRoleById(
    id: string,
    includeDeleted?: boolean,
  ): Promise<SystemRole | null> {
    const options: any = { where: { id } };
    if (!includeDeleted) {
      options.where.deletedAt = IsNull(); // or something like that
    }
    return this.roleRepo.findOne(options);
  }

  /**
   * Retrieves a role by its unique code.
   *
   * @param roleCode - Unique role code.
   * @param includeDeleted - If true, includes soft-deleted roles.
   * @returns The role or null.
   */
  async getRoleByCode(
    roleCode: string,
    includeDeleted?: boolean,
  ): Promise<SystemRole | null> {
    const options: any = { where: { roleCode: roleCode } };
    if (!includeDeleted) {
      options.where.deletedAt = IsNull(); // or something like that
    }
    return this.roleRepo.findOne(options);
  }

  /**
   * Updates an existing role.
   *
   * @param id - Role ID.
   * @param dto - Fields to update.
   * @param updatedByUserId - ID of the user performing the update (for audit and authorization).
   * @returns Updated role.
   * @throws {NotFoundException} If role not found.
   * @throws {ForbiddenException} If caller lacks permission to update roles.
   */
  async updateRole(
    id: string,
    dto: UpdateSystemRoleDto,
    updatedByUserId?: string | null,
  ): Promise<SystemRole> {
    if (updatedByUserId) {
      const allowed = await this.check(updatedByUserId, 'role:update');
      if (!allowed) {
        throw new ForbiddenException(
          'You do not have permission to update roles',
        );
      }
    }

    const role = await this.getRoleById(id, false);

    if (!role) {
      throw new NotFoundException(`Role with id ${id} not found`);
    }
    // Prevent updating system roles if that's not allowed
    if (role.isSystemRole && dto.isSystemRole === false) {
      throw new ForbiddenException(
        'Cannot convert a system role to a non-system role',
      );
    }

    // Update only provided fields
    Object.assign(role, dto);
    role.updatedByUserId = updatedByUserId ?? null;
    return this.roleRepo.save(role);
  }

  /**
   * Soft‑deletes a role. Fails if role is a system role.
   *
   * @param id - Role ID.
   * @throws {NotFoundException} If role not found.
   * @throws {ForbiddenException} If role is a system role or caller lacks permission.
   */
  async softDeleteRole(
    id: string,
    deletedByUserId?: string | null,
  ): Promise<void> {
    if (deletedByUserId) {
      const allowed = await this.check(deletedByUserId, 'role:delete');
      if (!allowed) {
        throw new ForbiddenException(
          'You do not have permission to delete roles',
        );
      }
    }

    const role = await this.getRoleById(id, false);
    if (!role) {
      throw new NotFoundException(`Role with id ${id} not found`);
    }
    if (role.isSystemRole) {
      throw new ForbiddenException('Cannot delete a system role');
    }
    await this.roleRepo.softDelete(id);
  }

  /**
   * Permanently deletes a role. Use with caution.
   */
  async hardDeleteRole(
    id: string,
    deletedByUserId?: string | null,
  ): Promise<void> {
    if (deletedByUserId) {
      const allowed = await this.check(deletedByUserId, 'role:hard-delete');
      if (!allowed) {
        throw new ForbiddenException(
          'You do not have permission to permanently delete roles',
        );
      }
    }
    const role = await this.getRoleById(id, false);
    if (!role) {
      throw new NotFoundException(`Role with id ${id} not found`);
    }
    if (role.isSystemRole) {
      throw new ForbiddenException('Cannot permanently delete a system role');
    }

    await this.roleRepo.remove(role);
  }
  async restoreRole(
    id: string,
    restoredByUserId?: string | null,
  ): Promise<void> {
    if (restoredByUserId) {
      const allowed = await this.check(restoredByUserId, 'role:hard-delete');
      if (!allowed) {
        throw new ForbiddenException(
          'You do not have permission to permanently delete roles',
        );
      }
    }
    const role = await this.roleRepo.findOne({
      where: { id },
      withDeleted: true,
    });
    if (!role) {
      throw new NotFoundException(`Role with id ${id} not found`);
    }
    if (!role.deletedAt) {
      throw new ConflictException(`Role with id ${id} is not deleted`);
    }

    await this.roleRepo.restore(id);
  }

  /**
   * Retrieves all roles with optional filters.
   *
   * @param filter - Filters for active, default, verification.
   * @param includeDeleted - If true, includes soft-deleted roles.
   * @returns Array of roles.
   */
  async getAllRoles(
    filter?: {
      isActive?: boolean;
      isDefaultRole?: boolean;
      requiresYemeniVerification?: boolean;
    },
    includeDeleted = false,
  ): Promise<SystemRole[]> {
    const query = this.roleRepo.createQueryBuilder('role');
    if (!includeDeleted) {
      query.andWhere('role.deletedAt IS NULL');
    }
    if (filter) {
      if (filter.isActive !== undefined) {
        query.andWhere('role.isActive = :isActive', {
          isActive: filter.isActive,
        });
      }
      if (filter.isDefaultRole !== undefined) {
        query.andWhere('role.isDefaultRole = :isDefaultRole', {
          isDefaultRole: filter.isDefaultRole,
        });
      }
      if (filter.requiresYemeniVerification !== undefined) {
        query.andWhere(
          'role.requiresYemeniVerification = :requiresYemeniVerification',
          {
            requiresYemeniVerification: filter.requiresYemeniVerification,
          },
        );
      }
    }
    return query.getMany();
  }

  getAllowedScopeTypesForRole(roleId: string): Promise<ScopeType[]> {
    throw new Error('Method not implemented.');
  }
  isScopeTypeAllowedForRole(
    roleId: string,
    scopeType: ScopeType,
  ): Promise<boolean> {
    throw new Error('Method not implemented.');
  }
}

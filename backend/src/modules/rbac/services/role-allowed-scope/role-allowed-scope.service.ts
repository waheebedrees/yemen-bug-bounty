import {
  Injectable,
  ConflictException,
  NotFoundException,
  ForbiddenException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { GLOBAL_SCOPE_SENTINEL } from 'src/common/constants';
import { AuthorizationService } from '../authorization/authorization.service';
import { ScopeType } from 'src/common/enums';
import {
  CreateSystemRoleDto,
  IRoleAllowedScopeService,
  UpdateSystemRoleDto,
} from '../../interfaces/authorization/authorization';
import { RoleAllowedScope, SystemRole } from 'src/database/entities';

@Injectable()
export class RoleAllowedScopeService implements IRoleAllowedScopeService {
  constructor(
    @InjectRepository(RoleAllowedScope)
    private readonly allowedScopeRepo: Repository<RoleAllowedScope>,
    @InjectRepository(SystemRole)
    private readonly roleRepo: Repository<SystemRole>,
    @Inject(forwardRef(() => AuthorizationService))
    private readonly authorizationService: AuthorizationService,
  ) {}

  /**
   * Adds an allowed scope type to a role.
   *
   * @param roleId - ID of the role.
   * @param scopeType - Scope type to allow.
   * @param addedByUserId - ID of the user performing the action (for authorization and audit).
   * @returns The created RoleAllowedScope entity.
   * @throws {ForbiddenException} If caller lacks 'role-allowed-scope:add' permission.
   * @throws {NotFoundException} If role not found.
   * @throws {ConflictException} If the scope type is already allowed for the role.
   */
  async addAllowedScope(
    roleId: string,
    scopeType: ScopeType,
    addedByUserId?: string | null,
  ): Promise<RoleAllowedScope> {
    // 1. Authorization
    if (addedByUserId) {
      const authResult = await this.authorizationService.authorize(
        addedByUserId,
        'role-allowed-scope:add',
        ScopeType.GLOBAL,
        GLOBAL_SCOPE_SENTINEL,
      );
      if (!authResult.allowed) {
        throw new ForbiddenException(
          'You do not have permission to add allowed scopes to roles',
        );
      }
    }

    // 2. Verify role exists
    const role = await this.roleRepo.findOne({ where: { id: roleId } });
    if (!role) {
      throw new NotFoundException(`Role with id ${roleId} not found`);
    }

    // 3. Check if already exists
    const existing = await this.allowedScopeRepo.findOne({
      where: { roleId, scopeType },
    });
    if (existing) {
      throw new ConflictException(
        `Scope type ${scopeType} is already allowed for this role`,
      );
    }

    // 4. Create and save
    const allowedScope = this.allowedScopeRepo.create({
      roleId,
      scopeType,
    });
    return this.allowedScopeRepo.save(allowedScope);
  }

  /**
   * Removes an allowed scope type from a role.
   *
   * @param roleId - ID of the role.
   * @param scopeType - Scope type to remove.
   * @param removedByUserId - ID of the user performing the action.
   * @throws {ForbiddenException} If caller lacks 'role-allowed-scope:remove' permission.
   * @throws {NotFoundException} If the allowed scope entry does not exist.
   */
  async removeAllowedScope(
    roleId: string,
    scopeType: ScopeType,
    removedByUserId?: string | null,
  ): Promise<void> {
    if (removedByUserId) {
      const authResult = await this.authorizationService.authorize(
        removedByUserId,
        'role-allowed-scope:remove',
        ScopeType.GLOBAL,
        GLOBAL_SCOPE_SENTINEL,
      );
      if (!authResult.allowed) {
        throw new ForbiddenException(
          'You do not have permission to remove allowed scopes from roles',
        );
      }
    }

    const entry = await this.allowedScopeRepo.findOne({
      where: { roleId, scopeType },
    });
    if (!entry) {
      throw new NotFoundException(
        `Allowed scope entry for role ${roleId} and scope ${scopeType} not found`,
      );
    }

    await this.allowedScopeRepo.remove(entry);
  }

  /**
   * Sets the allowed scope types for a role (replaces all existing).
   *
   * @param roleId - ID of the role.
   * @param scopeTypes - Array of scope types to allow.
   * @param updatedByUserId - ID of the user performing the action.
   * @returns Array of created RoleAllowedScope entities.
   * @throws {ForbiddenException} If caller lacks 'role-allowed-scope:set' permission.
   * @throws {NotFoundException} If role not found.
   */
  async setAllowedScopes(
    roleId: string,
    scopeTypes: ScopeType[],
    updatedByUserId?: string | null,
  ): Promise<RoleAllowedScope[]> {
    if (updatedByUserId) {
      const authResult = await this.authorizationService.authorize(
        updatedByUserId,
        'role-allowed-scope:set',
        ScopeType.GLOBAL,
        GLOBAL_SCOPE_SENTINEL,
      );
      if (!authResult.allowed) {
        throw new ForbiddenException(
          'You do not have permission to set allowed scopes for roles',
        );
      }
    }

    const role = await this.roleRepo.findOne({ where: { id: roleId } });
    if (!role) {
      throw new NotFoundException(`Role with id ${roleId} not found`);
    }

    // Use transaction to replace all entries
    const queryRunner =
      this.allowedScopeRepo.manager.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      // Remove existing
      await queryRunner.manager.delete(RoleAllowedScope, { roleId });

      // Create new entries
      const newEntries = scopeTypes.map((scopeType) =>
        this.allowedScopeRepo.create({
          roleId,
          scopeType,
          // createdBy: updatedByUserId,
        }),
      );
      const saved = await queryRunner.manager.save(newEntries);
      await queryRunner.commitTransaction();
      return saved;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Retrieves all allowed scope types for a role.
   *
   * @param roleId - ID of the role.
   * @returns Array of scope types.
   */
  async getAllowedScopesForRole(roleId: string): Promise<ScopeType[]> {
    const entries = await this.allowedScopeRepo.find({
      where: { roleId },
    });
    return entries.map((e) => e.scopeType);
  }

  /**
   * Checks if a role allows a particular scope type.
   *
   * @param roleId - ID of the role.
   * @param scopeType - Scope type to check.
   * @returns True if allowed, false otherwise.
   */
  async isScopeAllowed(roleId: string, scopeType: ScopeType): Promise<boolean> {
    const count = await this.allowedScopeRepo.count({
      where: { roleId, scopeType },
    });
    return count > 0;
  }

  /**
   * Retrieves all roles that allow a given scope type.
   *
   * @param scopeType - Scope type.
   * @returns Array of SystemRole entities.
   */
  async getRolesByAllowedScope(scopeType: ScopeType): Promise<SystemRole[]> {
    const entries = await this.allowedScopeRepo.find({
      where: { scopeType },
      relations: ['role'],
    });
    return entries.map((e) => e.role).filter((role) => role && role.isActive);
  }
}

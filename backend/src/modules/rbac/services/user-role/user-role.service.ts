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
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { GLOBAL_SCOPE_SENTINEL } from 'src/common/constants';
import { AuthorizationService } from '../authorization/authorization.service';
import { ScopeType } from 'src/common/enums';
import { SystemRole, UserRole } from 'src/database/entities';
import { RoleAllowedScopeService } from '../role-allowed-scope/role-allowed-scope.service';
import {
  ApproveUserRoleDto,
  AssignUserRoleDto,
  UserRoleFilterDto,
  YemeniApproveUserRoleDto,
} from '../../dto/dto';
import { IUserRoleService } from '../../interfaces/authorization/authorization';
import { SystemRoleService } from '../system-role/system-role.service';

@Injectable()
export class UserRoleService implements IUserRoleService {
  private readonly logger = new Logger(UserRoleService.name);

  constructor(
    @InjectRepository(UserRole)
    private readonly userRoleRepo: Repository<UserRole>,
    @InjectRepository(SystemRole)
    private readonly roleRepo: Repository<SystemRole>,
    private readonly roleAllowedScopeService: RoleAllowedScopeService,
    @Inject(forwardRef(() => SystemRoleService)) // Add forwardRef here
    private readonly systemRoleService: SystemRoleService,
    @Inject(forwardRef(() => AuthorizationService))
    private readonly authorizationService: AuthorizationService,
  ) {}

  async findOneById(
    id: string,
    includeDeleted = false,
  ): Promise<UserRole | null> {
    const query = this.userRoleRepo
      .createQueryBuilder('ur')
      .where('ur.id = :id', { id });
    if (!includeDeleted) query.andWhere('ur.deletedAt IS NULL');
    return query.getOne();
  }
  async assignRoleToUser(
    dto: AssignUserRoleDto,
    assignedByUserId?: string | null,
  ): Promise<UserRole> {
    // 1. Normalize scope
    const scopeType = dto.scopeType ?? ScopeType.GLOBAL;
    const scopeId =
      scopeType === ScopeType.GLOBAL ? GLOBAL_SCOPE_SENTINEL : dto.scopeId!;

    // 2. Authorization: check 'user-role:assign' permission in the target scope
    if (assignedByUserId) {
      const authResult = await this.authorizationService.authorize(
        assignedByUserId,
        'user-role:assign',
        scopeType,
        scopeId,
      );
      if (!authResult.allowed) {
        throw new ForbiddenException(
          'You do not have permission to assign roles in this scope',
        );
      }
    }

    // 3. Validate that the role exists and is active
    const role = await this.systemRoleService.getRoleById(dto.roleId, false);
    if (!role || !role.isActive) {
      throw new NotFoundException(
        `Role with id ${dto.roleId} not found or inactive`,
      );
    }

    this.logger.log('role', role);

    // 4. Check that the role is allowed in the requested scope type
    const isScopeAllowed = await this.roleAllowedScopeService.isScopeAllowed(
      dto.roleId,
      scopeType,
    );
    if (!isScopeAllowed) {
      throw new ForbiddenException(
        `Role ${role.roleCode} is not allowed in scope type ${scopeType}`,
      );
    }

    // 5. Precedence check: granter can only assign roles with lower precedence
    if (assignedByUserId) {
      await this.ensureCanAssignRole(
        assignedByUserId,
        role,
        scopeType,
        scopeId,
      );
    }

    // 6. Check for existing assignment (including soft‑deleted)
    const existing = await this.userRoleRepo.findOne({
      where: {
        userId: dto.userId,
        roleId: dto.roleId,
        scopeType,
        scopeId,
      },
      withDeleted: true,
    });
    if (existing) {
      if (existing.deletedAt) {
        // If soft‑deleted, we could restore it, but for simplicity we throw conflict
        throw new ConflictException(
          'This user already had this role assignment (soft‑deleted). Restore it instead.',
        );
      } else {
        throw new ConflictException('User already has this role assignment');
      }
    }

    // 7. Determine active status based on approval requirements
    const requiresApproval = dto.requiresApproval ?? false;
    const yemeniApprovalRequired = dto.yemeniApprovalRequired ?? false;
    const isActive = requiresApproval ? false : (dto.isActive ?? true);

    // 8. Create and save
    const assignment = this.userRoleRepo.create({
      ...dto,
      scopeType,
      scopeId,
      expiresAt: dto.expiresAt ?? null,
      assignmentReason: dto.assignmentReason ?? null,
      requiresApproval,
      yemeniApprovalRequired,
      isActive,
      assignedByUserId: assignedByUserId,
    });
    return this.userRoleRepo.save(assignment);
  }

  private async ensureCanAssignRole(
    granterId: string,
    targetRole: SystemRole,
    scopeType: ScopeType,
    scopeId: string,
  ): Promise<void> {
    // Super‑admin bypass? If granter has 'role:assign-any' permission, skip.
    const anyAssignAuth = await this.authorizationService.authorize(
      granterId,
      'role:assign-any',
      scopeType,
      scopeId,
    );
    if (anyAssignAuth.allowed) return;

    // Get granter's highest role precedence in this scope
    const granterAssignments = await this.userRoleRepo.find({
      where: {
        userId: granterId,
        scopeType,
        scopeId,
        isActive: true,
        deletedAt: IsNull(),
      },
      relations: ['role'],
    });
    if (granterAssignments.length === 0) {
      throw new ForbiddenException(
        'You have no roles in this scope to assign from',
      );
    }

    const granterHighestPrecedence = Math.min(
      ...granterAssignments.map((a) => a.role.precedenceLevel),
    ); // lower number = higher precedence (assuming 1 is highest)

    if (targetRole.precedenceLevel <= granterHighestPrecedence) {
      throw new ForbiddenException(
        'You cannot assign a role with equal or higher precedence than your own',
      );
    }
  }

  /**
   * Approves a user role assignment.
   */
  async approveUserRole(
    id: string,
    dto: ApproveUserRoleDto,
  ): Promise<UserRole> {
    const assignment = await this.userRoleRepo.findOne({ where: { id } });
    if (!assignment) {
      throw new NotFoundException('User role assignment not found');
    }

    // Authorization: must have 'user-role:approve' permission in the assignment's scope
    const authResult = await this.authorizationService.authorize(
      dto.approvedByUserId,
      'user-role:approve',
      assignment.scopeType,
      assignment.scopeId,
    );
    if (!authResult.allowed) {
      throw new ForbiddenException(
        'You do not have permission to approve role assignments',
      );
    }

    if (!assignment.requiresApproval) {
      throw new BadRequestException(
        'This assignment does not require approval',
      );
    }
    if (assignment.approvedByUserId) {
      throw new ConflictException('Assignment already approved');
    }

    assignment.approvedByUserId = dto.approvedByUserId;
    assignment.approvalNotes = dto.approvalNotes ?? null;
    assignment.approvedAt = new Date();

    // If no Yemeni approval is required, activate the assignment
    if (!assignment.yemeniApprovalRequired) {
      assignment.isActive = true;
    }

    return this.userRoleRepo.save(assignment);
  }
  /**
   * Finds many user role assignments matching the filter.
   */
  async findMany(filter: UserRoleFilterDto): Promise<UserRole[]> {
    const query = this.userRoleRepo.createQueryBuilder('ur');
    if (filter.userId) {
      query.andWhere('ur.userId = :userId', { userId: filter.userId });
    }
    if (filter.roleId) {
      query.andWhere('ur.roleId = :roleId', { roleId: filter.roleId });
    }
    if (filter.scopeType) {
      query.andWhere('ur.scopeType = :scopeType', {
        scopeType: filter.scopeType,
      });
    }
    if (filter.scopeId) {
      query.andWhere('ur.scopeId = :scopeId', { scopeId: filter.scopeId });
    }
    if (filter.isActive !== undefined) {
      query.andWhere('ur.isActive = :isActive', { isActive: filter.isActive });
    }
    if (filter.requiresApproval !== undefined) {
      query.andWhere('ur.requiresApproval = :requiresApproval', {
        requiresApproval: filter.requiresApproval,
      });
    }
    if (filter.approvedByUserId !== undefined) {
      if (filter.approvedByUserId === null) {
        query.andWhere('ur.approvedByUserId IS NULL');
      } else {
        query.andWhere('ur.approvedByUserId = :approvedByUserId', {
          approvedByUserId: filter.approvedByUserId,
        });
      }
    }
    if (filter.yemeniApprovalRequired !== undefined) {
      query.andWhere('ur.yemeniApprovalRequired = :yemeniApprovalRequired', {
        yemeniApprovalRequired: filter.yemeniApprovalRequired,
      });
    }
    if (!filter.includeExpired) {
      query.andWhere('(ur.expiresAt IS NULL OR ur.expiresAt > NOW())');
    }
    if (!filter.includeInactive) {
      query.andWhere('ur.isActive = true');
    }
    if (!filter.includeDeleted) {
      query.andWhere('ur.deletedAt IS NULL');
    }
    return query.getMany();
  }

  async yemeniApproveUserRole(
    id: string,
    dto: YemeniApproveUserRoleDto,
  ): Promise<UserRole> {
    const assignment = await this.userRoleRepo.findOne({ where: { id } });
    if (!assignment) {
      throw new NotFoundException('User role assignment not found');
    }

    const authResult = await this.authorizationService.authorize(
      dto.yemeniApprovedByUserId,
      'user-role:yemeni-approve',
      assignment.scopeType,
      assignment.scopeId,
    );
    if (!authResult.allowed) {
      throw new ForbiddenException(
        'You do not have permission to provide Yemeni approval',
      );
    }

    if (!assignment.yemeniApprovalRequired) {
      throw new BadRequestException(
        'This assignment does not require Yemeni approval',
      );
    }
    if (assignment.yemeniApprovedByUserId) {
      throw new ConflictException('Yemeni approval already provided');
    }

    assignment.yemeniApprovedByUserId = dto.yemeniApprovedByUserId;
    assignment.yemeniApprovedAt = new Date();

    // If no regular approval is required, activate; otherwise wait for regular approval
    if (!assignment.requiresApproval) {
      assignment.isActive = true;
    }

    return this.userRoleRepo.save(assignment);
  }

  /**
   * Revokes a user role assignment (soft delete).
   */
  async revokeUserRole(
    id: string,
    revokedByUserId?: string | null,
  ): Promise<void> {
    const assignment = await this.userRoleRepo.findOne({ where: { id } });
    if (!assignment) {
      throw new NotFoundException('User role assignment not found');
    }

    if (revokedByUserId) {
      const authResult = await this.authorizationService.authorize(
        revokedByUserId,
        'user-role:revoke',
        assignment.scopeType,
        assignment.scopeId,
      );
      if (!authResult.allowed) {
        throw new ForbiddenException(
          'You do not have permission to revoke this assignment',
        );
      }
    }

    await this.userRoleRepo.softDelete(id);
    // Optionally set revokedBy if column exists
  }

  /**
   * Finds a user role assignment by composite key.
   */
  async findOne(
    userId: string,
    roleId: string,
    scopeType: ScopeType,
    scopeId: string,
    includeDeleted = false,
  ): Promise<UserRole | null> {
    const query = this.userRoleRepo
      .createQueryBuilder('ur')
      .where('ur.userId = :userId', { userId })
      .andWhere('ur.roleId = :roleId', { roleId })
      .andWhere('ur.scopeType = :scopeType', { scopeType })
      .andWhere('ur.scopeId = :scopeId', { scopeId });
    if (!includeDeleted) {
      query.andWhere('ur.deletedAt IS NULL');
    }
    return query.getOne();
  }

  /**
   * Updates an existing user role assignment.
   */
  async updateUserRole(
    id: string,
    dto: Partial<{
      expiresAt: Date | null;
      isActive: boolean;
      assignmentReason: string | null;
    }>,
    updatedByUserId?: string | null,
  ): Promise<UserRole> {
    const assignment = await this.userRoleRepo.findOne({ where: { id } });
    if (!assignment) {
      throw new NotFoundException('User role assignment not found');
    }

    if (updatedByUserId) {
      const authResult = await this.authorizationService.authorize(
        updatedByUserId,
        'user-role:update',
        assignment.scopeType,
        assignment.scopeId,
      );
      if (!authResult.allowed) {
        throw new ForbiddenException(
          'You do not have permission to update this assignment',
        );
      }
    }

    Object.assign(assignment, dto);
    // assignment.updatedBy = updatedByUserId ?? false;
    return this.userRoleRepo.save(assignment);
  }

  /**
   * Permanently deletes a user role assignment.
   */
  async hardDeleteUserRole(
    id: string,
    deletedByUserId?: string | null,
  ): Promise<void> {
    const assignment = await this.userRoleRepo.findOne({
      where: { id },
      withDeleted: true,
    });
    if (!assignment) {
      throw new NotFoundException('User role assignment not found');
    }

    if (deletedByUserId) {
      const authResult = await this.authorizationService.authorize(
        deletedByUserId,
        'user-role:hard-delete',
        assignment.scopeType,
        assignment.scopeId,
      );
      if (!authResult.allowed) {
        throw new ForbiddenException(
          'You do not have permission to permanently delete this assignment',
        );
      }
    }

    await this.userRoleRepo.remove(assignment);
  }
  /**
   * Retrieves all active roles assigned to a user in a specific scope.
   */
  async getUserRoles(
    userId: string,
    scopeType: ScopeType,
    scopeId: string,
    includePending = false,
  ): Promise<UserRole[]> {
    const query = this.userRoleRepo
      .createQueryBuilder('ur')
      .where('ur.userId = :userId', { userId })
      .andWhere('ur.scopeType = :scopeType', { scopeType })
      .andWhere('ur.scopeId = :scopeId', { scopeId })
      .andWhere('ur.deletedAt IS NULL');

    if (!includePending) {
      // Only assignments that are active or approved (i.e., isActive = true)
      query.andWhere('ur.isActive = true');
    } else {
      // Include pending approvals (requiresApproval true but not approved)
      query.andWhere(
        '(ur.isActive = true OR (ur.requiresApproval = true AND ur.approvedByUserId IS NULL))',
      );
    }
    return query.getMany();
  }
  /**
   * Retrieves all users assigned a particular role in a scope.
   * Requires User entity – here we assume a separate User module with a User entity.
   * For simplicity, we return UserRole with user relation; adjust based on your setup.
   */
  async getUsersByRole(
    roleId: string,
    scopeType: ScopeType,
    scopeId: string,
    includeInactive = false,
  ): Promise<any[]> {
    // Ideally return User[] or UserRole with user relation
    const query = this.userRoleRepo
      .createQueryBuilder('ur')
      .innerJoinAndSelect('ur.user', 'user') // assumes user relation exists
      .where('ur.roleId = :roleId', { roleId })
      .andWhere('ur.scopeType = :scopeType', { scopeType })
      .andWhere('ur.scopeId = :scopeId', { scopeId })
      .andWhere('ur.deletedAt IS NULL');
    if (!includeInactive) {
      query.andWhere('ur.isActive = true');
    }
    const assignments = await query.getMany();
    return assignments.map((a) => a.user); // return user objects
  }

  /**
   * Checks if a user has a specific role in a given scope.
   */
  async userHasRole(
    userId: string,
    roleCode: string,
    scopeType: ScopeType,
    scopeId: string,
  ): Promise<boolean> {
    const role = await this.roleRepo.findOne({ where: { roleCode } });
    if (!role) return false;

    const count = await this.userRoleRepo
      .createQueryBuilder('ur')
      .where('ur.userId = :userId', { userId })
      .andWhere('ur.roleId = :roleId', { roleId: role.id })
      .andWhere('ur.scopeType = :scopeType', { scopeType })
      .andWhere('ur.scopeId = :scopeId', { scopeId })
      .andWhere('ur.deletedAt IS NULL')
      .andWhere('ur.isActive = true')
      .andWhere('(ur.expiresAt IS NULL OR ur.expiresAt > NOW())')
      .getCount();
    return count > 0;
  }

  deactivateExpiredAssignments(): Promise<number> {
    throw new Error('Method not implemented.');
  }
  getPendingApprovals(
    scopeType?: ScopeType,
    scopeId?: string,
  ): Promise<UserRole[]> {
    throw new Error('Method not implemented.');
  }
  getPendingYemeniApprovals(
    scopeType?: ScopeType,
    scopeId?: string,
  ): Promise<UserRole[]> {
    throw new Error('Method not implemented.');
  }
}

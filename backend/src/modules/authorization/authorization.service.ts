import {
  Injectable,
  Logger,
  ForbiddenException,
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository, IsNull, Not, ILike } from 'typeorm';

// Import entities (from your entity file)
import {
  User,
  SystemRole,
  Permission,
  RolePermission,
  UserRole,
  UserPermission,
  InstitutionMemberEntity,
  ProgramAccess,
  VulnerabilityReport,
  BountyProgram,
} from 'src/database/entities'; // adjust path

// Import the interface and its supporting types
import { IAuthorizationService } from 'src/common/interfaces/interfaces'; // adjust path
import {
  AuthorizationScope,
  RoleAssignmentOptions,
  PermissionGrantOptions,
  UserRoleAssignment,
  PermissionInterface,
  RoleInterface,
  CreateRoleRequest,
  UpdateRoleRequest,
  RoleInheritance,
  PermissionFilters,
  RoleFilters,
} from 'src/common/interfaces/responses'; // adjust path
import { ScopeType } from 'src/common/enums/enums';
import { ROLES } from 'src/common/constants';

@Injectable()
export class AuthorizationService implements IAuthorizationService {
  private readonly logger = new Logger(AuthorizationService.name);

  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,

    @InjectRepository(SystemRole)
    private roleRepo: Repository<SystemRole>,

    @InjectRepository(Permission)
    private permissionRepo: Repository<Permission>,

    @InjectRepository(RolePermission)
    private rolePermissionRepo: Repository<RolePermission>,

    @InjectRepository(UserRole)
    private userRoleRepo: Repository<UserRole>,

    @InjectRepository(UserPermission)
    private userPermissionRepo: Repository<UserPermission>,

    @InjectRepository(InstitutionMemberEntity)
    private institutionMemberRepo: Repository<InstitutionMemberEntity>,

    @InjectRepository(ProgramAccess)
    private programAccessRepo: Repository<ProgramAccess>,
    @InjectRepository(VulnerabilityReport)
    private reportRepo: Repository<VulnerabilityReport>,

    @InjectRepository(BountyProgram)
    private programRepo: Repository<BountyProgram>,
  ) {}

  // --------------------------------------------------------------------
  // Permission Checks (Core)
  // --------------------------------------------------------------------

  async checkPermission(
    userId: string,
    permission: string,
    scope?: AuthorizationScope,
  ): Promise<boolean> {
    // Get all permission codes for the user (including inherited from roles)
    const permissions = await this.getUserPermissions(userId, scope);
    return permissions.includes(permission);
  }

  async hasAnyPermission(
    userId: string,
    permissions: string[],
    scope?: AuthorizationScope,
  ): Promise<boolean> {
    const userPerms = await this.getUserPermissions(userId, scope);
    return permissions.some((p) => userPerms.includes(p));
  }

  async hasAllPermissions(
    userId: string,
    permissions: string[],
    scope?: AuthorizationScope,
  ): Promise<boolean> {
    const userPerms = await this.getUserPermissions(userId, scope);
    return permissions.every((p) => userPerms.includes(p));
  }

  async getUserPermissions(
    userId: string,
    scope?: AuthorizationScope,
  ): Promise<string[]> {
    // 1. Get permissions from roles (global + scoped)
    const rolePermissions = await this.rolePermissionRepo.find({
      where: [
        // Global role permissions
        { scopeType: ScopeType.GLOBAL, scopeId: IsNull() },
        // Scoped role permissions matching given scope
        ...(scope?.institutionId
          ? [{ scopeType: ScopeType.INSTITUTION, scopeId: scope.institutionId }]
          : []),
        ...(scope?.programId
          ? [{ scopeType: ScopeType.PROGRAM, scopeId: scope.programId }]
          : []),
      ],
      relations: ['permission'],
    });

    // 2. Get roles assigned to user (including scoped assignments)
    const userRoles = await this.userRoleRepo.find({
      where: [
        { userId, scopeType: ScopeType.GLOBAL, isActive: true },
        ...(scope?.institutionId
          ? [
              {
                userId,
                scopeType: ScopeType.INSTITUTION,
                scopeId: scope.institutionId,
                isActive: true,
              },
            ]
          : []),
        ...(scope?.programId
          ? [
              {
                userId,
                scopeType: ScopeType.PROGRAM,
                scopeId: scope.programId,
                isActive: true,
              },
            ]
          : []),
      ],
    });

    // Collect role IDs
    const roleIds = userRoles.map((ur) => ur.roleId);

    // Filter rolePermissions that belong to any of these roles
    const effectiveRolePerms = rolePermissions.filter(
      (rp) =>
        roleIds.includes(rp.roleId) &&
        (rp.expiresAt === null || rp.expiresAt > new Date()),
    );

    // 3. Get direct user permissions (overrides)
    const directPermissions = await this.userPermissionRepo.find({
      where: [
        { userId, scopeType: ScopeType.GLOBAL, isActive: true },
        ...(scope?.institutionId
          ? [
              {
                userId,
                scopeType: ScopeType.INSTITUTION,
                scopeId: scope.institutionId,
                isActive: true,
              },
            ]
          : []),
        ...(scope?.programId
          ? [
              {
                userId,
                scopeType: ScopeType.PROGRAM,
                scopeId: scope.programId,
                isActive: true,
              },
            ]
          : []),
      ],
      relations: ['permission'],
    });

    // 4. Merge and resolve overrides (allow/deny)
    const permissionMap = new Map<string, boolean>(); // true = allow, false = deny

    for (const rp of effectiveRolePerms) {
      const code = rp.permission.permissionCode;
      // Roles only grant permissions (no deny)
      if (!permissionMap.has(code)) {
        permissionMap.set(code, true);
      }
    }

    for (const up of directPermissions) {
      const code = up.permission.permissionCode;
      if (up.isDeny) {
        permissionMap.set(code, false);
      } else if (up.isAllow) {
        // Allow overrides deny? According to precedence, we might want to use the `precedence` field.
        // For simplicity, we'll say explicit allow overrides deny if precedence is higher.
        // But here we'll just set to true, and we can add logic later.
        permissionMap.set(code, true);
      }
    }

    // Return only allowed permissions (true)
    return Array.from(permissionMap.entries())
      .filter(([_, allowed]) => allowed)
      .map(([code]) => code);
  }

  // --------------------------------------------------------------------
  // Role Management
  // --------------------------------------------------------------------
  private async hasRoles(
    userId: string,
    roleCodes: string[],
  ): Promise<boolean> {
    const count = await this.userRoleRepo
      .createQueryBuilder('ur')
      .innerJoin('ur.role', 'role')
      .where('ur.user_id = :userId', { userId })
      .andWhere('ur.isActive = true')
      .andWhere('role.roleCode IN (:...roleCodes)', { roleCodes })
      .getCount();
    return count > 0;
  }

  async isAdmin(userId: string): Promise<boolean> {
    return this.hasRoles(userId, [ROLES.PLATFORM_ADMIN]);
  }

  async isComplianceOfficer(userId: string): Promise<boolean> {
    return this.hasRoles(userId, [
      ROLES.COMPLIANCE_OFFICER,
      ROLES.YEMENI_AUDITOR,
      ROLES.YEMENI_COMPLIANCE_MANAGER,
    ]);
  }

  /**
   * Check if user can view a specific vulnerability report.
   */
  async canViewReport(userId: string, reportId: string): Promise<boolean> {
    if (await this.isAdmin(userId)) return true;

    const report = await this.reportRepo.findOne({
      where: { id: reportId },
      relations: ['reporter', 'institution', 'program'],
    });
    if (!report) throw new NotFoundException('Report not found');

    // Reporter can view
    if (report.reporterId === userId) return true;

    // Assigned user can view
    if (report.assignedTo) {
      if (report.assignedTo.id === userId) return true;
    }

    // Institution member with view permission
    const membership = await this.institutionMemberRepo.findOne({
      where: {
        userId,
        institutionId: report.institutionId,
        membershipStatus: 'ACTIVE',
      },
    });
    if (membership?.canViewReports) return true;

    // Program access (if private program)
    if (report.programId) {
      const access = await this.programAccessRepo.findOne({
        where: {
          programId: report.programId,
          userId,
          isActive: true,
        },
      });
      if (access) return true;
    }

    return false;
  }
  async assignRoleToUser(
    userId: string,
    roleId: string,
    assignorId: string,
    options?: RoleAssignmentOptions,
  ): Promise<void> {
    // Check if assignor has permission to assign roles
    const canAssign = await this.checkPermission(assignorId, 'role:assign', {
      institutionId:
        options?.scopeType === 'INSTITUTION' ? options.scopeId : undefined,
      programId: options?.scopeType === 'PROGRAM' ? options.scopeId : undefined,
    });
    if (!canAssign) {
      throw new ForbiddenException(
        'You do not have permission to assign roles',
      );
    }

    // Validate role exists and is active
    const role = await this.roleRepo.findOne({
      where: { id: roleId, isActive: true },
    });
    if (!role) {
      throw new BadRequestException('Role not found or inactive');
    }

    // If scope is provided, verify it's allowed for this role
    if (options?.scopeType && options.scopeType !== 'GLOBAL') {
      // if (!role.allowedScopeTypes?.includes(options.scopeType)) {
      //   throw new BadRequestException(`Role ${role.roleCode} cannot be assigned in scope ${options.scopeType}`);
      // }
      // If institution scope, verify user is member of that institution (optional)
      if (options.scopeType === 'INSTITUTION' && options.scopeId) {
        const isMember = await this.institutionMemberRepo.findOne({
          where: {
            institutionId: options.scopeId,
            userId,
            membershipStatus: 'ACTIVE',
          },
        });
        if (!isMember) {
          throw new BadRequestException(
            'User is not a member of the specified institution',
          );
        }
      }
      // If program scope, verify user is member of owning institution (or program access)
      if (options.scopeType === 'PROGRAM' && options.scopeId) {
        // You could check program_access table or institution membership
        // For simplicity, we skip here
      }
    }

    // Check if assignment already exists and is active
    const existing = await this.userRoleRepo.findOne({
      where: {
        userId,
        roleId,
        scopeType: options?.scopeType || ScopeType.GLOBAL,
        scopeId: options?.scopeId || IsNull(),
        isActive: true,
      },
    });
    if (existing) {
      // Idempotent – already assigned
      this.logger.warn(`Role ${roleId} already assigned to user ${userId}`);
      return;
    }

    // Create new assignment
    const userRole = this.userRoleRepo.create({
      userId,
      roleId,
      assignedByUserId: assignorId,
      assignmentReason: options?.reason,
      scopeType: options?.scopeType || ScopeType.GLOBAL,
      scopeId: options?.scopeId,
      expiresAt: options?.expiresAt,
      isActive: true,
    });
    await this.userRoleRepo.save(userRole);

    this.logger.log(
      `Role ${roleId} assigned to user ${userId} by ${assignorId}`,
    );
  }

  async removeRoleFromUser(
    userId: string,
    roleId: string,
    revokerId: string,
    scope?: AuthorizationScope,
  ): Promise<void> {
    // Check revoker permission
    const canRevoke = await this.checkPermission(
      revokerId,
      'role:revoke',
      scope,
    );
    if (!canRevoke) {
      throw new ForbiddenException(
        'You do not have permission to revoke roles',
      );
    }

    // Determine scope
    const scopeType = scope?.institutionId
      ? ScopeType.INSTITUTION
      : scope?.programId
        ? ScopeType.PROGRAM
        : ScopeType.GLOBAL;
    const scopeId = scope?.institutionId || scope?.programId || IsNull();

    // Find active assignment(s)
    const assignments = await this.userRoleRepo.find({
      where: {
        userId,
        roleId,
        scopeType,
        scopeId,
        isActive: true,
      },
    });

    if (assignments.length === 0) {
      // Already removed – idempotent
      return;
    }

    // Soft delete: set isActive=false and record revoker info
    for (const ass of assignments) {
      ass.isActive = false;
      // You might also set a 'revokedAt' field, but we don't have one in entity.
      // Could add a 'deactivatedAt' field.
    }
    await this.userRoleRepo.save(assignments);

    this.logger.log(
      `Role ${roleId} revoked from user ${userId} by ${revokerId}`,
    );
  }

  async getUserRoles(
    userId: string,
    scope?: AuthorizationScope,
  ): Promise<UserRoleAssignment[]> {
    const where: any = { userId, isActive: true };
    if (scope?.institutionId) {
      where.scopeType = 'INSTITUTION';
      where.scopeId = scope.institutionId;
    } else if (scope?.programId) {
      where.scopeType = 'PROGRAM';
      where.scopeId = scope.programId;
    } else {
      where.scopeType = 'GLOBAL';
      where.scopeId = null;
    }

    const assignments = await this.userRoleRepo.find({
      where,
      relations: ['role'],
    });

    return assignments.map((ur) => ({
      roleId: ur.roleId,
      roleCode: ur.role.roleCode,
      roleName: ur.role.roleName,
      scopeType: ur.scopeType,
      scopeId: ur.scopeId,
      assignedAt: ur.assignedAt,
      expiresAt: ur.expiresAt,
      assignedBy: ur.assignedByUserId,
    }));
  }

  async hasRole(
    userId: string,
    roleCode: string,
    scope?: AuthorizationScope,
  ): Promise<boolean> {
    const role = await this.roleRepo.findOne({
      where: { roleCode, isActive: true },
    });
    if (!role) return false;

    const assignments = await this.userRoleRepo.find({
      where: {
        userId,
        roleId: role.id,
        isActive: true,
        ...(scope?.institutionId
          ? { scopeType: ScopeType.INSTITUTION, scopeId: scope.institutionId }
          : {}),
        ...(scope?.programId
          ? { scopeType: ScopeType.PROGRAM, scopeId: scope.programId }
          : {}),
      },
    });
    return assignments.length > 0;
  }

  async getUsersWithRole(
    roleId: string,
    scope?: AuthorizationScope,
  ): Promise<string[]> {
    const where: any = { roleId, isActive: true };
    if (scope?.institutionId) {
      where.scopeType = 'INSTITUTION';
      where.scopeId = scope.institutionId;
    } else if (scope?.programId) {
      where.scopeType = 'PROGRAM';
      where.scopeId = scope.programId;
    } else {
      where.scopeType = 'GLOBAL';
      where.scopeId = null;
    }

    const assignments = await this.userRoleRepo.find({
      where,
      select: ['userId'],
    });
    return assignments.map((a) => a.userId);
  }

  // --------------------------------------------------------------------
  // Direct Permission Grants (Explicit overrides)
  // --------------------------------------------------------------------

  async grantUserPermission(
    userId: string,
    permissionId: string,
    grantorId: string,
    options?: PermissionGrantOptions,
  ): Promise<void> {
    const canGrant = await this.checkPermission(grantorId, 'permission:grant', {
      institutionId:
        options?.scopeType === 'INSTITUTION' ? options.scopeId : undefined,
      programId:
        options?.scopeType === ScopeType.PROGRAM ? options.scopeId : undefined,
    });
    if (!canGrant) {
      throw new ForbiddenException(
        'You do not have permission to grant permissions',
      );
    }

    // Check if permission exists
    const perm = await this.permissionRepo.findOne({
      where: { id: permissionId, isActive: true },
    });
    if (!perm) {
      throw new BadRequestException('Permission not found or inactive');
    }

    const scopeType = options?.scopeType || ScopeType.GLOBAL;
    const scopeId = options?.scopeId || IsNull();

    // Check existing
    const existing = await this.userPermissionRepo.findOne({
      where: { userId, permissionId, scopeType, scopeId, isActive: true },
    });
    if (existing) {
      if (existing.isAllow === !options?.isDeny) {
        // Already in desired state
        return;
      }
      // Otherwise, we need to update
      existing.isAllow = !options?.isDeny;
      existing.isDeny = !!options?.isDeny;
      existing.expiresAt = options?.expiresAt || null;
      await this.userPermissionRepo.save(existing);
      return;
    }

    // const userPerm = this.userPermissionRepo.create({
    //   userId,
    //   permissionId,
    //   grantedByUserId: grantorId,
    //   grantReason: options?.reason,
    //   scopeType,
    //   scopeId: null,
    //   isAllow: !options?.isDeny,
    //   isDeny: !!options?.isDeny,
    //   expiresAt: options?.expiresAt,
    //   isActive: true,
    // });
    // await this.userPermissionRepo.save(userPerm);

    // this.logger.log(
    //   `Permission ${permissionId} granted to user ${userId} by ${grantorId}`,
    // );
  }

  async revokeUserPermission(
    userId: string,
    permissionId: string,
    revokerId: string,
    scope?: AuthorizationScope,
  ): Promise<void> {
    const canRevoke = await this.checkPermission(
      revokerId,
      'permission:revoke',
      scope,
    );
    if (!canRevoke) {
      throw new ForbiddenException(
        'You do not have permission to revoke permissions',
      );
    }

    const scopeType = scope?.institutionId
      ? ScopeType.INSTITUTION
      : scope?.programId
        ? ScopeType.PROGRAM
        : ScopeType.GLOBAL;
    const scopeId = scope?.institutionId || scope?.programId || IsNull();

    const existing = await this.userPermissionRepo.findOne({
      where: { userId, permissionId, scopeType, scopeId, isActive: true },
    });
    if (!existing) return;

    existing.isActive = false;
    // Optionally set revokedByUserId, revokedAt (would need to add field)
    await this.userPermissionRepo.save(existing);

    this.logger.log(
      `Permission ${permissionId} revoked from user ${userId} by ${revokerId}`,
    );
  }

  // --------------------------------------------------------------------
  // Role–Permission Association
  // --------------------------------------------------------------------

  async assignPermissionToRole(
    roleId: string,
    permissionId: string,
    grantorId: string,
    options?: PermissionGrantOptions,
  ): Promise<void> {
    const canAssign = await this.checkPermission(
      grantorId,
      'role:manage_permissions',
    );
    if (!canAssign) {
      throw new ForbiddenException(
        'You do not have permission to assign permissions to roles',
      );
    }

    const role = await this.roleRepo.findOne({
      where: { id: roleId, isActive: true },
    });
    if (!role) throw new BadRequestException('Role not found');

    const perm = await this.permissionRepo.findOne({
      where: { id: permissionId, isActive: true },
    });
    if (!perm) throw new BadRequestException('Permission not found');

    const scopeType = options?.scopeType || ScopeType.GLOBAL;
    const scopeId = options?.scopeId;

    const existing = await this.rolePermissionRepo.findOne({
      where: { roleId, permissionId, scopeType, scopeId, isActive: true },
    });
    if (existing) return;

    const rp = this.rolePermissionRepo.create({
      roleId,
      permissionId,
      grantedByUserId: grantorId,
      grantReason: options?.reason,
      scopeType,
      scopeId,
      expiresAt: options?.expiresAt,
      isActive: true,
    });
    await this.rolePermissionRepo.save(rp);
  }

  async removePermissionFromRole(
    roleId: string,
    permissionId: string,
    revokerId: string,
    scope?: AuthorizationScope,
  ): Promise<void> {
    const canRemove = await this.checkPermission(
      revokerId,
      'role:manage_permissions',
    );
    if (!canRemove) {
      throw new ForbiddenException(
        'You do not have permission to remove permissions from roles',
      );
    }

    const scopeType = scope?.institutionId
      ? ScopeType.INSTITUTION
      : scope?.programId
        ? ScopeType.PROGRAM
        : ScopeType.GLOBAL;
    const scopeId = scope?.institutionId || scope?.programId || IsNull();

    const existing = await this.rolePermissionRepo.findOne({
      where: { roleId, permissionId, scopeType, scopeId, isActive: true },
    });
    if (!existing) return;

    existing.isActive = false;
    await this.rolePermissionRepo.save(existing);
  }

  async getRolePermissions(
    roleId: string,
    scope?: AuthorizationScope,
  ): Promise<PermissionInterface[]> {
    const scopeType = scope?.institutionId
      ? ScopeType.INSTITUTION
      : scope?.programId
        ? ScopeType.PROGRAM
        : ScopeType.GLOBAL;
    const scopeId = scope?.institutionId || scope?.programId || IsNull();

    const rps = await this.rolePermissionRepo.find({
      where: { roleId, scopeType, scopeId, isActive: true },
      relations: ['permission'],
    });

    return rps.map((rp) => this.mapPermissionEntity(rp.permission));
  }

  // --------------------------------------------------------------------
  // Resource Ownership Checks
  // --------------------------------------------------------------------

  async checkResourcePermission(
    userId: string,
    resourceOwnerId: string,
    permissionAny: string,
    permissionOwn: string,
    scope?: AuthorizationScope,
  ): Promise<boolean> {
    if (userId === resourceOwnerId) {
      return this.checkPermission(userId, permissionOwn, scope);
    } else {
      return this.checkPermission(userId, permissionAny, scope);
    }
  }

  // --------------------------------------------------------------------
  // Role & Permission Metadata
  // --------------------------------------------------------------------

  async listPermissions(
    filters?: PermissionFilters,
  ): Promise<PermissionInterface[]> {
    const where: any = {};
    if (filters?.category) where.permissionCategory = filters.category;
    if (filters?.riskLevel) where.riskLevel = filters.riskLevel;
    if (filters?.isActive !== undefined) where.isActive = filters.isActive;
    if (filters?.search) {
      // Use ILIKE for case-insensitive search (PostgreSQL)
      where.permissionCode = ILike(`%${filters.search}%`);
      // Or you can use query builder for OR conditions
    }
    const permissions = await this.permissionRepo.find({ where });
    return permissions.map((p) => this.mapPermissionEntity(p));
  }

  async listRoles(filters?: RoleFilters): Promise<RoleInterface[]> {
    const where: any = {};
    if (filters?.isSystemRole !== undefined)
      where.isSystemRole = filters.isSystemRole;
    if (filters?.isDefaultRole !== undefined)
      where.isDefaultRole = filters.isDefaultRole;
    if (filters?.isActive !== undefined) where.isActive = filters.isActive;
    if (filters?.allowedScopeType) {
      // allowedScopeTypes is an array, so we need to check if it contains the value
      // This is PostgreSQL specific (using @> operator)
      where.allowedScopeTypes = In([filters.allowedScopeType]);
    }
    if (filters?.search) {
      where.roleCode = ILike(`%${filters.search}%`);
    }
    const roles = await this.roleRepo.find({ where });
    return roles.map((r) => this.mapRoleEntity(r));
  }

  async createRole(
    data: CreateRoleRequest,
    creatorId: string,
  ): Promise<RoleInterface> {
    const canCreate = await this.checkPermission(creatorId, 'role:create');
    if (!canCreate) {
      throw new ForbiddenException(
        'You do not have permission to create roles',
      );
    }

    // Check for existing role code
    const existing = await this.roleRepo.findOne({
      where: { roleCode: data.code },
    });
    if (existing) {
      throw new ConflictException(`Role with code ${data.code} already exists`);
    }

    const role = this.roleRepo.create({
      roleCode: data.code,
      roleName: data.name,
      roleNameArabic: data.nameArabic,
      description: data.description,
      descriptionArabic: data.descriptionArabic,
      allowedScopeTypes: data.allowedScopeTypes || ['GLOBAL'],
      isSystemRole: data.isSystemRole || false,
      isDefaultRole: data.isDefaultRole || false,
      precedenceLevel: data.precedenceLevel || 100,
      requiresYemeniVerification: data.requiresYemeniVerification || false,
      verificationLevelRequired: data.verificationLevelRequired || 'NONE',
      isActive: true,
    });
    const saved = await this.roleRepo.save(role);
    return this.mapRoleEntity(saved);
  }

  async updateRole(
    roleId: string,
    data: UpdateRoleRequest,
    updaterId: string,
  ): Promise<RoleInterface> {
    const canUpdate = await this.checkPermission(updaterId, 'role:update');
    if (!canUpdate) {
      throw new ForbiddenException(
        'You do not have permission to update roles',
      );
    }

    const role = await this.roleRepo.findOne({ where: { id: roleId } });
    if (!role) throw new BadRequestException('Role not found');
    if (role.isSystemRole && data.isActive === false) {
      throw new BadRequestException('Cannot deactivate a system role');
    }

    Object.assign(role, {
      roleName: data.name ?? role.roleName,
      roleNameArabic: data.nameArabic ?? role.roleNameArabic,
      description: data.description ?? role.description,
      descriptionArabic: data.descriptionArabic ?? role.descriptionArabic,
      allowedScopeTypes: data.allowedScopeTypes ?? role.allowedScopeTypes,
      isDefaultRole: data.isDefaultRole ?? role.isDefaultRole,
      precedenceLevel: data.precedenceLevel ?? role.precedenceLevel,
      requiresYemeniVerification:
        data.requiresYemeniVerification ?? role.requiresYemeniVerification,
      verificationLevelRequired:
        data.verificationLevelRequired ?? role.verificationLevelRequired,
      isActive: data.isActive ?? role.isActive,
    });

    const saved = await this.roleRepo.save(role);
    return this.mapRoleEntity(saved);
  }

  async deleteRole(roleId: string, deleterId: string): Promise<void> {
    const canDelete = await this.checkPermission(deleterId, 'role:delete');
    if (!canDelete) {
      throw new ForbiddenException(
        'You do not have permission to delete roles',
      );
    }

    const role = await this.roleRepo.findOne({ where: { id: roleId } });
    if (!role) return;
    if (role.isSystemRole) {
      throw new BadRequestException('Cannot delete a system role');
    }

    // Soft delete: mark inactive
    role.isActive = false;
    await this.roleRepo.save(role);
  }

  // --------------------------------------------------------------------
  // Role Inheritance
  // --------------------------------------------------------------------

  async setRoleInheritance(
    roleId: string,
    inheritsFromRoleId: string | null,
    updaterId: string,
  ): Promise<void> {
    const canManage = await this.checkPermission(updaterId, 'role:manage');
    if (!canManage) {
      throw new ForbiddenException(
        'You do not have permission to set role inheritance',
      );
    }

    // This would require a `inheritsFromRoleId` field on SystemRole, which we don't have.
    // You would need to extend the entity. For now, we'll skip implementation.
    throw new Error('Role inheritance not implemented');
  }

  async getRoleInheritance(roleId: string): Promise<RoleInheritance> {
    // Not implemented
    throw new Error('Role inheritance not implemented');
  }

  // --------------------------------------------------------------------
  // Program‑Specific Convenience Methods
  // --------------------------------------------------------------------

  async assignProgramRole(
    userId: string,
    roleId: string,
    programId: string,
    assignorId: string,
    options?: Omit<RoleAssignmentOptions, 'scopeType' | 'scopeId'>,
  ): Promise<void> {
    await this.assignRoleToUser(userId, roleId, assignorId, {
      ...options,
      scopeType: ScopeType.PROGRAM,
      scopeId: programId,
    });
  }

  async removeProgramRole(
    userId: string,
    roleId: string,
    programId: string,
    revokerId: string,
  ): Promise<void> {
    await this.removeRoleFromUser(userId, roleId, revokerId, { programId });
  }

  async getUsersWithProgramRole(
    roleId: string,
    programId: string,
  ): Promise<string[]> {
    return this.getUsersWithRole(roleId, { programId });
  }

  async getUserProgramRoles(
    userId: string,
    programId: string,
  ): Promise<UserRoleAssignment[]> {
    return this.getUserRoles(userId, { programId });
  }

  async checkProgramPermission(
    userId: string,
    permission: string,
    programId: string,
  ): Promise<boolean> {
    return this.checkPermission(userId, permission, { programId });
  }

  async getUserProgramPermissions(
    userId: string,
    programId: string,
  ): Promise<string[]> {
    return this.getUserPermissions(userId, { programId });
  }

  async isProgramRole(roleId: string): Promise<boolean> {
    const role = await this.roleRepo.findOne({
      where: { id: roleId, isActive: true },
    });
    return role?.allowedScopeTypes?.includes('PROGRAM') ?? false;
  }

  async getProgramRoles(): Promise<RoleInterface[]> {
    const roles = await this.roleRepo.find({
      where: { isActive: true },
    });
    return roles
      .filter((r) => r.allowedScopeTypes?.includes('PROGRAM'))
      .map((r) => this.mapRoleEntity(r));
  }

  // --------------------------------------------------------------------
  // High‑Level Program Permission Checks (Convenience)
  // --------------------------------------------------------------------

  async canManageProgram(userId: string, programId: string): Promise<boolean> {
    return this.checkPermission(userId, 'program:manage', { programId });
  }

  async canReviewProgramReports(
    userId: string,
    programId: string,
  ): Promise<boolean> {
    return this.checkPermission(userId, 'program:review_reports', {
      programId,
    });
  }

  async canTriageProgramReports(
    userId: string,
    programId: string,
  ): Promise<boolean> {
    return this.checkPermission(userId, 'program:triage', { programId });
  }

  async canViewProgramReports(
    userId: string,
    programId: string,
  ): Promise<boolean> {
    return this.checkPermission(userId, 'program:view_reports', { programId });
  }

  async canManageProgramAccess(
    userId: string,
    programId: string,
  ): Promise<boolean> {
    return this.checkPermission(userId, 'program:manage_access', { programId });
  }

  // --------------------------------------------------------------------
  // Private mapping helpers
  // --------------------------------------------------------------------

  private mapPermissionEntity(entity: any): PermissionInterface {
    return {
      id: entity.id,
      code: entity.permissionCode,
      name: entity.permissionName,
      nameArabic: entity.permissionNameArabic,
      description: entity.description,
      descriptionArabic: entity.descriptionArabic,
      category: entity.permissionCategory,
      riskLevel: entity.riskLevel,
      requiresYemeniApproval: entity.requiresYemeniApproval,
      isActive: entity.isActive,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }

  private mapRoleEntity(entity: any): RoleInterface {
    return {
      id: entity.id,
      code: entity.roleCode,
      name: entity.roleName,
      nameArabic: entity.roleNameArabic,
      description: entity.description,
      descriptionArabic: entity.descriptionArabic,
      allowedScopeTypes: entity.allowedScopeTypes || ['GLOBAL'],
      isSystemRole: entity.isSystemRole,
      isDefaultRole: entity.isDefaultRole,
      precedenceLevel: entity.precedenceLevel,
      requiresYemeniVerification: entity.requiresYemeniVerification,
      verificationLevelRequired: entity.verificationLevelRequired,
      isActive: entity.isActive,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }
}

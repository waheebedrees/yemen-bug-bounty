import {
  User,
  SystemRole,
  Permission,
  RolePermission,
  UserRole,
  UserPermission,
  Institution,
  InstitutionMemberEntity,
  BountyProgram,
} from 'src/database/entities'; // adjust path
// ============================================================================
// IMPLEMENTATION: AUTHORIZATION SERVICE
// ============================================================================

import {
  Injectable,
  ForbiddenException,
  BadRequestException,
  ConflictException,
  Inject,
  forwardRef,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  In,
  Repository,
  DataSource,
  EntityManager,
  ILike,
  MoreThan,
  IsNull,
} from 'typeorm';
import {
  IAuthorizationService,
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
} from './interfaces'; // adjust path

@Injectable()
export class AuthorizationService implements IAuthorizationService {
  private readonly logger = new Logger(AuthorizationService.name);

  constructor(
    @InjectRepository(SystemRole)
    private roleRepo: Repository<SystemRole>,
    @InjectRepository(Permission)
    private permissionRepo: Repository<Permission>,
    @InjectRepository(UserRole)
    private userRoleRepo: Repository<UserRole>,
    @InjectRepository(UserPermission)
    private userPermissionRepo: Repository<UserPermission>,
    @InjectRepository(RolePermission)
    private rolePermissionRepo: Repository<RolePermission>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectRepository(Institution)
    private institutionRepo: Repository<Institution>,
    @InjectRepository(BountyProgram)
    private programRepo: Repository<BountyProgram>,
    private dataSource: DataSource,
    // Optional: inject audit service
    // private auditService: IAuditService,
  ) {}

  // --------------------------------------------------------------------
  // Helper methods
  // --------------------------------------------------------------------

  /**
   * Normalize scope to database query conditions.
   * Returns { scopeType, scopeId }.
   */
  private normalizeScope(scope?: AuthorizationScope): {
    scopeType: string;
    scopeId: string | null;
  } {
    if (!scope) return { scopeType: 'GLOBAL', scopeId: null };
    if (scope.programId) {
      return { scopeType: 'PROGRAM', scopeId: scope.programId };
    }
    if (scope.institutionId) {
      return { scopeType: 'INSTITUTION', scopeId: scope.institutionId };
    }
    return { scopeType: 'GLOBAL', scopeId: null };
  }

  /**
   * Recursively collect all permission codes for a role, including inherited.
   */

  private async getRolePermissionsRecursive(
    roleId: string,
    visited = new Set<string>(),
  ): Promise<string[]> {
    if (visited.has(roleId)) return [];
    visited.add(roleId);

    const role = await this.roleRepo.findOne({
      where: { id: roleId },
      relations: ['parentRole'], // we need parentRole to navigate the chain
    });
    if (!role) return [];

    const rolePerms = await this.rolePermissionRepo.find({
      where: { roleId, isActive: true },
      relations: ['permission'],
    });
    const directPermissions = rolePerms.map(
      (rp) => rp.permission.permissionCode,
    );

    let inheritedPermissions: string[] = [];
    if (role.parentRoleId) {
      inheritedPermissions = await this.getRolePermissionsRecursive(
        role.parentRoleId,
        visited,
      );
    }

    return [...new Set([...directPermissions, ...inheritedPermissions])];
  }
  /**
   * Get all permissions for a user within a scope.
   * Returns { granted: Set<string>, denied: Set<string> }.
   */
  private async getUserPermissionsAggregated(
    userId: string,
    scope?: AuthorizationScope,
  ): Promise<{ granted: Set<string>; denied: Set<string> }> {
    const { scopeType, scopeId } = this.normalizeScope(scope);
    const granted = new Set<string>();
    const denied = new Set<string>();

    // 1. Role‑based permissions (active roles, not expired)
    const userRoles = await this.userRoleRepo.find({
      where: [
        {
          userId,
          scopeType,
          scopeId: scopeId ?? undefined,
          isActive: true,
          expiresAt: IsNull(), // never expires
        },
        {
          userId,
          scopeType,
          scopeId: scopeId ?? undefined,
          isActive: true,
          expiresAt: MoreThan(new Date()), // not expired yet
        },
      ],
      relations: ['role'], // we don't need role.permissions here because we fetch via RolePermission
    });

    for (const ur of userRoles) {
      const rolePerms = await this.getRolePermissionsRecursive(ur.roleId);
      rolePerms.forEach((p) => granted.add(p));
    }

    // 2. Direct user permissions (explicit grants/denials, active and not expired)
    const userPerms = await this.userPermissionRepo.find({
      where: [
        {
          userId,
          scopeType,
          scopeId: scopeId ?? undefined,
          isActive: true,
          expiresAt: IsNull(),
        },
        {
          userId,
          scopeType,
          scopeId: scopeId ?? undefined,
          isActive: true,
          expiresAt: MoreThan(new Date()),
        },
      ],
      relations: ['permission'],
    });

    for (const up of userPerms) {
      if (up.isDeny) {
        denied.add(up.permission.permissionCode);
      } else {
        granted.add(up.permission.permissionCode);
      }
    }

    // Denials override grants
    denied.forEach((p) => granted.delete(p));

    return { granted, denied };
  }

  // --------------------------------------------------------------------
  // Permission Checks
  // --------------------------------------------------------------------

  async checkPermission(
    userId: string,
    permission: string,
    scope?: AuthorizationScope,
  ): Promise<boolean> {
    const { granted } = await this.getUserPermissionsAggregated(userId, scope);
    return granted.has(permission);
  }

  async hasAnyPermission(
    userId: string,
    permissions: string[],
    scope?: AuthorizationScope,
  ): Promise<boolean> {
    const { granted } = await this.getUserPermissionsAggregated(userId, scope);
    return permissions.some((p) => granted.has(p));
  }

  async hasAllPermissions(
    userId: string,
    permissions: string[],
    scope?: AuthorizationScope,
  ): Promise<boolean> {
    const { granted } = await this.getUserPermissionsAggregated(userId, scope);
    return permissions.every((p) => granted.has(p));
  }

  async getUserPermissions(
    userId: string,
    scope?: AuthorizationScope,
  ): Promise<string[]> {
    const { granted } = await this.getUserPermissionsAggregated(userId, scope);
    return Array.from(granted);
  }

  // --------------------------------------------------------------------
  // Role Management
  // --------------------------------------------------------------------

  async assignRoleToUser(
    userId: string,
    roleId: string,
    assignorId: string,
    options?: RoleAssignmentOptions,
  ): Promise<void> {
    // Check if role exists and is active
    const role = await this.roleRepo.findOne({
      where: { id: roleId, isActive: true },
    });
    if (!role)
      throw new NotFoundException(`Role ${roleId} not found or inactive`);

    // Validate scope type matches role's allowedScopeTypes
    const scopeType = options?.scopeType || 'GLOBAL';
    if (!role.allowedScopeTypes.includes(scopeType)) {
      throw new BadRequestException(
        `Role ${role.roleCode} cannot be assigned in scope ${scopeType}`,
      );
    }

    // Check if assignment already exists (non-expired)
    const existing = await this.userRoleRepo.findOne({
      where: {
        userId,
        roleId,
        scopeType,
        scopeId: options?.scopeId || IsNull(),
        expiresAt: IsNull() || MoreThan(new Date()),
      },
    });
    if (existing) {
      throw new ConflictException(
        'User already has this role in the given scope',
      );
    }

    const userRole = this.userRoleRepo.create({
      userId,
      roleId,
      assignedByUserId: assignorId,
      assignedAt: new Date(),
      scopeType,
      scopeId: options?.scopeId,
      // expiresAt: options?.expiresAt || null,
    });
    await this.userRoleRepo.save(userRole);
    this.logger.log(
      `Assigned role ${roleId} to user ${userId} in scope ${scopeType}:${options?.scopeId || 'global'} by ${assignorId}`,
    );
  }

  async removeRoleFromUser(
    userId: string,
    roleId: string,
    revokerId: string,
    scope?: AuthorizationScope,
  ): Promise<void> {
    const canRevoke = await this.checkPermission(
      revokerId,
      'role:revoke',
      scope,
    );
    if (!canRevoke)
      throw new ForbiddenException(
        'You do not have permission to revoke roles',
      );

    const { scopeType, scopeId } = this.normalizeScope(scope);

    const userRole = await this.userRoleRepo.findOne({
      where: {
        userId,
        roleId,
        scopeType,
        scopeId: scopeId ?? IsNull(),
        isActive: true,
      },
    });
    if (!userRole) return; // idempotent, nothing to remove

    userRole.isActive = false;
    // Optionally set revoked at and by
    await this.userRoleRepo.save(userRole);

    // Audit
  }

  async getUserRoles(
    userId: string,
    scope?: AuthorizationScope,
  ): Promise<UserRoleAssignment[]> {
    const { scopeType, scopeId } = this.normalizeScope(scope);

    const userRoles = await this.userRoleRepo.find({
      where: {
        userId,
        scopeType,
        scopeId: scopeId ?? IsNull(),
        isActive: true,
      },
      relations: ['role'],
    });

    return userRoles.map((ur) => ({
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
    const roles = await this.getUserRoles(userId, scope);
    return roles.some((r) => r.roleCode === roleCode);
  }

  async getUsersWithRole(
    roleId: string,
    scope?: AuthorizationScope,
  ): Promise<string[]> {
    const { scopeType, scopeId } = this.normalizeScope(scope);

    const userRoles = await this.userRoleRepo.find({
      where: {
        roleId,
        scopeType,
        scopeId: scopeId ?? IsNull(),
        isActive: true,
      },
    });
    return userRoles.map((ur) => ur.userId);
  }

  // --------------------------------------------------------------------
  // Direct Permission Grants
  // --------------------------------------------------------------------

  async grantUserPermission(
    userId: string,
    permissionId: string,
    grantorId: string,
    options?: PermissionGrantOptions,
  ): Promise<void> {
    const permission = await this.permissionRepo.findOne({
      where: { id: permissionId, isActive: true },
    });
    if (!permission)
      throw new NotFoundException(
        `Permission ${permissionId} not found or inactive`,
      );

    const { scopeType, scopeId } = options
      ? { scopeType: options.scopeType, scopeId: options.scopeId }
      : { scopeType: 'GLOBAL', scopeId: null };

    const existing = await this.userPermissionRepo.findOne({
      where: {
        userId,
        permissionId,
        scopeType,
        scopeId: options?.scopeId || IsNull(),
        expiresAt: IsNull() || MoreThan(new Date()),
      },
    });
    if (existing) {
      throw new ConflictException(
        'User already has this permission in the given scope',
      );
    }

    const userPerm = this.userPermissionRepo.create({
      userId,
      permissionId,
      grantedByUserId: grantorId,
      grantReason: options?.reason,
      scopeType,
      scopeId: scopeId ?? null,
      isAllow: !options?.isDeny,
      isDeny: !!options?.isDeny,
      expiresAt: options?.expiresAt,
      isActive: true,
    });
    await this.userPermissionRepo.save(userPerm);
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
    if (!canRevoke) throw new ForbiddenException('Cannot revoke permissions');

    const { scopeType, scopeId } = this.normalizeScope(scope);

    const userPerm = await this.userPermissionRepo.findOne({
      where: {
        userId,
        permissionId,
        scopeType,
        scopeId: scopeId ?? IsNull(),
        isActive: true,
      },
    });
    if (!userPerm) return;

    userPerm.isActive = false;
    await this.userPermissionRepo.save(userPerm);

    // Audit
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
    const canManage = await this.checkPermission(grantorId, 'role:manage');
    if (!canManage)
      throw new ForbiddenException('Cannot manage role permissions');

    const role = await this.roleRepo.findOne({
      where: { id: roleId, isActive: true },
    });
    if (!role) throw new BadRequestException('Role not found');

    const perm = await this.permissionRepo.findOne({
      where: { id: permissionId, isActive: true },
    });
    if (!perm) throw new BadRequestException('Permission not found');

    const { scopeType, scopeId } = options
      ? { scopeType: options.scopeType, scopeId: options.scopeId }
      : { scopeType: 'GLOBAL', scopeId: null };

    const existing = await this.rolePermissionRepo.findOne({
      where: {
        roleId,
        permissionId,
        scopeType,
        scopeId: scopeId || IsNull(),
        isActive: true,
      },
    });
    if (existing)
      throw new ConflictException('Permission already assigned to role');

    const rp = this.rolePermissionRepo.create({
      roleId,
      permissionId,
      grantedByUserId: grantorId,
      grantReason: options?.reason,
      scopeType,
      scopeId: scopeId ?? null,
      isActive: true,
    });
    await this.rolePermissionRepo.save(rp);

    // Audit
  }

  async removePermissionFromRole(
    roleId: string,
    permissionId: string,
    revokerId: string,
    scope?: AuthorizationScope,
  ): Promise<void> {
    const canManage = await this.checkPermission(revokerId, 'role:manage');
    if (!canManage)
      throw new ForbiddenException('Cannot manage role permissions');

    const { scopeType, scopeId } = this.normalizeScope(scope);

    const rp = await this.rolePermissionRepo.findOne({
      where: {
        roleId,
        permissionId,
        scopeType,
        scopeId: scopeId || IsNull(),
        isActive: true,
      },
    });
    if (!rp) return;

    rp.isActive = false;
    await this.rolePermissionRepo.save(rp);

    // Audit
  }

  async getRolePermissions(
    roleId: string,
    scope?: AuthorizationScope,
  ): Promise<PermissionInterface[]> {
    const { scopeType, scopeId } = this.normalizeScope(scope);

    const rolePerms = await this.rolePermissionRepo.find({
      where: {
        roleId,
        scopeType,
        scopeId: scopeId || IsNull(),
        isActive: true,
      },
      relations: ['permission'],
    });

    return rolePerms.map((rp) => this.mapPermissionToInterface(rp.permission));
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
    const qb = this.permissionRepo.createQueryBuilder('p');
    if (filters?.category)
      qb.andWhere('p.permissionCategory = :category', {
        category: filters.category,
      });
    if (filters?.riskLevel)
      qb.andWhere('p.riskLevel = :riskLevel', { riskLevel: filters.riskLevel });
    if (filters?.isActive !== undefined)
      qb.andWhere('p.isActive = :isActive', { isActive: filters.isActive });
    if (filters?.search) {
      qb.andWhere(
        '(p.permissionCode ILIKE :search OR p.permissionName ILIKE :search)',
        {
          search: `%${filters.search}%`,
        },
      );
    }
    const perms = await qb.getMany();
    return perms.map((p) => this.mapPermissionToInterface(p));
  }

  async listRoles(filters?: RoleFilters): Promise<RoleInterface[]> {
    const qb = this.roleRepo.createQueryBuilder('r');
    if (filters?.isSystemRole !== undefined)
      qb.andWhere('r.isSystemRole = :isSystemRole', {
        isSystemRole: filters.isSystemRole,
      });
    if (filters?.isDefaultRole !== undefined)
      qb.andWhere('r.isDefaultRole = :isDefaultRole', {
        isDefaultRole: filters.isDefaultRole,
      });
    if (filters?.isActive !== undefined)
      qb.andWhere('r.isActive = :isActive', { isActive: filters.isActive });
    if (filters?.allowedScopeType) {
      qb.andWhere(':allowedScopeType = ANY(r.allowedScopeTypes)', {
        allowedScopeType: filters.allowedScopeType,
      });
    }
    if (filters?.search) {
      qb.andWhere('(r.roleCode ILIKE :search OR r.roleName ILIKE :search)', {
        search: `%${filters.search}%`,
      });
    }
    const roles = await qb.getMany();
    return roles.map((r) => this.mapRoleToInterface(r));
  }

  async createRole(
    data: CreateRoleRequest,
    creatorId: string,
  ): Promise<RoleInterface> {
    const canCreate = await this.checkPermission(creatorId, 'role:create');
    if (!canCreate) throw new ForbiddenException('Cannot create roles');

    // Check code uniqueness
    const existing = await this.roleRepo.findOne({
      where: { roleCode: data.code },
    });
    if (existing) throw new ConflictException('Role code already exists');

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

    // Audit
    return this.mapRoleToInterface(saved);
  }

  async updateRole(
    roleId: string,
    data: UpdateRoleRequest,
    updaterId: string,
  ): Promise<RoleInterface> {
    const canUpdate = await this.checkPermission(updaterId, 'role:update');
    if (!canUpdate) throw new ForbiddenException('Cannot update roles');

    const role = await this.roleRepo.findOne({ where: { id: roleId } });
    if (!role) throw new BadRequestException('Role not found');

    if (
      role.isSystemRole &&
      Object.keys(data).some((k) => !['isActive'].includes(k))
    ) {
      // Allow only isActive changes for system roles, or block entirely
      throw new ForbiddenException('System roles cannot be modified');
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

    // Audit
    return this.mapRoleToInterface(saved);
  }

  async deleteRole(roleId: string, deleterId: string): Promise<void> {
    const canDelete = await this.checkPermission(deleterId, 'role:delete');
    if (!canDelete) throw new ForbiddenException('Cannot delete roles');

    const role = await this.roleRepo.findOne({ where: { id: roleId } });
    if (!role) return;

    if (role.isSystemRole) {
      throw new BadRequestException('System roles cannot be deleted');
    }

    // Soft delete: set isActive = false
    role.isActive = false;
    role.deprecatedAt = new Date();
    await this.roleRepo.save(role);

    // Also deactivate related assignments? Or keep for history.
    // Optionally cascade deactivate user roles and role permissions
    await this.userRoleRepo.update(
      { roleId, isActive: true },
      { isActive: false },
    );
    await this.rolePermissionRepo.update(
      { roleId, isActive: true },
      { isActive: false },
    );

    // Audit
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
    if (!canManage)
      throw new ForbiddenException('Cannot manage role inheritance');

    const role = await this.roleRepo.findOne({ where: { id: roleId } });
    if (!role) throw new BadRequestException('Role not found');

    if (inheritsFromRoleId === null) {
      role.parentRoleId = null;
    } else {
      // Check target role exists
      const parent = await this.roleRepo.findOne({
        where: { id: inheritsFromRoleId, isActive: true },
      });
      if (!parent) throw new BadRequestException('Parent role not found');

      // Detect circular dependency
      if (await this.wouldCreateCycle(roleId, inheritsFromRoleId)) {
        throw new BadRequestException('Circular inheritance detected');
      }
      role.parentRoleId = inheritsFromRoleId;
    }

    await this.roleRepo.save(role);
    // Audit
  }

  private async wouldCreateCycle(
    roleId: string,
    parentId: string,
  ): Promise<boolean> {
    if (roleId === parentId) return true;
    let current = parentId;
    const visited = new Set<string>();
    while (current) {
      if (visited.has(current)) return true; // cycle
      visited.add(current);
      const role = await this.roleRepo.findOne({
        where: { id: current },
        select: ['parentRoleId'],
      });
      if (role?.parentRoleId) {
        current = role?.parentRoleId;
        if (current === roleId) return true;
      }
    }
    return false;
  }

  async getRoleInheritance(roleId: string): Promise<RoleInheritance> {
    const role = await this.roleRepo.findOne({ where: { id: roleId } });
    if (!role) throw new NotFoundException(`Role ${roleId} not found`);

    const inheritedPermissions = await this.getRolePermissionsRecursive(roleId);
    return {
      inheritsFromRoleId: role.inheritsFromRoleId,
      inheritedPermissions,
    };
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
    // Check if role is allowed in program scope
    const isProgramRole = await this.isProgramRole(roleId);
    if (!isProgramRole) {
      throw new BadRequestException('Role cannot be assigned in program scope');
    }

    // Verify program exists and user is member of owning institution? (optional)
    const program = await this.programRepo.findOne({
      where: { id: programId },
      relations: ['institution'],
    });
    if (!program) throw new BadRequestException('Program not found');

    // Optional: check user is member of institution
    const member = await this.userRoleRepo.findOne({
      where: {
        userId,
        scopeType: 'INSTITUTION',
        scopeId: program.institutionId,
        isActive: true,
      },
    });
    if (!member) {
      throw new BadRequestException(
        'User is not a member of the owning institution',
      );
    }

    await this.assignRoleToUser(userId, roleId, assignorId, {
      ...options,
      scopeType: 'PROGRAM',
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
    return role?.allowedScopeTypes.includes('PROGRAM') ?? false;
  }

  async getProgramRoles(): Promise<RoleInterface[]> {
    const roles = await this.roleRepo.find({
      where: { isActive: true },
    });
    return roles
      .filter((r) => r.allowedScopeTypes.includes('PROGRAM'))
      .map((r) => this.mapRoleToInterface(r));
  }

  // --------------------------------------------------------------------
  // High‑Level Program Permission Checks
  // --------------------------------------------------------------------

  async canManageProgram(userId: string, programId: string): Promise<boolean> {
    return this.checkProgramPermission(userId, 'program:manage', programId);
  }

  async canReviewProgramReports(
    userId: string,
    programId: string,
  ): Promise<boolean> {
    return this.checkProgramPermission(
      userId,
      'program:review_reports',
      programId,
    );
  }

  async canTriageProgramReports(
    userId: string,
    programId: string,
  ): Promise<boolean> {
    return this.checkProgramPermission(userId, 'program:triage', programId);
  }

  async canViewProgramReports(
    userId: string,
    programId: string,
  ): Promise<boolean> {
    return this.checkProgramPermission(
      userId,
      'program:view_reports',
      programId,
    );
  }

  async canManageProgramAccess(
    userId: string,
    programId: string,
  ): Promise<boolean> {
    return this.checkProgramPermission(
      userId,
      'program:manage_access',
      programId,
    );
  }

  // --------------------------------------------------------------------
  // Mapping helpers
  // --------------------------------------------------------------------

  private mapPermissionToInterface(perm: Permission): PermissionInterface {
    return {
      id: perm.id,
      code: perm.permissionCode,
      name: perm.permissionName,
      nameArabic: perm.permissionNameArabic,
      description: perm.description,
      descriptionArabic: perm.descriptionArabic,
      category: perm.permissionCategory,
      riskLevel: perm.riskLevel as any, // cast if needed
      requiresYemeniApproval: perm.requiresYemeniApproval,
      isActive: perm.isActive,
      createdAt: perm.createdAt,
      updatedAt: perm.updatedAt,
    };
  }

  private mapRoleToInterface(role: SystemRole): RoleInterface {
    return {
      id: role.id,
      code: role.roleCode,
      name: role.roleName,
      nameArabic: role.roleNameArabic,
      description: role.description,
      descriptionArabic: role.descriptionArabic,
      allowedScopeTypes: role.allowedScopeTypes as any,
      isSystemRole: role.isSystemRole,
      isDefaultRole: role.isDefaultRole,
      precedenceLevel: role.precedenceLevel,
      requiresYemeniVerification: role.requiresYemeniVerification,
      verificationLevelRequired: role.verificationLevelRequired as any,
      isActive: role.isActive,
      createdAt: role.createdAt,
      updatedAt: role.updatedAt,
    };
  }
}

// ============================================================
// Service Interfaces for RBAC Entities
// ============================================================

import { PermissionRiskLevel, ScopeType } from 'src/common/enums';
import {
  SystemRole,
  Permission,
  RolePermission,
  RoleAllowedScope,
  UserRole,
  UserPermission,
  User,
} from 'src/database/entities'; // adjust path as needed
import {
  AssignUserRoleDto,
  RolePermissionFilterDto,
  UserPermissionFilterDto,
} from '../../dto/dto';

/**
 * Data required to create a new system role.
 */
export interface CreateSystemRoleDto {
  roleCode: string;
  roleName: string;
  roleNameArabic?: string | null;
  description?: string | null;
  descriptionArabic?: string | null;
  isSystemRole?: boolean; // default false
  isDefaultRole?: boolean; // default false
  precedenceLevel?: number; // default 100
  requiresYemeniVerification?: boolean; // default false
  verificationLevelRequired?: string; // default 'NONE'
  isActive?: boolean; // default true
  allowedScopeTypes?: ScopeType[]; // optional; will create RoleAllowedScope entries
}

/**
 * Data for updating an existing system role.
 * All fields are optional; omitted fields remain unchanged.
 */
export interface UpdateSystemRoleDto {
  roleName?: string;
  roleNameArabic?: string | null;
  description?: string | null;
  descriptionArabic?: string | null;
  isDefaultRole?: boolean;
  precedenceLevel?: number;
  requiresYemeniVerification?: boolean;
  verificationLevelRequired?: string;
  isActive?: boolean;
  // allowedScopeTypes handled separately via RoleAllowedScopeService
}

/**
 * Service interface for managing system roles.
 */
export interface ISystemRoleService {
  /**
   * Creates a new system role.
   * If `allowedScopeTypes` is provided, also creates corresponding RoleAllowedScope entries.
   */
  createRole(
    dto: CreateSystemRoleDto,
    grantedByUserId?: string | null,
  ): Promise<SystemRole>;

  /**
   * Retrieves a role by its ID.
   * @param includeDeleted - if true, includes soft-deleted roles
   */
  getRoleById(id: string, includeDeleted?: boolean): Promise<SystemRole | null>;

  /**
   * Retrieves a role by its unique role code.
   */
  getRoleByCode(
    roleCode: string,
    includeDeleted?: boolean,
  ): Promise<SystemRole | null>;

  /**
   * Retrieves all roles, with optional filters.
   * @param filter.isActive - filter by active status
   * @param filter.isDefaultRole - filter by default role flag
   * @param filter.requiresYemeniVerification - filter by verification requirement
   * @param includeDeleted - whether to include soft-deleted roles
   */
  getAllRoles(
    filter?: {
      isActive?: boolean;
      isDefaultRole?: boolean;
      requiresYemeniVerification?: boolean;
    },
    includeDeleted?: boolean,
  ): Promise<SystemRole[]>;

  /**
   * Updates an existing role.
   * Note: allowedScopeTypes are not updated here; use RoleAllowedScopeService for that.
   */
  updateRole(
    id: string,
    dto: UpdateSystemRoleDto,
    updatedByUserId?: string | null,
  ): Promise<SystemRole>;

  /**
   * Soft‑deletes a role (sets deletedAt). Fails if role is a system role (isSystemRole = true).
   */
  softDeleteRole(id: string): Promise<void>;

  /**
   * Permanently deletes a role (use with caution, only if not a system role).
   */
  hardDeleteRole(id: string): Promise<void>;

  /**
   * Restores a soft‑deleted role.
   */
  restoreRole(id: string): Promise<void>;

  /**
   * Returns the scope types allowed for a given role.
   */
  getAllowedScopeTypesForRole(roleId: string): Promise<ScopeType[]>;

  /**
   * Checks whether a role can be assigned in a particular scope type.
   */
  isScopeTypeAllowedForRole(
    roleId: string,
    scopeType: ScopeType,
  ): Promise<boolean>;
}

// ----------------------------------------------------------------------------
// Permission Service
// ----------------------------------------------------------------------------

/**
 * Data required to create a new permission.
 */
export interface CreatePermissionDto {
  permissionCode: string;
  permissionName: string;
  permissionNameArabic?: string | null;
  description?: string | null;
  descriptionArabic?: string | null;
  permissionCategory: string;
  riskLevel: PermissionRiskLevel;
  requiresYemeniApproval?: boolean; // default false
  yemeniRegulationReference?: string | null;
  isActive?: boolean; // default true
}

/**
 * Data for updating an existing permission.
 */
export interface UpdatePermissionDto {
  permissionName?: string;
  permissionNameArabic?: string | null;
  description?: string | null;
  descriptionArabic?: string | null;
  permissionCategory?: string;
  riskLevel?: PermissionRiskLevel;
  requiresYemeniApproval?: boolean;
  yemeniRegulationReference?: string | null;
  isActive?: boolean;
}

/**
 * Service interface for managing permissions.
 */
export interface IPermissionService {
  /**
   * Creates a new permission.
   */
  createPermission(
    dto: CreatePermissionDto,
    grantedByUserId?: string | null,
  ): Promise<Permission>;

  /**
   * Retrieves a permission by its ID.
   */
  getPermissionById(
    id: string,
    includeDeleted?: boolean,
  ): Promise<Permission | null>;

  /**
   * Retrieves a permission by its unique permission code.
   */
  getPermissionByCode(
    permissionCode: string,
    includeDeleted?: boolean,
  ): Promise<Permission | null>;

  /**
   * Retrieves all permissions, optionally filtered by category, risk level, etc.
   */
  getAllPermissions(
    filter?: {
      permissionCategory?: string;
      riskLevel?: PermissionRiskLevel;
      requiresYemeniApproval?: boolean;
      isActive?: boolean;
    },
    includeDeleted?: boolean,
  ): Promise<Permission[]>;

  /**
   * Updates an existing permission.
   */
  updatePermission(
    id: string,
    dto: UpdatePermissionDto,
    updatedByUserId?: string | null,
  ): Promise<Permission>;

  /**
   * Soft‑deletes a permission.
   */
  softDeletePermission(id: string): Promise<void>;

  /**
   * Permanently deletes a permission.
   */
  hardDeletePermission(id: string): Promise<void>;

  /**
   * Restores a soft‑deleted permission.
   */
  restorePermission(id: string): Promise<void>;
}

// ----------------------------------------------------------------------------
// RolePermission Service
// ----------------------------------------------------------------------------

/**
 * Data required to grant a permission to a role within a scope.
 */
export interface GrantRolePermissionDto {
  roleId: string;
  permissionId: string;
  scopeType?: ScopeType; // default GLOBAL
  scopeId?: string; // default GLOBAL_SCOPE_SENTINEL if GLOBAL
  expiresAt?: Date | null; // optional expiration
  grantReason?: string | null;
  isActive?: boolean; // default true
}

/**
 * Filters for querying role-permission assignments.
 */
export interface RolePermissionFilter {
  roleId?: string;
  permissionId?: string;
  scopeType?: ScopeType;
  scopeId?: string;
  includeExpired?: boolean; // if true, include expired grants regardless of isActive
  includeInactive?: boolean; // if true, include grants with isActive = false
  includeDeleted?: boolean; // include soft-deleted records
}

/**
 * Service interface for managing role-permission grants.
 */
export interface IRolePermissionService {
  /**
   * Grants a permission to a role.
   * Enforces uniqueness: (roleId, permissionId, scopeType, scopeId) must not already exist.
   */
  grantPermissionToRole(
    dto: GrantRolePermissionDto,
    grantedByUserId?: string | null,
  ): Promise<RolePermission>;

  /**
   * Revokes a permission from a role (soft delete or hard delete?).
   * By default, soft‑deletes the grant (sets deletedAt).
   */
  revokePermissionFromRole(
    roleId: string,
    permissionId: string,
    scopeType: ScopeType,
    scopeId: string,
  ): Promise<void>;

  /**
   * Permanently removes a role-permission grant.
   */
  hardDeleteRolePermission(id: string): Promise<void>;

  /**
   * Updates an existing role-permission grant (e.g., change expiration, active status).
   */
  updateRolePermission(
    id: string,
    dto: Partial<{
      expiresAt: Date | null;
      isActive: boolean;
      grantReason: string | null;
    }>,
    updatedByUserId?: string | null,
  ): Promise<RolePermission>;

  /**
   * Finds a single role-permission grant by its composite key.
   */
  findOne(
    roleId: string,
    permissionId: string,
    scopeType: ScopeType,
    scopeId: string,
    includeDeleted?: boolean,
  ): Promise<RolePermission | null>;

  /**
   * Finds all role-permission grants matching the given filter.
   */
  findMany(filter: RolePermissionFilterDto): Promise<RolePermission[]>;

  /**
   * Retrieves all permissions (with details) granted to a role within a specific scope.
   * Includes permissions inherited from roles? No, this is direct grants only.
   */
  getPermissionsForRole(
    roleId: string,
    scopeType: ScopeType,
    scopeId: string,
    includeExpired?: boolean,
  ): Promise<Permission[]>;

  /**
   * Checks if a role has a specific permission in a given scope.
   */
  roleHasPermission(
    roleId: string,
    permissionCode: string,
    scopeType: ScopeType,
    scopeId: string,
  ): Promise<boolean>;

  /**
   * Deactivates all expired role-permission grants (e.g., run by a cron job).
   * Returns the number of grants deactivated.
   */
  deactivateExpiredGrants(): Promise<number>;
}

// ----------------------------------------------------------------------------
// RoleAllowedScope Service
// ----------------------------------------------------------------------------

/**
 * Service interface for managing which scope types a role is allowed to be assigned in.
 */
export interface IRoleAllowedScopeService {
  /**
   * Adds an allowed scope type to a role.
   */
  addAllowedScope(
    roleId: string,
    scopeType: ScopeType,
  ): Promise<RoleAllowedScope>;

  /**
   * Removes an allowed scope type from a role.
   */
  removeAllowedScope(roleId: string, scopeType: ScopeType): Promise<void>;

  /**
   * Sets the allowed scope types for a role (replaces all existing).
   */
  setAllowedScopes(
    roleId: string,
    scopeTypes: ScopeType[],
  ): Promise<RoleAllowedScope[]>;

  /**
   * Retrieves all allowed scope types for a role.
   */
  getAllowedScopesForRole(roleId: string): Promise<ScopeType[]>;

  /**
   * Checks if a role allows a particular scope type.
   */
  isScopeAllowed(roleId: string, scopeType: ScopeType): Promise<boolean>;

  /**
   * Retrieves all roles that allow a given scope type.
   */
  getRolesByAllowedScope(scopeType: ScopeType): Promise<SystemRole[]>;
}

// ----------------------------------------------------------------------------
// UserRole Service
// ----------------------------------------------------------------------------

/**
 * Data required to assign a role to a user.
 */

/**
 * Data for approving a user role assignment.
 */
export interface ApproveUserRoleDto {
  approvedByUserId: string;
  approvalNotes?: string | null;
  // Optionally you could override isActive, etc.
}

/**
 * Data for Yemeni approval.
 */
export interface YemeniApproveUserRoleDto {
  yemeniApprovedByUserId: string;
  // Possibly separate notes field
}

/**
 * Filters for querying user role assignments.
 */
export interface UserRoleFilter {
  userId?: string;
  roleId?: string;
  scopeType?: ScopeType;
  scopeId?: string;
  isActive?: boolean;
  requiresApproval?: boolean;
  approvedByUserId?: string | null;
  yemeniApprovalRequired?: boolean;
  includeExpired?: boolean;
  includeInactive?: boolean;
  includeDeleted?: boolean;
}

/**
 * Service interface for managing user role assignments.
 */
export interface IUserRoleService {
  /**
   * Assigns a role to a user.
   * Enforces uniqueness per (userId, roleId, scopeType, scopeId).
   * Also checks that the role is allowed in the given scope type (via RoleAllowedScope).
   */
  assignRoleToUser(
    dto: AssignUserRoleDto,
    assignedByUserId?: string | null,
  ): Promise<UserRole>;

  /**
   * Approves a user role assignment that required approval.
   */
  approveUserRole(id: string, dto: ApproveUserRoleDto): Promise<UserRole>;

  /**
   * Provides Yemeni approval for a user role assignment.
   */
  yemeniApproveUserRole(
    id: string,
    dto: YemeniApproveUserRoleDto,
  ): Promise<UserRole>;

  /**
   * Revokes a user role assignment (soft delete).
   */
  revokeUserRole(id: string, revokedByUserId?: string | null): Promise<void>;

  /**
   * Permanently deletes a user role assignment.
   */
  hardDeleteUserRole(id: string): Promise<void>;

  /**
   * Updates a user role assignment (e.g., extend expiration, change active status).
   */
  updateUserRole(
    id: string,
    dto: Partial<{
      expiresAt: Date | null;
      isActive: boolean;
      assignmentReason: string | null;
    }>,
    updatedByUserId?: string | null,
  ): Promise<UserRole>;

  /**
   * Finds a user role assignment by its composite key.
   */
  findOne(
    userId: string,
    roleId: string,
    scopeType: ScopeType,
    scopeId: string,
    includeDeleted?: boolean,
  ): Promise<UserRole | null>;

  /**
   * Finds user role assignments matching the filter.
   */
  findMany(filter: UserRoleFilter): Promise<UserRole[]>;

  /**
   * Retrieves all active roles assigned to a user within a specific scope.
   * Includes both approved and non‑approved? Usually only active ones.
   */
  getUserRoles(
    userId: string,
    scopeType: ScopeType,
    scopeId: string,
    includePending?: boolean, // include assignments awaiting approval
  ): Promise<UserRole[]>;

  /**
   * Retrieves all users assigned a particular role in a scope.
   */
  getUsersByRole(
    roleId: string,
    scopeType: ScopeType,
    scopeId: string,
    includeInactive?: boolean,
  ): Promise<User[]>; // assuming User entity is available

  /**
   * Checks if a user has a specific role in a given scope.
   */
  userHasRole(
    userId: string,
    roleCode: string,
    scopeType: ScopeType,
    scopeId: string,
  ): Promise<boolean>;

  /**
   * Deactivates all expired user role assignments.
   */
  deactivateExpiredAssignments(): Promise<number>;

  /**
   * Gets all pending approvals (assignments that require approval and are not yet approved).
   */
  getPendingApprovals(
    scopeType?: ScopeType,
    scopeId?: string,
  ): Promise<UserRole[]>;

  /**
   * Gets all assignments requiring Yemeni approval.
   */
  getPendingYemeniApprovals(
    scopeType?: ScopeType,
    scopeId?: string,
  ): Promise<UserRole[]>;
}

// ----------------------------------------------------------------------------
// UserPermission Service
// ----------------------------------------------------------------------------

/**
 * Data required to grant a direct permission to a user.
 */
export interface GrantUserPermissionDto {
  userId: string;
  permissionId: string;
  scopeType?: ScopeType; // default GLOBAL
  scopeId?: string; // default GLOBAL_SCOPE_SENTINEL
  isAllow?: boolean; // default true (ALLOW)
  precedence?: number; // default 100
  expiresAt?: Date | null;
  grantReason?: string | null;
  isActive?: boolean; // default true
}

/**
 * Filters for querying user permission grants.
 */

/**
 * Service interface for managing direct user permission grants.
 */
export interface IUserPermissionService {
  /**
   * Grants a direct permission to a user.
   * Enforces uniqueness per (userId, permissionId, scopeType, scopeId).
   */
  grantPermissionToUser(
    dto: GrantUserPermissionDto,
    grantedByUserId?: string | null,
  ): Promise<UserPermission>;

  /**
   * Revokes a direct permission grant (soft delete).
   */
  revokePermissionFromUser(
    userId: string,
    permissionId: string,
    scopeType: ScopeType,
    scopeId: string,
  ): Promise<void>;

  /**
   * Permanently deletes a user permission grant.
   */
  hardDeleteUserPermission(id: string): Promise<void>;

  /**
   * Updates an existing user permission grant.
   */
  updateUserPermission(
    id: string,
    dto: Partial<{
      isAllow: boolean;
      precedence: number;
      expiresAt: Date | null;
      isActive: boolean;
      grantReason: string | null;
    }>,
    updatedByUserId?: string | null,
  ): Promise<UserPermission>;

  /**
   * Finds a user permission grant by its composite key.
   */
  findOne(
    userId: string,
    permissionId: string,
    scopeType: ScopeType,
    scopeId: string,
    includeDeleted?: boolean,
  ): Promise<UserPermission | null>;

  /**
   * Finds user permission grants matching the filter.
   */
  findMany(filter: UserPermissionFilterDto): Promise<UserPermission[]>;

  /**
   * Retrieves all effective permissions for a user in a given scope.
   * This includes:
   * - permissions from roles (via RolePermission, considering role assignments)
   * - direct user permissions (with precedence and DENY overriding)
   * Resolves conflicts using precedence and DENY rules.
   */
  getUserEffectivePermissions(
    userId: string,
    scopeType: ScopeType,
    scopeId: string,
  ): Promise<{
    allowed: Permission[];
    denied: Permission[]; // permissions explicitly denied
  }>;

  /**
   * Checks if a user has a specific permission in a given scope, considering role‑based and direct grants.
   */
  userHasPermission(
    userId: string,
    permissionCode: string,
    scopeType: ScopeType,
    scopeId: string,
  ): Promise<boolean>;

  /**
   * Deactivates all expired user permission grants.
   */
  deactivateExpiredGrants(): Promise<number>;
} // ============================================================
// Enhanced Authorization Service Interface
// ============================================================

/**
 * Represents the minimal information needed to perform an authorization check.
 * Can be extended with additional context (e.g., IP, user agent) for audit.
 */
export interface AuthorizationContext {
  /** The ID of the user performing the action. */
  userId: string;
  /** The scope type in which the action is being attempted. */
  scopeType: ScopeType;
  /** The scope identifier (e.g., institution ID, program ID). */
  scopeId: string;
  /** Optional timestamp – if not provided, "now" is used. */
  timestamp?: Date;
}

/**
 * Result of a permission check, optionally including the reason and the granting rule.
 */
export interface AuthorizationResult {
  /** Whether the action is allowed. */
  allowed: boolean;
  /** Optional message explaining the decision (e.g., "DENY override", "expired grant"). */
  reason?: string;
  /** If available, the specific grant (role or direct) that caused the decision. */
  source?: {
    type: 'role' | 'direct';
    id: string; // e.g., roleId or userPermissionId
    roleCode?: string; // if type = 'role'
    permissionCode?: string;
  };
}

/**
 * Combined effective permission for a user, including origin information.
 */
export interface EffectivePermission {
  permission: Permission;
  grantedVia: Array<{
    type: 'role' | 'direct';
    roleCode?: string; // if from a role
    roleId?: string;
    precedence?: number; // for direct grants
    expiresAt?: Date | null;
  }>;
  /** Whether this permission is effectively ALLOWed (true) or DENYed (false). */
  isAllowed: boolean;
}

/**
 * High‑level authorization service that unifies role‑based and direct permission checks.
 * It internally uses the following services:
 * - IUserRoleService      – to retrieve user’s active role assignments
 * - IRolePermissionService – to get permissions granted to roles
 * - IUserPermissionService – to get direct user permissions
 * - ISystemRoleService    – to resolve role codes and allowed scopes
 *
 * All methods are scope‑aware and respect expiration, active status, and approval state.
 */
export interface IAuthorizationService {
  // --------------------------------------------------------------------------
  // Core Permission Checks
  // --------------------------------------------------------------------------

  /**
   * Checks whether a user has a specific permission in a given scope.
   * This is the primary authorization method used by controllers and guards.
   *
   * The decision logic follows these rules:
   * 1. Direct DENY grants (UserPermission with isAllow = false) override everything,
   *    regardless of precedence or role‑based permissions.
   * 2. Direct ALLOW grants (isAllow = true) are considered, with higher precedence
   *    values taking priority.
   * 3. Role‑based permissions are aggregated from all active roles the user holds
   *    in the given scope. If any role grants the permission, it is allowed,
   *    provided no direct DENY exists.
   * 4. If neither direct nor role‑based grants exist, access is denied.
   *
   * @param userId      – ID of the user
   * @param permissionCode – unique code of the permission (e.g., 'reports:create')
   * @param scopeType   – type of scope (GLOBAL, INSTITUTION, PROGRAM)
   * @param scopeId     – identifier of the specific scope instance
   * @param options     – optional parameters (e.g., include expired grants, bypass cache)
   * @returns           – AuthorizationResult containing the decision and metadata
   */
  // authorize(
  //   userId: string,
  //   permissionCode: string,
  //   scopeType: ScopeType,
  //   scopeId: string,
  //   options?: { includeExpired?: boolean; ignoreCache?: boolean },
  // ): Promise<AuthorizationResult>;

  /**
   * Convenience overload that accepts an AuthorizationContext object.
   */
  authorize(
    context: AuthorizationContext,
    permissionCode: string,
  ): Promise<AuthorizationResult>;

  /**
   * Batch version of authorize – checks multiple permissions for the same user and scope.
   * Useful for frontend components that need to know several permissions at once.
   *
   * @returns a map of permissionCode → AuthorizationResult
   */
  authorizeBatch(
    userId: string,
    permissionCodes: string[],
    scopeType: ScopeType,
    scopeId: string,
  ): Promise<Record<string, AuthorizationResult>>;

  // --------------------------------------------------------------------------
  // User Capability Introspection
  // --------------------------------------------------------------------------

  /**
   * Retrieves all effective permissions for a user within a specific scope.
   * The result includes both allowed and denied permissions, with origins.
   *
   * This method combines:
   * - Permissions from all active roles assigned to the user in the scope.
   * - Direct user permissions (ALLOW and DENY), applying precedence rules.
   *
   * @param userId
   * @param scopeType
   * @param scopeId
   * @param includeExpired – if true, includes expired grants in the calculation
   * @returns             – array of EffectivePermission objects
   */
  getUserEffectivePermissions(
    userId: string,
    scopeType: ScopeType,
    scopeId: string,
    includeExpired?: boolean,
  ): Promise<EffectivePermission[]>;

  /**
   * Returns all roles assigned to a user in a given scope, optionally including pending approvals.
   */
  getUserRoles(
    userId: string,
    scopeType: ScopeType,
    scopeId: string,
    includePending?: boolean,
  ): Promise<UserRole[]>;

  /**
   * Returns all direct permission grants for a user in a scope (both ALLOW and DENY).
   */
  getUserDirectPermissions(
    userId: string,
    scopeType: ScopeType,
    scopeId: string,
  ): Promise<UserPermission[]>;

  /**
   * Checks whether a user has any role that allows a given scope type.
   * This can be used to filter available scopes for a user.
   */
  userHasScopeType(userId: string, scopeType: ScopeType): Promise<boolean>;

  /**
   * Returns all scope identifiers (e.g., institution IDs) in which the user
   * has any active role. This is useful for building tenant‑switching UIs.
   *
   * @param userId
   * @param scopeType – optionally restrict to a specific scope type
   * @returns         – array of scope IDs (includes GLOBAL_SCOPE_SENTINEL if applicable)
   */
  getUserAccessibleScopes(
    userId: string,
    scopeType?: ScopeType,
  ): Promise<string[]>;

  /**
   * Validates that a user can act within a given scope.
   * Throws an exception (e.g., UnauthorizedException) if the user has no roles
   * in that scope or if the scope itself is invalid/deleted.
   */
  validateScopeAccess(
    userId: string,
    scopeType: ScopeType,
    scopeId: string,
  ): Promise<void>;

  // --------------------------------------------------------------------------
  // Delegation & Management Capabilities
  // --------------------------------------------------------------------------

  /**
   * Determines if a user can assign a specific role to another user within a scope.
   * This typically requires the user to have a permission like 'role:assign' and
   * possibly the target role's precedence to be lower than the user's highest role.
   *
   * @param granterId – the user attempting to assign
   * @param targetRoleId – the role to be assigned
   * @param scopeType – scope where assignment would happen
   * @param scopeId   – scope instance
   */
  canAssignRole(
    granterId: string,
    targetRoleId: string,
    scopeType: ScopeType,
    scopeId: string,
  ): Promise<boolean>;

  /**
   * Returns all roles that the user is allowed to assign to others in a given scope.
   * This is useful for building assignment UIs.
   */
  getAssignableRoles(
    userId: string,
    scopeType: ScopeType,
    scopeId: string,
  ): Promise<SystemRole[]>;

  /**
   * Determines if a user can grant a specific permission directly to another user.
   * This typically requires the user to have a permission like 'permission:grant'
   * and possibly additional constraints based on risk level or Yemeni approval.
   */
  canGrantPermission(
    granterId: string,
    permissionCode: string,
    scopeType: ScopeType,
    scopeId: string,
  ): Promise<boolean>;

  /**
   * Returns all permissions that the user is allowed to grant directly to others
   * in a given scope. This respects the granter's own permissions and any
   * restrictions (e.g., cannot grant higher‑risk permissions than they possess).
   */
  getGrantablePermissions(
    userId: string,
    scopeType: ScopeType,
    scopeId: string,
  ): Promise<Permission[]>;

  // --------------------------------------------------------------------------
  // Role & Permission Introspection (for admins)
  // --------------------------------------------------------------------------

  /**
   * Returns all permissions granted to a specific role within a scope.
   * (Direct role‑permission assignments, not user assignments.)
   */
  getRolePermissions(
    roleId: string,
    scopeType: ScopeType,
    scopeId: string,
  ): Promise<RolePermission[]>;

  /**
   * Returns all users who have a given role in a specific scope.
   */
  getUsersWithRole(
    roleId: string,
    scopeType: ScopeType,
    scopeId: string,
    includeInactive?: boolean,
  ): Promise<User[]>; // assuming User entity is available

  /**
   * Returns all roles that are available for assignment in a given scope type.
   * (Based on RoleAllowedScope.)
   */
  getRolesAllowedInScope(scopeType: ScopeType): Promise<SystemRole[]>;

  // --------------------------------------------------------------------------
  // Approval Workflow
  // --------------------------------------------------------------------------

  /**
   * Returns all role assignments pending approval (requiresApproval = true, approvedByUserId = null)
   * that the current user is authorized to approve.
   */
  getPendingRoleApprovals(
    approverId: string,
    scopeType?: ScopeType,
    scopeId?: string,
  ): Promise<UserRole[]>;

  /**
   * Returns all role assignments pending Yemeni approval.
   */
  getPendingYemeniApprovals(
    approverId: string,
    scopeType?: ScopeType,
    scopeId?: string,
  ): Promise<UserRole[]>;

  /**
   * Approves a pending role assignment on behalf of a user.
   * Checks that the approver has the right to approve.
   */
  approveRoleAssignment(
    assignmentId: string,
    approverId: string,
    notes?: string,
  ): Promise<UserRole>;

  /**
   * Provides Yemeni approval for a role assignment.
   */
  yemeniApproveRoleAssignment(
    assignmentId: string,
    yemeniApproverId: string,
  ): Promise<UserRole>;

  // --------------------------------------------------------------------------
  // Cache Management
  // --------------------------------------------------------------------------

  /**
   * Clears any cached authorization data for a user (e.g., after role/permission changes).
   * Useful when integrating with a cache layer.
   */
  invalidateUserCache(userId: string): Promise<void>;
}

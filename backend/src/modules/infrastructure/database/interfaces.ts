/**
 * ====================================================================
 * AUTHORIZATION SERVICE – Core Security Interface
 * Version: 2.0
 *
 * This service provides a complete, scope‑aware permission and role
 * management system. It enforces the principle of least privilege,
 * supports fine‑grained access control, and includes audit hooks.
 *
 * All methods are idempotent where possible and include validation
 * to prevent inconsistent states.
 * ====================================================================
 */

export interface IAuthorizationService {
  // --------------------------------------------------------------------
  // Permission Checks (Core)
  // --------------------------------------------------------------------

  /**
   * Checks whether a user has a specific permission within an optional scope.
   *
   * @param userId - The ID of the user (UUID)
   * @param permission - The permission code (e.g., "report:triage")
   * @param scope - Optional scope (institution, program, etc.)
   * @returns `true` if the user has the permission, otherwise `false`
   *
   * @example
   * const canTriage = await auth.checkPermission(user.id, 'report:triage', { programId: 'prog_123' });
   */
  checkPermission(
    userId: string,
    permission: string,
    scope?: AuthorizationScope,
  ): Promise<boolean>;

  /**
   * Checks whether a user has any of the given permissions (logical OR).
   *
   * @param userId - The user ID
   * @param permissions - Array of permission codes
   * @param scope - Optional scope
   * @returns `true` if at least one permission is granted
   */
  hasAnyPermission(
    userId: string,
    permissions: string[],
    scope?: AuthorizationScope,
  ): Promise<boolean>;

  /**
   * Checks whether a user has all of the given permissions (logical AND).
   *
   * @param userId - The user ID
   * @param permissions - Array of permission codes
   * @param scope - Optional scope
   * @returns `true` if all permissions are granted
   */
  hasAllPermissions(
    userId: string,
    permissions: string[],
    scope?: AuthorizationScope,
  ): Promise<boolean>;

  /**
   * Retrieves all permission codes granted to a user, optionally filtered by scope.
   *
   * @param userId - The user ID
   * @param scope - Optional scope
   * @returns Array of permission codes
   */
  getUserPermissions(
    userId: string,
    scope?: AuthorizationScope,
  ): Promise<string[]>;

  // --------------------------------------------------------------------
  // Role Management
  // --------------------------------------------------------------------

  /**
   * Assigns a role to a user, optionally scoped to an institution or program.
   * The caller must have permission to assign roles.
   *
   * @param userId - The user receiving the role
   * @param roleId - The role ID (must exist and be active)
   * @param assignorId - The user performing the assignment (for audit)
   * @param options - Assignment options (scope, expiration, reason)
   *
   * @throws {ForbiddenException} if the assignor lacks `role:assign` permission
   * @throws {BadRequestException} if the role is not compatible with the given scope
   * @throws {ConflictException} if the user already has the role (idempotent)
   */
  assignRoleToUser(
    userId: string,
    roleId: string,
    assignorId: string,
    options?: RoleAssignmentOptions,
  ): Promise<void>;

  /**
   * Removes a role from a user, optionally within a specific scope.
   *
   * @param userId - The user losing the role
   * @param roleId - The role ID
   * @param revokerId - The user revoking the role (for audit)
   * @param scope - Optional scope (if omitted, removes all assignments of that role)
   *
   * @throws {ForbiddenException} if the revoker lacks `role:revoke` permission
   */
  removeRoleFromUser(
    userId: string,
    roleId: string,
    revokerId: string,
    scope?: AuthorizationScope,
  ): Promise<void>;

  /**
   * Returns all roles assigned to a user, optionally filtered by scope.
   *
   * @param userId - The user ID
   * @param scope - Optional scope
   * @returns List of role assignments
   */
  getUserRoles(
    userId: string,
    scope?: AuthorizationScope,
  ): Promise<UserRoleAssignment[]>;

  /**
   * Checks whether a user has a specific role (optionally within a scope).
   *
   * @param userId - The user ID
   * @param roleCode - The role code (e.g., "INSTITUTION_ADMIN")
   * @param scope - Optional scope
   * @returns `true` if the user has the role
   */
  hasRole(
    userId: string,
    roleCode: string,
    scope?: AuthorizationScope,
  ): Promise<boolean>;

  /**
   * Returns all user IDs that have a given role, optionally scoped.
   *
   * @param roleId - The role ID
   * @param scope - Optional scope
   * @returns Array of user IDs
   */
  getUsersWithRole(
    roleId: string,
    scope?: AuthorizationScope,
  ): Promise<string[]>;

  // --------------------------------------------------------------------
  // Direct Permission Grants (Explicit overrides)
  // --------------------------------------------------------------------

  /**
   * Grants a permission directly to a user (bypassing roles).
   *
   * @param userId - The user receiving the permission
   * @param permissionId - The permission ID
   * @param grantorId - The user granting the permission (for audit)
   * @param options - Scope and expiration
   *
   * @throws {ForbiddenException} if the grantor lacks `permission:grant` ability
   */
  grantUserPermission(
    userId: string,
    permissionId: string,
    grantorId: string,
    options?: PermissionGrantOptions,
  ): Promise<void>;

  /**
   * Revokes a direct permission from a user.
   *
   * @param userId - The user losing the permission
   * @param permissionId - The permission ID
   * @param revokerId - The user revoking (for audit)
   * @param scope - Optional scope
   */
  revokeUserPermission(
    userId: string,
    permissionId: string,
    revokerId: string,
    scope?: AuthorizationScope,
  ): Promise<void>;

  // --------------------------------------------------------------------
  // Role–Permission Association
  // --------------------------------------------------------------------

  /**
   * Assigns a permission to a role.
   *
   * @param roleId - The role ID
   * @param permissionId - The permission ID
   * @param grantorId - The user making the assignment (for audit)
   * @param options - Optional scope restrictions for this permission (rare)
   */
  assignPermissionToRole(
    roleId: string,
    permissionId: string,
    grantorId: string,
    options?: PermissionGrantOptions,
  ): Promise<void>;

  /**
   * Removes a permission from a role.
   *
   * @param roleId - The role ID
   * @param permissionId - The permission ID
   * @param revokerId - The user removing the permission
   * @param scope - Optional scope to narrow which assignment to remove
   */
  removePermissionFromRole(
    roleId: string,
    permissionId: string,
    revokerId: string,
    scope?: AuthorizationScope,
  ): Promise<void>;

  /**
   * Retrieves all permissions directly assigned to a role.
   *
   * @param roleId - The role ID
   * @param scope - Optional scope filter
   * @returns Array of permissions
   */
  getRolePermissions(
    roleId: string,
    scope?: AuthorizationScope,
  ): Promise<PermissionInterface[]>;

  // --------------------------------------------------------------------
  // Resource Ownership Checks
  // --------------------------------------------------------------------

  /**
   * Checks whether a user can perform an action on a resource,
   * taking into account whether the user owns the resource.
   *
   * This is a convenience for the common pattern:
   *   - If user owns resource → require 'own' permission.
   *   - Otherwise → require 'any' permission.
   *
   * @param userId - The user performing the action
   * @param resourceOwnerId - The ID of the resource's owner (user ID)
   * @param permissionAny - Permission code for acting on any resource
   * @param permissionOwn - Permission code for acting on own resource
   * @param scope - Optional scope
   * @returns `true` if the action is allowed
   *
   * @example
   * const canEdit = await auth.checkResourcePermission(
   *   currentUser.id,
   *   report.reporterId,
   *   'report:update',
   *   'report:update:own'
   * );
   */
  checkResourcePermission(
    userId: string,
    resourceOwnerId: string,
    permissionAny: string,
    permissionOwn: string,
    scope?: AuthorizationScope,
  ): Promise<boolean>;

  // --------------------------------------------------------------------
  // Role & Permission Metadata
  // --------------------------------------------------------------------

  /**
   * Returns all permissions defined in the system.
   *
   * @param filters - Optional filters (category, risk level, etc.)
   */
  listPermissions(filters?: PermissionFilters): Promise<PermissionInterface[]>;

  /**
   * Returns all roles defined in the system.
   *
   * @param filters - Optional filters
   */
  listRoles(filters?: RoleFilters): Promise<RoleInterface[]>;

  /**
   * Creates a new custom role.
   *
   * @param data - Role definition
   * @param creatorId - The user creating the role (for audit)
   * @returns The created role
   *
   * @throws {ForbiddenException} if creator lacks `role:create` permission
   * @throws {ConflictException} if role code already exists
   */
  createRole(
    data: CreateRoleRequest,
    creatorId: string,
  ): Promise<RoleInterface>;

  /**
   * Updates an existing role.
   *
   * @param roleId - The role ID
   * @param data - Fields to update
   * @param updaterId - The user performing the update (for audit)
   */
  updateRole(
    roleId: string,
    data: UpdateRoleRequest,
    updaterId: string,
  ): Promise<RoleInterface>;

  /**
   * Soft‑deletes a role (marks as inactive).
   *
   * @param roleId - The role ID
   * @param deleterId - The user deleting the role (for audit)
   *
   * @throws {ForbiddenException} if deleter lacks `role:delete` permission
   * @throws {BadRequestException} if the role is a system role and cannot be deleted
   */
  deleteRole(roleId: string, deleterId: string): Promise<void>;

  // --------------------------------------------------------------------
  // Role Inheritance
  // --------------------------------------------------------------------

  /**
   * Sets a role to inherit permissions from another role.
   *
   * @param roleId - The child role ID
   * @param inheritsFromRoleId - The parent role ID, or `null` to remove inheritance
   * @param updaterId - The user making the change (for audit)
   *
   * @throws {ForbiddenException} if updater lacks `role:manage` permission
   * @throws {BadRequestException} if a circular dependency would be created
   */
  setRoleInheritance(
    roleId: string,
    inheritsFromRoleId: string | null,
    updaterId: string,
  ): Promise<void>;

  /**
   * Returns the inheritance chain of a role.
   *
   * @param roleId - The role ID
   * @returns The parent role ID (if any) and the set of inherited permissions
   */
  getRoleInheritance(roleId: string): Promise<RoleInheritance>;

  // --------------------------------------------------------------------
  // Program‑Specific Convenience Methods
  // --------------------------------------------------------------------

  /**
   * Assigns a program‑specific role to a user.
   * The user must be a member of the institution that owns the program.
   *
   * @param userId - The user receiving the role
   * @param roleId - The role ID (must be allowed in program scope)
   * @param programId - The program ID (scope)
   * @param assignorId - The user assigning the role (for audit)
   * @param options - Additional options (expiration, reason)
   *
   * @throws {ForbiddenException} if assignor lacks `program:grant_role` permission
   * @throws {BadRequestException} if user is not a member of the owning institution
   * @throws {BadRequestException} if role is not valid for program scope
   */
  assignProgramRole(
    userId: string,
    roleId: string,
    programId: string,
    assignorId: string,
    options?: Omit<RoleAssignmentOptions, 'scopeType' | 'scopeId'>,
  ): Promise<void>;

  /**
   * Removes a program‑specific role from a user.
   *
   * @param userId - The user ID
   * @param roleId - The role ID
   * @param programId - The program ID
   * @param revokerId - The user revoking the role (for audit)
   */
  removeProgramRole(
    userId: string,
    roleId: string,
    programId: string,
    revokerId: string,
  ): Promise<void>;

  /**
   * Returns all users who have a given role within a specific program.
   *
   * @param roleId - The role ID
   * @param programId - The program ID
   * @returns Array of user IDs
   */
  getUsersWithProgramRole(roleId: string, programId: string): Promise<string[]>;

  /**
   * Returns all program‑specific roles assigned to a user within a program.
   *
   * @param userId - The user ID
   * @param programId - The program ID
   * @returns List of role assignments
   */
  getUserProgramRoles(
    userId: string,
    programId: string,
  ): Promise<UserRoleAssignment[]>;

  /**
   * Checks whether a user has a specific permission within a program context.
   * Equivalent to `checkPermission(userId, permission, { programId })`.
   *
   * @param userId - The user ID
   * @param permission - The permission code
   * @param programId - The program ID
   */
  checkProgramPermission(
    userId: string,
    permission: string,
    programId: string,
  ): Promise<boolean>;

  /**
   * Retrieves all permissions a user has within a program,
   * including permissions from program‑specific roles, institution roles,
   * and global roles.
   *
   * @param userId - The user ID
   * @param programId - The program ID
   * @returns Array of permission codes
   */
  getUserProgramPermissions(
    userId: string,
    programId: string,
  ): Promise<string[]>;

  /**
   * Determines whether a role can be used in program scope.
   * This checks the role's `allowedScopeTypes` property.
   *
   * @param roleId - The role ID
   * @returns `true` if the role is allowed in program scope
   */
  isProgramRole(roleId: string): Promise<boolean>;

  /**
   * Returns all roles that are allowed in program scope.
   */
  getProgramRoles(): Promise<RoleInterface[]>;

  // --------------------------------------------------------------------
  // High‑Level Program Permission Checks (Convenience)
  // --------------------------------------------------------------------

  /**
   * Checks if the user can manage (update, delete) a program.
   * Typically requires `program:manage` permission.
   */
  canManageProgram(userId: string, programId: string): Promise<boolean>;

  /**
   * Checks if the user can review reports submitted to a program.
   * Typically requires `program:review_reports` permission.
   */
  canReviewProgramReports(userId: string, programId: string): Promise<boolean>;

  /**
   * Checks if the user can triage (accept/reject) reports and create bounties.
   * Typically requires `program:triage` permission.
   */
  canTriageProgramReports(userId: string, programId: string): Promise<boolean>;

  /**
   * Checks if the user can view reports (including internal details) of a program.
   * Typically requires `program:view_reports` permission.
   */
  canViewProgramReports(userId: string, programId: string): Promise<boolean>;

  /**
   * Checks if the user can grant or revoke access to a program (assign program roles).
   * Typically requires `program:manage_access` permission.
   */
  canManageProgramAccess(userId: string, programId: string): Promise<boolean>;
}

// ============================================================================
// Supporting Types
// ============================================================================

/**
 * Defines a scope for permission checks and role assignments.
 * At least one property should be provided.
 */
export interface AuthorizationScope {
  /** Institution ID (UUID) */
  institutionId?: string;
  /** Program ID (UUID) */
  programId?: string;
  // Future extensions can add more scope types (e.g., reportId, teamId)
}

/**
 * Options for assigning a role to a user.
 */
export interface RoleAssignmentOptions {
  /** Scope type – must match the database column */
  scopeType?: 'GLOBAL' | 'INSTITUTION' | 'PROGRAM';
  /** Scope identifier (UUID) – required if scopeType is not GLOBAL */
  scopeId?: string;
  /** Optional expiration date (ISO string or Date) */
  expiresAt?: Date;
  /** Reason for assignment (for audit) */
  reason?: string;
}

/**
 * Options for granting a direct permission to a user or role.
 */
export interface PermissionGrantOptions {
  scopeType?: 'GLOBAL' | 'INSTITUTION' | 'PROGRAM';
  scopeId?: string;
  expiresAt?: Date;
  /** If true, this is an explicit denial (overrides allows) */
  isDeny?: boolean;
  reason?: string;
}

/**
 * Represents a role assignment to a user.
 */
export interface UserRoleAssignment {
  roleId: string;
  roleCode: string;
  roleName: string;
  /** The scope type of this assignment */
  scopeType: string;
  /** The scope ID (if any) */
  scopeId?: string | null;
  assignedAt: Date;
  expiresAt?: Date | null;
  /** ID of the user who made the assignment */
  assignedBy?: string | null;
}

/**
 * A permission definition.
 */
export interface PermissionInterface {
  id: string;
  code: string; // e.g., "report:triage"
  name: string;
  nameArabic?: string;
  description?: string;
  descriptionArabic?: string;
  category: string; // e.g., "REPORT_MANAGEMENT"
  riskLevel: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';
  requiresYemeniApproval: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * A role definition.
 */
export interface RoleInterface {
  id: string;
  code: string; // e.g., "PROGRAM_MANAGER"
  name: string;
  nameArabic?: string;
  description?: string;
  descriptionArabic?: string;
  /** Indicates which scope types this role can be assigned in */
  allowedScopeTypes: Array<'GLOBAL' | 'INSTITUTION' | 'PROGRAM'>;
  isSystemRole: boolean;
  isDefaultRole: boolean;
  precedenceLevel: number; // lower number = higher priority
  requiresYemeniVerification: boolean;
  verificationLevelRequired:
    | 'NONE'
    | 'BASIC'
    | 'ACADEMIC'
    | 'FULL'
    | 'GOVERNMENT';
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Filters for listing permissions.
 */
export interface PermissionFilters {
  category?: string;
  riskLevel?: string;
  search?: string; // matches code or name
  isActive?: boolean;
}

/**
 * Filters for listing roles.
 */
export interface RoleFilters {
  isSystemRole?: boolean;
  isDefaultRole?: boolean;
  isActive?: boolean;
  search?: string; // matches code or name
  allowedScopeType?: 'GLOBAL' | 'INSTITUTION' | 'PROGRAM';
}

/**
 * Request payload for creating a new role.
 */
export interface CreateRoleRequest {
  code: string;
  name: string;
  nameArabic?: string;
  description?: string;
  descriptionArabic?: string;
  allowedScopeTypes?: Array<'GLOBAL' | 'INSTITUTION' | 'PROGRAM'>;
  isSystemRole?: boolean; // only admins can set true
  isDefaultRole?: boolean;
  precedenceLevel?: number;
  requiresYemeniVerification?: boolean;
  verificationLevelRequired?:
    | 'NONE'
    | 'BASIC'
    | 'ACADEMIC'
    | 'FULL'
    | 'GOVERNMENT';
}

/**
 * Request payload for updating a role.
 */
export interface UpdateRoleRequest {
  name?: string;
  nameArabic?: string;
  description?: string;
  descriptionArabic?: string;
  allowedScopeTypes?: Array<'GLOBAL' | 'INSTITUTION' | 'PROGRAM'>;
  isDefaultRole?: boolean;
  precedenceLevel?: number;
  requiresYemeniVerification?: boolean;
  verificationLevelRequired?:
    | 'NONE'
    | 'BASIC'
    | 'ACADEMIC'
    | 'FULL'
    | 'GOVERNMENT';
  isActive?: boolean;
}

/**
 * Information about role inheritance.
 */
export interface RoleInheritance {
  /** The ID of the parent role, if any */
  inheritsFromRoleId?: string | null;
  /** All permission codes inherited from parent(s) */
  inheritedPermissions: string[];
} /**
 * ====================================================================
 * YEMEN BUG BOUNTY PLATFORM - API INTERFACES & DTOs
 * Version: 1.0
 *
 * This file defines all service interfaces and the corresponding
 * request/response data transfer objects (DTOs) for every API endpoint.
 * It acts as the contract between frontend and backend.
 * ====================================================================
 */

// --------------------------------------------------------------------
// Global types & utilities
// --------------------------------------------------------------------

export class ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };

  constructor(success: boolean, data?: T, error?: any, meta?: any) {
    this.success = success;
    this.data = data;
    this.error = error;
    this.meta = meta;
  }

  static success<T>(data?: T, meta?: any): ApiResponse<T> {
    return new ApiResponse<T>(true, data, undefined, meta);
  }

  static error(
    code: string,
    message: string,
    details?: any,
  ): ApiResponse<never> {
    return new ApiResponse<never>(false, undefined, { code, message, details });
  }
}
/** Pagination parameters for list endpoints */
export interface PaginationParams {
  page?: number; // default: 1
  limit?: number; // default: 20, max: 100
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

/** Date range filter */
export interface DateRange {
  from?: string; // ISO date
  to?: string; // ISO date
}

// --------------------------------------------------------------------
// Domain entity interfaces (simplified for API consumption)
// --------------------------------------------------------------------

/** User (public profile) */
export interface UserProfile {
  id: string;
  username: string;
  email?: string; // only visible to self/admins
  profileImageUrl?: string;
  bio?: string;
  bioArabic?: string;
  countryCode: string;
  governorate?: string;
  city?: string;
  yemeniVerified: boolean;
  yemeniVerificationLevel:
    | 'NONE'
    | 'BASIC'
    | 'ACADEMIC'
    | 'FULL'
    | 'GOVERNMENT';
  isYemeniStudent: boolean;
  isYemeniAcademic: boolean;
  isYemeniProfessional: boolean;
  areasOfExpertise?: string[];
  certifications?: string[];
  reputationScore: number;
  reportsSubmitted: number;
  reportsAccepted: number;
  totalBountyEarned: number;
  createdAt: string; // ISO date
}

/** Full user (for self/admin) */
export interface UserDetail extends UserProfile {
  phone?: string; // masked or full depending on permissions
  email: string;
  mfaEnabled: boolean;
  accountStatus: string;
  securityLevel: string;
  riskScore: number;
  lastLoginAt?: string;
  yemeniReportsSubmitted: number;
  yemeniReportsAccepted: number;
  yemeniInstitutionsHelped: number;
  yemeniBountyEarned: number;
  paymentMethods?: PaymentMethod[];
  notificationSettings?: NotificationSettings;
}

/** Institution (public) */
export interface InstitutionProfile {
  id: string;
  name: string;
  nameArabic?: string;
  description?: string;
  descriptionArabic?: string;
  logoUrl?: string;
  websiteUrl?: string;
  institutionType: string;
  countryCode: string;
  governorate?: string;
  city?: string;
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED' | 'SUSPENDED';
  hasBountyProgram: boolean;
  totalPrograms: number;
  totalReports: number;
  totalBountiesPaid: number;
  createdAt: string;
}

/** Full institution (for owners/admins) */
export interface InstitutionDetail extends InstitutionProfile {
  legalName?: string;
  legalNameArabic?: string;
  securityEmail?: string;
  contactEmail?: string;
  address?: string;
  addressArabic?: string;
  sector?: string;
  subSector?: string;
  yemeniRegistrationNumber?: string;
  yemeniTaxNumber?: string;
  securityMaturityLevel: string;
  complianceFrameworks: string[];
  securityCertifications: string[];
  acceptedPaymentMethods: string[];
  paymentTermsDays: number;
  autoPaymentEnabled: boolean;
  yemeniBankCode?: string;
  yemeniBankAccountLast4?: string; // last 4 digits only
  status: string;
  members?: InstitutionMember[];
}

/** Institution member */
export interface InstitutionMember {
  userId: string;
  username: string;
  email?: string;
  profileImageUrl?: string;
  membershipType: string;
  title?: string;
  department?: string;
  canManagePrograms: boolean;
  canManageMembers: boolean;
  canViewReports: boolean;
  canTriageReports: boolean;
  canPayBounties: boolean;
  canManageSettings: boolean;
  membershipStatus: string;
  joinedAt: string;
}

/** Bounty program (public) */
export interface BountyProgramSummary {
  id: string;
  institutionId: string;
  institutionName: string;
  name: string;
  nameArabic?: string;
  slug: string;
  shortDescription?: string;
  shortDescriptionArabic?: string;
  logoUrl?: string;
  programStatus: 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'CLOSED';
  visibility:
    | 'PUBLIC'
    | 'PRIVATE'
    | 'YEMENI_ONLY'
    | 'ACADEMIC_ONLY'
    | 'INVITE_ONLY';
  currency: string;
  minBounty: number;
  maxBounty: number;
  totalReports: number;
  totalBountiesPaid: number;
  averageSeverity?: string;
  acceptanceRate: number;
  createdAt: string;
  startDate?: string;
  endDate?: string;
}

/** Full bounty program (with scope & rules) */
export interface BountyProgramDetail extends BountyProgramSummary {
  description?: string;
  descriptionArabic?: string;
  scopeDocument?: string;
  scopeDocumentArabic?: string;
  inScopeAssets?: any; // JSON structure
  outOfScopeAssets?: any;
  rulesOfEngagement?: string;
  rulesOfEngagementArabic?: string;
  testingGuidelines?: string;
  testingGuidelinesArabic?: string;
  prohibitedActions?: string;
  prohibitedActionsArabic?: string;
  legalTerms?: string;
  legalTermsArabic?: string;
  safeHarborPolicy: boolean;
  yemeniLawsCompliant: boolean;
  applicableYemeniLaws: string[];
  requiresYemeniResidency: boolean;
  requireYemeniBankAccount: boolean;
  requireTaxDocument: boolean;
  taxDocumentThresholdUsd: number;
  allowAnonymousReports: boolean;
  requirePgpEncryption: boolean;
  requireVpn: boolean;
  require2faForResearchers: boolean;
  autoTriageEnabled: boolean;
  bountyTable?: any; // severity -> amount mapping
  acceptYemeniRial: boolean;
  rialExchangeRate?: number;
  acceptedPaymentMethods: string[];
  targetYemeniStudents: boolean;
  targetYemeniUniversities?: string[];
  yemeniGovernorateTarget?: string[];
  excludeYemeniHolidays: boolean;
  holidayGracePeriodDays: number;
}

/** Vulnerability report summary (list view) */
export interface ReportSummary {
  id: string;
  reportId: string; // e.g., YBB-2024-00123
  title: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFORMATIONAL';
  status: string;
  createdAt: string;
  updatedAt: string;
  reporter: {
    id: string;
    username: string;
    yemeniVerified: boolean;
  };
  institution: {
    id: string;
    name: string;
  };
  program?: {
    id: string;
    name: string;
  };
  bountyAmount?: number;
  currency?: string;
  commentCount: number;
  attachmentCount: number;
  isSensitive: boolean;
}

/** Full vulnerability report */
export interface ReportDetail extends ReportSummary {
  assetType: string;
  assetUrl?: string;
  assetIp?: string;
  assetDomain?: string;
  assetTechnology?: string[];
  vulnerabilityType: string;
  cweId?: number;
  cvssVector?: string;
  cvssScore?: number;
  cvssSeverity?: string;
  impactDescription?: string;
  attackScenario?: string;
  businessImpact?: string;
  technicalImpact?: string;
  affectedUsersCount?: string;
  stepsToReproduce: string;
  pocDescription?: string;
  screenshotsUrls?: string[];
  videoUrl?: string;
  suggestedFix?: string;
  referencesUrl?: string[];
  reporterNotes?: string;
  triageNotes?: string;
  internalNotes?: string; // only visible to institution/team
  assignedTo?: {
    id: string;
    username: string;
  };
  triagedBy?: {
    id: string;
    username: string;
  };
  triagePriority?: string;
  triagedAt?: string;
  resolvedAt?: string;
  closedAt?: string;
  disclosureStatus: string;
  plannedDisclosureDate?: string;
  disclosureNotes?: string;
  isDuplicate: boolean;
  duplicateOf?: string; // reportId
  duplicateCount: number;
  containsYemeniData: boolean;
  yemeniDataTypes?: string[];
  requiresYemeniApproval: boolean;
  yemeniApproved: boolean;
  yemeniApprovedAt?: string;
  comments: ReportComment[];
  attachments: ReportAttachment[];
  bounty?: BountySummary;
}

/** Report comment */
export interface ReportComment {
  id: string;
  userId: string;
  username: string;
  profileImageUrl?: string;
  content: string;
  contentType: 'PUBLIC' | 'INTERNAL' | 'ADMIN_ONLY';
  isSystem: boolean;
  createdAt: string;
  edited: boolean;
  reactions?: Record<string, number>; // emoji -> count
}

/** Report attachment */
export interface ReportAttachment {
  id: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  url: string; // temporary signed URL
  uploadedAt: string;
  uploadedBy: {
    id: string;
    username: string;
  };
}

/** Bounty summary */
export interface BountySummary {
  id: string;
  reportId: string;
  baseAmount: number;
  bonusAmount: number;
  totalAmount: number;
  currency: string;
  yemeniRialAmount?: number;
  status: string;
  approvedAt?: string;
  paidAt?: string;
  paymentMethod?: string;
}

/** Full bounty with payment details */
export interface BountyDetail extends BountySummary {
  approvedBy?: {
    id: string;
    username: string;
  };
  approvalNotes?: string;
  yemeniComplianceApproved: boolean;
  yemeniComplianceOfficer?: {
    id: string;
    username: string;
  };
  yemeniComplianceNotes?: string;
  rejectedBy?: {
    id: string;
    username: string;
  };
  rejectionReason?: string;
  paidBy?: {
    id: string;
    username: string;
  };
  paymentReference?: string;
  transactionId?: string;
  paymentProofUrl?: string;
  payments?: PaymentTransaction[];
}

/** Payment transaction */
export interface PaymentTransaction {
  id: string;
  amount: number;
  currency: string;
  yemeniRialAmount?: number;
  exchangeRate?: number;
  method: string;
  provider?: string;
  status: string;
  reference?: string;
  transactionId?: string;
  processedAt?: string;
  notes?: string;
}

/** Yemeni banking compliance info (for user) */
export interface YemeniBankingInfo {
  bankCode: string;
  bankName: string;
  accountLast4: string;
  accountHolderName?: string; // masked
  nationalIdLast4: string;
  complianceStatus: string;
  centralBankRegistered: boolean;
  taxRegistered: boolean;
  amlCheckPassed: boolean;
  kycCompleted: boolean;
  kycLevel: string;
  monthlyLimit: number;
  singleTransactionLimit: number;
  annualLimit: number;
}

/** Yemeni academic verification info */
export interface YemeniAcademicInfo {
  universityId: string;
  universityName: string;
  studentIdLast4: string;
  academicProgram?: string;
  enrollmentYear?: number;
  expectedGraduationYear?: number;
  verificationStatus: string;
  verificationMethod: string;
  verifiedAt?: string;
  expiresAt?: string;
}

/** Notification */
export interface Notification {
  id: string;
  title: string;
  titleArabic?: string;
  message: string;
  messageArabic?: string;
  type: string; // e.g., 'report_update', 'bounty_paid'
  isRead: boolean;
  isActionable: boolean;
  actionUrl?: string;
  actionLabel?: string;
  actionLabelArabic?: string;
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  createdAt: string;
  expiresAt?: string;
}

// --------------------------------------------------------------------
// AUTHENTICATION SERVICE
// --------------------------------------------------------------------

export interface IAuthService {
  /**
   * POST /api/auth/register
   * Register a new user (researcher or institution representative)
   */
  register(
    data: RegisterRequest,
    ip?: string,
    userAgent?: string,
  ): Promise<ApiResponse<AuthResponse>>;

  /**
   * POST /api/auth/login
   * Log in with email/username and password
   */
  login(data: LoginRequest): Promise<ApiResponse<AuthResponse>>;

  /**
   * POST /api/auth/refresh
   * Refresh access token using refresh token
   */
  refreshToken(data: {
    refreshToken: string;
  }): Promise<ApiResponse<{ token: string; refreshToken: string }>>;

  /**
   * POST /api/auth/logout
   * Log out current session
   */
  logout(): Promise<ApiResponse<void>>;

  /**
   * POST /api/auth/change-password
   * Change password for authenticated user
   */
  changePassword(data: ChangePasswordRequest): Promise<ApiResponse<void>>;

  /**
   * POST /api/auth/forgot-password
   * Request password reset email
   */
  forgotPassword(data: { email: string }): Promise<ApiResponse<void>>;

  /**
   * POST /api/auth/reset-password
   * Reset password using token from email
   */
  resetPassword(data: ResetPasswordRequest): Promise<ApiResponse<void>>;

  /**
   * POST /api/auth/verify-email
   * Verify email address using token
   */
  verifyEmail(data: { token: string }): Promise<ApiResponse<void>>;

  /**
   * POST /api/auth/resend-verification
   * Resend email verification link
   */
  resendVerification(data: { email: string }): Promise<ApiResponse<void>>;

  /**
   * GET /api/auth/mfa/setup
   * Get MFA setup details (TOTP secret, QR code)
   */
  setupMfa(data: {
    method: 'totp' | 'sms' | 'email';
  }): Promise<ApiResponse<MfaSetupResponse>>;

  /**
   * POST /api/auth/mfa/verify
   * Verify and enable MFA
   */
  verifyMfa(data: { code: string; method: string }): Promise<ApiResponse<void>>;

  /**
   * POST /api/auth/mfa/disable
   * Disable MFA (requires current password)
   */
  disableMfa(data: { password: string }): Promise<ApiResponse<void>>;

  /**
   * POST /api/auth/mfa/backup-codes
   * Generate new backup codes (if enabled)
   */
  generateBackupCodes(data: {
    password: string;
  }): Promise<ApiResponse<{ codes: string[] }>>;

  /**
   * GET /api/auth/sessions
   * List all active sessions for current user
   */
  getActiveSessions(): Promise<ApiResponse<ActiveSession[]>>;

  /**
   * DELETE /api/auth/sessions/:sessionId
   * Terminate a specific session
   */
  terminateSession(sessionId: string): Promise<ApiResponse<void>>;

  /**
   * DELETE /api/auth/sessions
   * Terminate all other sessions
   */
  terminateOtherSessions(): Promise<ApiResponse<void>>;
}

// DTOs for Auth

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone?: string;
  countryCode: string;
  governorate?: string;
  city?: string;
  isYemeniStudent?: boolean;
  isYemeniAcademic?: boolean;
  isYemeniProfessional?: boolean;
  acceptedTerms: boolean;
  dataLocalizationConsent: boolean;
  invitationToken?: string; // if invited
}

export interface LoginRequest {
  identifier: string; // email or username
  password: string;
  rememberMe?: boolean; // longer session
  deviceInfo?: {
    deviceId?: string;
    deviceName?: string;
    deviceType?: string;
    userAgent?: string;
  };
}

export interface AuthResponse {
  user: UserProfile;
  token: string;
  refreshToken: string;
  expiresIn: number; // seconds
  mfaRequired?: boolean; // if true, need to provide MFA code
  mfaMethod?: string; // which MFA method is required
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export interface MfaSetupResponse {
  secret?: string; // for TOTP
  qrCode?: string; // data URL for QR code
  backupCodes?: string[]; // if generating
  method: string;
}

export interface ActiveSession {
  id: string;
  deviceName?: string;
  deviceType?: string;
  ipAddress: string;
  location?: string; // city, country
  lastActive: string; // ISO date
  createdAt: string;
  isCurrent: boolean;
}

// --------------------------------------------------------------------
// USER SERVICE
// --------------------------------------------------------------------

export interface IUserService {
  /**
   * GET /api/users/me
   * Get current authenticated user's full profile
   */
  getCurrentUser(): Promise<ApiResponse<UserDetail>>;

  /**
   * PUT /api/users/me
   * Update current user's profile
   */
  updateProfile(data: UpdateProfileRequest): Promise<ApiResponse<UserProfile>>;

  /**
   * POST /api/users/me/avatar
   * Upload profile avatar
   */
  uploadAvatar(file: File): Promise<ApiResponse<{ avatarUrl: string }>>;

  /**
   * DELETE /api/users/me/avatar
   * Remove profile avatar
   */
  deleteAvatar(): Promise<ApiResponse<void>>;

  /**
   * GET /api/users/:userId
   * Get public profile of another user (by ID)
   */
  getUserProfile(userId: string): Promise<ApiResponse<UserProfile>>;

  /**
   * GET /api/users
   * Search/list users (admin only or with filters)
   */
  listUsers(
    params: ListUsersParams,
  ): Promise<ApiResponse<{ users: UserProfile[]; total: number }>>;

  /**
   * GET /api/users/me/notifications
   * Get notifications for current user
   */
  getNotifications(
    params: PaginationParams & { unreadOnly?: boolean },
  ): Promise<
    ApiResponse<{
      notifications: Notification[];
      total: number;
      unreadCount: number;
    }>
  >;

  /**
   * PUT /api/users/me/notifications/:id/read
   * Mark a notification as read
   */
  markNotificationRead(notificationId: string): Promise<ApiResponse<void>>;

  /**
   * PUT /api/users/me/notifications/read-all
   * Mark all notifications as read
   */
  markAllNotificationsRead(): Promise<ApiResponse<void>>;

  /**
   * GET /api/users/me/notification-settings
   * Get notification preferences
   */
  getNotificationSettings(): Promise<ApiResponse<NotificationSettings>>;

  /**
   * PUT /api/users/me/notification-settings
   * Update notification preferences
   */
  updateNotificationSettings(
    settings: NotificationSettings,
  ): Promise<ApiResponse<NotificationSettings>>;

  /**
   * GET /api/users/me/payment-methods
   * List saved payment methods (for payouts)
   */
  getPaymentMethods(): Promise<ApiResponse<PaymentMethod[]>>;

  /**
   * POST /api/users/me/payment-methods
   * Add a new payment method (bank account, etc.)
   */
  addPaymentMethod(
    data: AddPaymentMethodRequest,
  ): Promise<ApiResponse<PaymentMethod>>;

  /**
   * PUT /api/users/me/payment-methods/:id/default
   * Set default payment method
   */
  setDefaultPaymentMethod(methodId: string): Promise<ApiResponse<void>>;

  /**
   * DELETE /api/users/me/payment-methods/:id
   * Remove a payment method
   */
  deletePaymentMethod(methodId: string): Promise<ApiResponse<void>>;

  /**
   * GET /api/users/me/stats
   * Get personal statistics (reports, bounties, etc.)
   */
  getUserStats(): Promise<ApiResponse<UserStats>>;

  /**
   * GET /api/users/me/activity
   * Get recent activity log (reports, comments, etc.)
   */
  getActivityLog(
    params: PaginationParams & { types?: string[] },
  ): Promise<ApiResponse<ActivityItem[]>>;

  /**
   * POST /api/users/me/verify-phone
   * Request phone verification (send SMS code)
   */
  requestPhoneVerification(data: { phone: string }): Promise<ApiResponse<void>>;

  /**
   * POST /api/users/me/verify-phone/confirm
   * Confirm phone verification with code
   */
  confirmPhoneVerification(data: { code: string }): Promise<ApiResponse<void>>;

  /**
   * GET /api/users/me/yemeni-compliance
   * Get Yemeni compliance status (academic, banking)
   */
  getYemeniComplianceStatus(): Promise<ApiResponse<YemeniComplianceStatus>>;
}

// DTOs for User

export interface UpdateProfileRequest {
  fullName?: string; // will be hashed
  bio?: string;
  bioArabic?: string;
  websiteUrl?: string;
  githubUsername?: string;
  linkedinUrl?: string;
  twitterUsername?: string;
  areasOfExpertise?: string[];
  certifications?: string[];
  toolsUsed?: string[];
  yearsOfExperience?: number;
  governorate?: string;
  city?: string;
  timezone?: string;
  preferredLanguage?: string;
}

export interface ListUsersParams extends PaginationParams {
  role?: string;
  countryCode?: string;
  governorate?: string;
  yemeniVerified?: boolean;
  accountStatus?: string;
  search?: string; // username or email partial
}

export interface NotificationSettings {
  emailEnabled: boolean;
  smsEnabled: boolean;
  inAppEnabled: boolean;
  categories: {
    reportUpdates: boolean;
    bountyUpdates: boolean;
    systemAlerts: boolean;
    yemeniCompliance: boolean;
    marketing: boolean;
    community: boolean;
  };
  quietHoursEnabled: boolean;
  quietHoursStart?: string; // "22:00"
  quietHoursEnd?: string; // "08:00"
  pauseOnYemeniHolidays: boolean;
  maxDailyEmails?: number;
}

export interface PaymentMethod {
  id: string;
  type: 'bank_yemen' | 'western_union' | 'crypto' | 'mobile_wallet';
  label: string; // user-defined name
  isDefault: boolean;
  details: {
    // For bank_yemen
    bankCode?: string;
    bankName?: string;
    accountLast4?: string;
    accountHolderName?: string; // masked
    // For western union
    fullName?: string;
    country?: string;
    city?: string;
    phone?: string; // masked
    // For crypto
    walletAddress?: string; // masked
    currency?: string;
    // For mobile wallet
    provider?: string;
    phoneNumber?: string; // masked
  };
  verified: boolean;
  createdAt: string;
}

export interface AddPaymentMethodRequest {
  type: PaymentMethod['type'];
  label: string;
  details: any; // varies by type
  setAsDefault?: boolean;
}

export interface UserStats {
  reports: {
    submitted: number;
    accepted: number;
    awarded: number;
    averageSeverity?: number;
    bySeverity: Record<string, number>;
  };
  bounties: {
    totalEarned: number;
    currency: string;
    byYear: Record<string, number>;
    pending: number;
    paid: number;
  };
  institutions: {
    helped: number;
    unique: number;
  };
  reputation: {
    score: number;
    rank?: number;
    level: string;
  };
  activity: {
    lastMonthReports: number;
    lastMonthComments: number;
    lastMonthBounties: number;
  };
  yemeniSpecific?: {
    verified: boolean;
    academicVerified: boolean;
    bankingCompliant: boolean;
    totalYemeniBounty: number;
  };
}

export interface ActivityItem {
  id: string;
  type:
    | 'report_submitted'
    | 'report_updated'
    | 'comment_added'
    | 'bounty_received'
    | 'status_changed';
  description: string;
  descriptionArabic?: string;
  timestamp: string;
  reportId?: string;
  reportTitle?: string;
  amount?: number;
  currency?: string;
  icon?: string;
}

export interface YemeniComplianceStatus {
  overallStatus: 'NON_COMPLIANT' | 'PARTIALLY_COMPLIANT' | 'FULLY_COMPLIANT';
  academic?: YemeniAcademicInfo;
  banking?: YemeniBankingInfo;
  nationalIdVerified: boolean;
  taxRegistered: boolean;
  eligibleForPayments: boolean;
  monthlyLimitRemaining?: number;
  annualLimitRemaining?: number;
}

// --------------------------------------------------------------------
// INSTITUTION SERVICE
// --------------------------------------------------------------------

export interface IInstitutionService {
  /**
   * POST /api/institutions
   * Register a new institution
   */
  createInstitution(
    data: CreateInstitutionRequest,
  ): Promise<ApiResponse<InstitutionDetail>>;

  /**
   * GET /api/institutions
   * List institutions with filters
   */
  listInstitutions(
    params: ListInstitutionsParams,
  ): Promise<
    ApiResponse<{ institutions: InstitutionProfile[]; total: number }>
  >;

  /**
   * GET /api/institutions/:id
   * Get institution details (public)
   */
  getInstitution(id: string): Promise<ApiResponse<InstitutionProfile>>;

  /**
   * GET /api/institutions/:id/detail
   * Get full institution details (owner/admin only)
   */
  getInstitutionDetail(id: string): Promise<ApiResponse<InstitutionDetail>>;

  /**
   * PUT /api/institutions/:id
   * Update institution profile (owner/admin only)
   */
  updateInstitution(
    id: string,
    data: UpdateInstitutionRequest,
  ): Promise<ApiResponse<InstitutionDetail>>;

  /**
   * POST /api/institutions/:id/logo
   * Upload institution logo
   */
  uploadLogo(id: string, file: File): Promise<ApiResponse<{ logoUrl: string }>>;

  /**
   * DELETE /api/institutions/:id/logo
   * Remove institution logo
   */
  deleteLogo(id: string): Promise<ApiResponse<void>>;

  /**
   * GET /api/institutions/:id/members
   * List members of an institution
   */
  getMembers(
    id: string,
    params: PaginationParams,
  ): Promise<ApiResponse<{ members: InstitutionMember[]; total: number }>>;

  /**
   * POST /api/institutions/:id/members
   * Add a member to institution (invite)
   */
  addMember(
    id: string,
    data: AddMemberRequest,
  ): Promise<ApiResponse<InstitutionMember>>;

  /**
   * PUT /api/institutions/:id/members/:userId
   * Update member role/permissions
   */
  updateMember(
    id: string,
    userId: string,
    data: UpdateMemberRequest,
  ): Promise<ApiResponse<InstitutionMember>>;

  /**
   * DELETE /api/institutions/:id/members/:userId
   * Remove a member from institution
   */
  removeMember(id: string, userId: string): Promise<ApiResponse<void>>;

  /**
   * GET /api/institutions/:id/programs
   * List all bounty programs of an institution
   */
  getPrograms(
    id: string,
    params: ListProgramsParams,
  ): Promise<ApiResponse<{ programs: BountyProgramSummary[]; total: number }>>;

  /**
   * POST /api/institutions/:id/verify
   * Request institution verification (submit documents)
   */
  requestVerification(
    id: string,
    data: VerificationRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * GET /api/institutions/:id/compliance
   * Get institution compliance status (Yemeni regulations)
   */
  getComplianceStatus(id: string): Promise<ApiResponse<InstitutionCompliance>>;

  /**
   * GET /api/institutions/:id/stats
   * Get institution dashboard statistics
   */
  getStats(
    id: string,
    period?: 'week' | 'month' | 'year',
  ): Promise<ApiResponse<InstitutionStats>>;

  /**
   * GET /api/institutions/:id/reports
   * Get reports submitted to this institution (with filters)
   */
  getReports(
    id: string,
    params: ListReportsParams,
  ): Promise<ApiResponse<{ reports: ReportSummary[]; total: number }>>;
}

// DTOs for Institution

export interface CreateInstitutionRequest {
  name: string;
  nameArabic?: string;
  institutionType: string;
  countryCode: string;
  governorate?: string;
  city?: string;
  description?: string;
  descriptionArabic?: string;
  websiteUrl?: string;
  contactEmail: string;
  securityEmail?: string;
  legalName?: string;
  legalNameArabic?: string;
  address?: string;
  addressArabic?: string;
  sector?: string;
  subSector?: string;
  acceptedTerms: boolean;
}

export interface ListInstitutionsParams extends PaginationParams {
  type?: string[];
  countryCode?: string;
  governorate?: string;
  verificationStatus?: string;
  hasBountyProgram?: boolean;
  search?: string;
}

export interface UpdateInstitutionRequest {
  name?: string;
  nameArabic?: string;
  description?: string;
  descriptionArabic?: string;
  websiteUrl?: string;
  contactEmail?: string;
  securityEmail?: string;
  legalName?: string;
  legalNameArabic?: string;
  address?: string;
  addressArabic?: string;
  sector?: string;
  subSector?: string;
  securityMaturityLevel?: string;
  complianceFrameworks?: string[];
  securityCertifications?: string[];
  acceptedPaymentMethods?: string[];
  paymentTermsDays?: number;
  autoPaymentEnabled?: boolean;
  yemeniBankCode?: string;
  yemeniBankAccount?: string; // will be hashed
}

export interface AddMemberRequest {
  email: string;
  membershipType: string;
  title?: string;
  department?: string;
  permissions?: {
    canManagePrograms?: boolean;
    canManageMembers?: boolean;
    canViewReports?: boolean;
    canTriageReports?: boolean;
    canPayBounties?: boolean;
    canManageSettings?: boolean;
  };
  message?: string;
}

export interface UpdateMemberRequest {
  membershipType?: string;
  title?: string;
  department?: string;
  permissions?: {
    canManagePrograms?: boolean;
    canManageMembers?: boolean;
    canViewReports?: boolean;
    canTriageReports?: boolean;
    canPayBounties?: boolean;
    canManageSettings?: boolean;
  };
}

export interface VerificationRequest {
  documents: {
    type: string; // e.g., 'registration_cert', 'tax_card'
    fileId: string; // ID after upload
  }[];
  notes?: string;
}

export interface InstitutionCompliance {
  yemeniRegistrationVerified: boolean;
  taxRegistered: boolean;
  centralBankRegistered: boolean;
  sanctionsCheckPassed: boolean;
  amlCompliant: boolean;
  dataLocalizationCompliant: boolean;
  requiredActions: string[];
  lastAuditDate?: string;
  nextAuditDue?: string;
}

export interface InstitutionStats {
  programs: {
    total: number;
    active: number;
    drafts: number;
    closed: number;
  };
  reports: {
    total: number;
    byStatus: Record<string, number>;
    bySeverity: Record<string, number>;
    averageTimeToTriage?: number; // hours
    averageTimeToResolution?: number;
  };
  bounties: {
    totalPaid: number;
    currency: string;
    averageBounty: number;
    byMonth: Array<{ month: string; amount: number }>;
  };
  researchers: {
    total: number;
    yemeni: number;
    active: number;
  };
  activity: {
    lastWeekReports: number;
    lastWeekComments: number;
    lastWeekBounties: number;
  };
}

// --------------------------------------------------------------------
// BOUNTY PROGRAM SERVICE
// --------------------------------------------------------------------

export interface IProgramService {
  /**
   * POST /api/programs
   * Create a new bounty program (institution owner/admin)
   */
  createProgram(
    data: CreateProgramRequest,
  ): Promise<ApiResponse<BountyProgramDetail>>;

  /**
   * GET /api/programs
   * List all public/active programs
   */
  listPrograms(
    params: ListProgramsParams,
  ): Promise<ApiResponse<{ programs: BountyProgramSummary[]; total: number }>>;

  /**
   * GET /api/programs/:id
   * Get program details (public)
   */
  getProgram(id: string): Promise<ApiResponse<BountyProgramDetail>>;

  /**
   * PUT /api/programs/:id
   * Update program (owner/admin only)
   */
  updateProgram(
    id: string,
    data: UpdateProgramRequest,
  ): Promise<ApiResponse<BountyProgramDetail>>;

  /**
   * DELETE /api/programs/:id
   * Delete program (soft delete, owner/admin only)
   */
  deleteProgram(id: string): Promise<ApiResponse<void>>;

  /**
   * POST /api/programs/:id/publish
   * Publish a program (change status to ACTIVE)
   */
  publishProgram(id: string): Promise<ApiResponse<BountyProgramDetail>>;

  /**
   * POST /api/programs/:id/pause
   * Pause a program (temporarily stop accepting reports)
   */
  pauseProgram(id: string): Promise<ApiResponse<BountyProgramDetail>>;

  /**
   * POST /api/programs/:id/close
   * Close a program permanently
   */
  closeProgram(id: string): Promise<ApiResponse<BountyProgramDetail>>;

  /**
   * GET /api/programs/:id/reports
   * List reports submitted to this program
   */
  getProgramReports(
    id: string,
    params: ListReportsParams,
  ): Promise<ApiResponse<{ reports: ReportSummary[]; total: number }>>;

  /**
   * GET /api/programs/:id/stats
   * Get program statistics
   */
  getProgramStats(id: string): Promise<ApiResponse<ProgramStats>>;

  /**
   * GET /api/programs/:id/access
   * List users with access to this program (for private programs)
   */
  getAccessList(id: string): Promise<ApiResponse<ProgramAccess[]>>;

  /**
   * POST /api/programs/:id/access
   * Grant access to a user for a private program
   */
  grantAccess(id: string, data: GrantAccessRequest): Promise<ApiResponse<void>>;

  /**
   * DELETE /api/programs/:id/access/:userId
   * Revoke access from a user
   */
  revokeAccess(id: string, userId: string): Promise<ApiResponse<void>>;

  /**
   * GET /api/programs/:id/eligibility
   * Check if current user is eligible to submit to this program
   */
  checkEligibility(
    id: string,
  ): Promise<ApiResponse<{ eligible: boolean; reasons?: string[] }>>;
}

// DTOs for Program

export interface CreateProgramRequest {
  institutionId: string;
  name: string;
  nameArabic?: string;
  slug?: string; // if not provided, generated from name
  description?: string;
  descriptionArabic?: string;
  shortDescription?: string;
  shortDescriptionArabic?: string;
  scopeDocument?: string;
  scopeDocumentArabic?: string;
  inScopeAssets?: any;
  outOfScopeAssets?: any;
  rulesOfEngagement?: string;
  rulesOfEngagementArabic?: string;
  testingGuidelines?: string;
  testingGuidelinesArabic?: string;
  prohibitedActions?: string;
  prohibitedActionsArabic?: string;
  legalTerms?: string;
  legalTermsArabic?: string;
  safeHarborPolicy: boolean;
  yemeniLawsCompliant: boolean;
  applicableYemeniLaws?: string[];
  requiresYemeniResidency: boolean;
  currency: string;
  minBounty: number;
  maxBounty: number;
  bountyTable?: any; // e.g., { critical: 5000, high: 2000, medium: 500, low: 100 }
  acceptYemeniRial: boolean;
  rialExchangeRate?: number;
  acceptedPaymentMethods: string[];
  requireYemeniBankAccount: boolean;
  requireTaxDocument: boolean;
  taxDocumentThresholdUsd?: number;
  allowAnonymousReports: boolean;
  requirePgpEncryption: boolean;
  requireVpn: boolean;
  require2faForResearchers: boolean;
  autoTriageEnabled: boolean;
  visibility:
    | 'PUBLIC'
    | 'PRIVATE'
    | 'YEMENI_ONLY'
    | 'ACADEMIC_ONLY'
    | 'INVITE_ONLY';
  targetYemeniStudents?: boolean;
  targetYemeniUniversities?: string[];
  yemeniGovernorateTarget?: string[];
  startDate?: string; // ISO date
  endDate?: string;
  excludeYemeniHolidays: boolean;
  holidayGracePeriodDays?: number;
}

export interface ListProgramsParams extends PaginationParams {
  institutionId?: string;
  visibility?: string[];
  status?: string[];
  countryCode?: string;
  governorate?: string;
  yemeniOnly?: boolean;
  search?: string;
}

export interface UpdateProgramRequest {
  name?: string;
  nameArabic?: string;
  description?: string;
  descriptionArabic?: string;
  shortDescription?: string;
  shortDescriptionArabic?: string;
  scopeDocument?: string;
  scopeDocumentArabic?: string;
  inScopeAssets?: any;
  outOfScopeAssets?: any;
  rulesOfEngagement?: string;
  rulesOfEngagementArabic?: string;
  testingGuidelines?: string;
  testingGuidelinesArabic?: string;
  prohibitedActions?: string;
  prohibitedActionsArabic?: string;
  legalTerms?: string;
  legalTermsArabic?: string;
  safeHarborPolicy?: boolean;
  yemeniLawsCompliant?: boolean;
  applicableYemeniLaws?: string[];
  requiresYemeniResidency?: boolean;
  minBounty?: number;
  maxBounty?: number;
  bountyTable?: any;
  acceptYemeniRial?: boolean;
  rialExchangeRate?: number;
  acceptedPaymentMethods?: string[];
  requireYemeniBankAccount?: boolean;
  requireTaxDocument?: boolean;
  taxDocumentThresholdUsd?: number;
  allowAnonymousReports?: boolean;
  requirePgpEncryption?: boolean;
  requireVpn?: boolean;
  require2faForResearchers?: boolean;
  autoTriageEnabled?: boolean;
  visibility?:
    | 'PUBLIC'
    | 'PRIVATE'
    | 'YEMENI_ONLY'
    | 'ACADEMIC_ONLY'
    | 'INVITE_ONLY';
  targetYemeniStudents?: boolean;
  targetYemeniUniversities?: string[];
  yemeniGovernorateTarget?: string[];
  startDate?: string;
  endDate?: string;
  excludeYemeniHolidays?: boolean;
  holidayGracePeriodDays?: number;
}

export interface ProgramStats {
  totalReports: number;
  openReports: number;
  averageSeverity: string;
  acceptanceRate: number;
  averageBounty: number;
  totalBountiesPaid: number;
  topResearchers: Array<{
    userId: string;
    username: string;
    reportCount: number;
    totalBounty: number;
  }>;
  reportsOverTime: Array<{ date: string; count: number }>;
  bountiesOverTime: Array<{ date: string; amount: number }>;
}

export interface ProgramAccess {
  userId: string;
  username: string;
  email?: string;
  grantedAt: string;
  grantedBy: string;
  expiresAt?: string;
}

export interface GrantAccessRequest {
  userId: string;
  expiresAt?: string; // optional expiration
  reason?: string;
}

// --------------------------------------------------------------------
// REPORT SERVICE
// --------------------------------------------------------------------

export interface IReportService {
  /**
   * POST /api/reports
   * Submit a new vulnerability report
   */
  submitReport(data: SubmitReportRequest): Promise<ApiResponse<ReportDetail>>;

  /**
   * GET /api/reports
   * List reports (with filters, based on user permissions)
   */
  listReports(
    params: ListReportsParams,
  ): Promise<ApiResponse<{ reports: ReportSummary[]; total: number }>>;

  /**
   * GET /api/reports/:id
   * Get full report details
   */
  getReport(id: string): Promise<ApiResponse<ReportDetail>>;

  /**
   * PUT /api/reports/:id
   * Update report (reporter can update until triaged)
   */
  updateReport(
    id: string,
    data: UpdateReportRequest,
  ): Promise<ApiResponse<ReportDetail>>;

  /**
   * POST /api/reports/:id/triage
   * Triage report (institution/team only)
   */
  triageReport(
    id: string,
    data: TriageReportRequest,
  ): Promise<ApiResponse<ReportDetail>>;

  /**
   * POST /api/reports/:id/accept
   * Accept report and optionally create bounty
   */
  acceptReport(
    id: string,
    data: AcceptReportRequest,
  ): Promise<ApiResponse<{ report: ReportDetail; bounty: BountyDetail }>>;

  /**
   * POST /api/reports/:id/reject
   * Reject report (with reason)
   */
  rejectReport(
    id: string,
    data: RejectReportRequest,
  ): Promise<ApiResponse<ReportDetail>>;

  /**
   * POST /api/reports/:id/duplicate
   * Mark as duplicate of another report
   */
  markDuplicate(
    id: string,
    data: { originalReportId: string; reason?: string },
  ): Promise<ApiResponse<ReportDetail>>;

  /**
   * POST /api/reports/:id/resolve
   * Mark as resolved (fixed)
   */
  resolveReport(
    id: string,
    data: { resolutionNotes?: string },
  ): Promise<ApiResponse<ReportDetail>>;

  /**
   * POST /api/reports/:id/close
   * Close report (no further action)
   */
  closeReport(
    id: string,
    data: { closeReason: string; notes?: string },
  ): Promise<ApiResponse<ReportDetail>>;

  /**
   * POST /api/reports/:id/comments
   * Add a comment to a report
   */
  addComment(
    id: string,
    data: AddCommentRequest,
  ): Promise<ApiResponse<ReportComment>>;

  /**
   * PUT /api/reports/:id/comments/:commentId
   * Edit own comment
   */
  editComment(
    reportId: string,
    commentId: string,
    data: { content: string },
  ): Promise<ApiResponse<ReportComment>>;

  /**
   * DELETE /api/reports/:id/comments/:commentId
   * Delete own comment (soft delete)
   */
  deleteComment(
    reportId: string,
    commentId: string,
  ): Promise<ApiResponse<void>>;

  /**
   * POST /api/reports/:id/attachments
   * Upload attachment to report
   */
  uploadAttachment(
    id: string,
    file: File,
    description?: string,
  ): Promise<ApiResponse<ReportAttachment>>;

  /**
   * DELETE /api/reports/:id/attachments/:attachmentId
   * Delete attachment (if permitted)
   */
  deleteAttachment(
    reportId: string,
    attachmentId: string,
  ): Promise<ApiResponse<void>>;

  /**
   * POST /api/reports/:id/assign
   * Assign report to a team member
   */
  assignReport(
    id: string,
    data: { userId: string },
  ): Promise<ApiResponse<ReportDetail>>;

  /**
   * GET /api/reports/:id/activity
   * Get activity timeline for report
   */
  getReportActivity(id: string): Promise<ApiResponse<ReportActivityItem[]>>;

  /**
   * POST /api/reports/:id/flag-yemeni
   * Flag report as containing Yemeni data (for compliance)
   */
  flagYemeniData(
    id: string,
    data: { dataTypes: string[] },
  ): Promise<ApiResponse<ReportDetail>>;

  /**
   * POST /api/reports/:id/approve-yemeni
   * Approve report from Yemeni compliance perspective (officer only)
   */
  approveYemeniCompliance(
    id: string,
    data: { notes?: string },
  ): Promise<ApiResponse<ReportDetail>>;
}

// DTOs for Report

export interface SubmitReportRequest {
  institutionId: string;
  programId?: string;
  assetType: string;
  assetUrl?: string;
  title: string;
  vulnerabilityType: string;
  stepsToReproduce: string;
  impactDescription?: string;
  attackScenario?: string;
  businessImpact?: string;
  technicalImpact?: string;
  affectedUsersCount?: string;
  pocDescription?: string;
  suggestedFix?: string;
  references?: string[];
  severity?: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFORMATIONAL';
  isAnonymous?: boolean;
  attachments?: string[]; // IDs of pre-uploaded files
  containsYemeniData?: boolean;
  yemeniDataTypes?: string[];
}

export interface ListReportsParams extends PaginationParams {
  institutionId?: string;
  programId?: string;
  reporterId?: string;
  status?: string[];
  severity?: string[];
  fromDate?: string;
  toDate?: string;
  assignedTo?: string;
  containsYemeniData?: boolean;
  search?: string; // title or description
}

export interface UpdateReportRequest {
  title?: string;
  stepsToReproduce?: string;
  impactDescription?: string;
  attackScenario?: string;
  businessImpact?: string;
  technicalImpact?: string;
  affectedUsersCount?: string;
  pocDescription?: string;
  suggestedFix?: string;
  references?: string[];
  attachments?: string[]; // new attachments to add
}

export interface TriageReportRequest {
  status: 'TRIAGED' | 'ACCEPTED' | 'REJECTED' | 'DUPLICATE' | 'INFORMATIVE';
  customSeverity?: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFORMATIONAL';
  assignedToUserId?: string;
  internalNotes?: string;
  triageNotes?: string; // will be visible to reporter
}

export interface AcceptReportRequest {
  bountyAmount?: number;
  currency?: string;
  bonusAmount?: number;
  notes?: string;
}

export interface RejectReportRequest {
  reason: string;
  details?: string;
  isInformative?: boolean; // if true, mark as informative instead of rejected
}

export interface AddCommentRequest {
  content: string;
  isInternal?: boolean; // internal comments only visible to institution team
  parentCommentId?: string; // for replies
  attachments?: string[];
}

export interface ReportActivityItem {
  id: string;
  type: string; // e.g., 'status_change', 'comment', 'attachment', 'assignment'
  description: string;
  descriptionArabic?: string;
  userId: string;
  username: string;
  timestamp: string;
  data?: any;
}

// --------------------------------------------------------------------
// BOUNTY & PAYMENT SERVICE
// --------------------------------------------------------------------

export interface IBountyService {
  /**
   * GET /api/bounties
   * List bounties (with filters)
   */
  listBounties(
    params: ListBountiesParams,
  ): Promise<ApiResponse<{ bounties: BountySummary[]; total: number }>>;

  /**
   * GET /api/bounties/:id
   * Get bounty details
   */
  getBounty(id: string): Promise<ApiResponse<BountyDetail>>;

  /**
   * POST /api/bounties/:id/approve
   * Approve a bounty (for payment)
   */
  approveBounty(
    id: string,
    data: ApproveBountyRequest,
  ): Promise<ApiResponse<BountyDetail>>;

  /**
   * POST /api/bounties/:id/reject
   * Reject a bounty (cancel)
   */
  rejectBounty(
    id: string,
    data: RejectBountyRequest,
  ): Promise<ApiResponse<BountyDetail>>;

  /**
   * POST /api/bounties/:id/payment
   * Initiate payment for a bounty
   */
  initiatePayment(
    id: string,
    data: InitiatePaymentRequest,
  ): Promise<ApiResponse<PaymentTransaction>>;

  /**
   * GET /api/bounties/:id/payments
   * Get payment history for a bounty
   */
  getPaymentHistory(id: string): Promise<ApiResponse<PaymentTransaction[]>>;

  /**
   * POST /api/bounties/:id/payments/:paymentId/confirm
   * Confirm payment completion (usually webhook or manual)
   */
  confirmPayment(
    bountyId: string,
    paymentId: string,
    data: ConfirmPaymentRequest,
  ): Promise<ApiResponse<BountyDetail>>;

  /**
   * POST /api/bounties/:id/payments/:paymentId/fail
   * Mark payment as failed
   */
  failPayment(
    bountyId: string,
    paymentId: string,
    data: { reason: string },
  ): Promise<ApiResponse<PaymentTransaction>>;

  /**
   * GET /api/bounties/stats
   * Get global bounty statistics (admin)
   */
  getGlobalBountyStats(params?: {
    from?: string;
    to?: string;
  }): Promise<ApiResponse<GlobalBountyStats>>;

  /**
   * GET /api/bounties/yemeni-compliance
   * Get Yemeni compliance status for a bounty (officer only)
   */
  getYemeniCompliance(
    bountyId: string,
  ): Promise<ApiResponse<YemeniBountyCompliance>>;

  /**
   * POST /api/bounties/:id/yemeni-approve
   * Approve from Yemeni compliance perspective
   */
  approveYemeniCompliance(
    bountyId: string,
    data: { notes?: string },
  ): Promise<ApiResponse<BountyDetail>>;
}

// DTOs for Bounty

export interface ListBountiesParams extends PaginationParams {
  institutionId?: string;
  researcherId?: string;
  reportId?: string;
  status?: string[];
  fromDate?: string;
  toDate?: string;
  minAmount?: number;
  maxAmount?: number;
  currency?: string;
  yemeniOnly?: boolean;
}

export interface ApproveBountyRequest {
  approvedAmount?: number; // if different from suggested
  notes?: string;
  skipCompliance?: boolean; // if already checked
}

export interface RejectBountyRequest {
  reason: string;
  notes?: string;
}

export interface InitiatePaymentRequest {
  method: string; // one of PaymentMethod['type']
  paymentMethodId?: string; // if user has saved methods
  details?: any; // if not using saved method
}

export interface ConfirmPaymentRequest {
  transactionId: string;
  reference?: string;
  proofUrl?: string;
  notes?: string;
}

export interface GlobalBountyStats {
  totalBountiesPaid: number;
  totalAmountPaid: number;
  currency: string;
  averageBounty: number;
  byMonth: Array<{ month: string; count: number; amount: number }>;
  byInstitution: Array<{
    institutionId: string;
    institutionName: string;
    count: number;
    amount: number;
  }>;
  byResearcher: Array<{
    researcherId: string;
    username: string;
    count: number;
    amount: number;
  }>;
  bySeverity: Record<string, { count: number; amount: number }>;
}

export interface YemeniBountyCompliance {
  bountyId: string;
  researcher: {
    yemeniVerified: boolean;
    bankingCompliant: boolean;
    taxRegistered: boolean;
  };
  paymentMethodCompliant: boolean;
  amountWithinLimits: boolean;
  centralBankApprovalRequired: boolean;
  centralBankApprovalObtained: boolean;
  taxDeducted: boolean;
  taxAmount?: number;
  taxPercentage?: number;
  sanctionsCheckPassed: boolean;
  amlCheckPassed: boolean;
  pepCheckPassed: boolean;
  overallCompliant: boolean;
  requiredActions: string[];
  notes?: string;
}

// --------------------------------------------------------------------
// YEMENI COMPLIANCE SERVICE (Admin/Officer)
// --------------------------------------------------------------------

export interface IYemeniComplianceService {
  /**
   * GET /api/compliance/researchers
   * List researchers pending Yemeni verification
   */
  listPendingResearchers(
    params: PaginationParams,
  ): Promise<ApiResponse<{ items: UserProfile[]; total: number }>>;

  /**
   * GET /api/compliance/researchers/:userId
   * Get full Yemeni compliance details for a researcher
   */
  getResearcherCompliance(
    userId: string,
  ): Promise<ApiResponse<YemeniComplianceDetail>>;

  /**
   * POST /api/compliance/researchers/:userId/verify-academic
   * Verify researcher's academic status
   */
  verifyAcademic(
    userId: string,
    data: VerifyAcademicRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * POST /api/compliance/researchers/:userId/verify-banking
   * Verify researcher's banking compliance
   */
  verifyBanking(
    userId: string,
    data: VerifyBankingRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * POST /api/compliance/researchers/:userId/verify-national-id
   * Verify national ID
   */
  verifyNationalId(
    userId: string,
    data: { nationalId: string; idImage?: string },
  ): Promise<ApiResponse<void>>;

  /**
   * POST /api/compliance/researchers/:userId/approve
   * Mark researcher as fully verified (after all checks)
   */
  approveResearcher(
    userId: string,
    data: { level: string; notes?: string },
  ): Promise<ApiResponse<void>>;

  /**
   * GET /api/compliance/bounties
   * List bounties pending Yemeni compliance approval
   */
  listPendingBounties(
    params: PaginationParams,
  ): Promise<ApiResponse<{ items: BountySummary[]; total: number }>>;

  /**
   * POST /api/compliance/bounties/:bountyId/approve
   * Approve a bounty from Yemeni compliance perspective
   */
  approveBountyCompliance(
    bountyId: string,
    data: { notes?: string },
  ): Promise<ApiResponse<void>>;

  /**
   * POST /api/compliance/bounties/:bountyId/reject
   * Reject a bounty for compliance reasons
   */
  rejectBountyCompliance(
    bountyId: string,
    data: { reason: string; notes?: string },
  ): Promise<ApiResponse<void>>;

  /**
   * GET /api/compliance/reports
   * List reports flagged for Yemeni data
   */
  listFlaggedReports(
    params: PaginationParams,
  ): Promise<ApiResponse<{ items: ReportSummary[]; total: number }>>;

  /**
   * POST /api/compliance/reports/:reportId/review
   * Review and approve a flagged report
   */
  reviewReport(
    reportId: string,
    data: { approved: boolean; notes?: string },
  ): Promise<ApiResponse<void>>;

  /**
   * POST /api/compliance/generate-report
   * Generate a regulatory report for Yemeni authorities
   */
  generateRegulatoryReport(
    data: GenerateRegulatoryReportRequest,
  ): Promise<ApiResponse<{ reportId: string; downloadUrl: string }>>;

  /**
   * GET /api/compliance/regulatory-reports
   * List previously generated regulatory reports
   */
  listRegulatoryReports(
    params: PaginationParams & { type?: string; year?: number },
  ): Promise<ApiResponse<{ items: RegulatoryReportSummary[]; total: number }>>;

  /**
   * GET /api/compliance/regulatory-reports/:id/download
   * Download a regulatory report
   */
  downloadRegulatoryReport(id: string): Promise<ApiResponse<{ url: string }>>;

  /**
   * GET /api/compliance/holidays
   * Get Yemeni holidays calendar
   */
  getHolidays(year?: number): Promise<ApiResponse<YemeniHoliday[]>>;

  /**
   * POST /api/compliance/holidays
   * Add a new holiday (admin only)
   */
  addHoliday(data: AddHolidayRequest): Promise<ApiResponse<YemeniHoliday>>;

  /**
   * GET /api/compliance/banks
   * List Yemeni banks
   */
  getBanks(): Promise<ApiResponse<YemeniBank[]>>;

  /**
   * GET /api/compliance/universities
   * List Yemeni universities
   */
  getUniversities(params?: {
    governorate?: string;
    type?: string;
  }): Promise<ApiResponse<YemeniUniversity[]>>;
}

// DTOs for Compliance

export interface YemeniComplianceDetail {
  user: UserProfile;
  academic?: YemeniAcademicInfo;
  banking?: YemeniBankingInfo;
  nationalIdVerified: boolean;
  nationalIdLast4?: string;
  taxRegistered: boolean;
  taxNumberLast4?: string;
  sanctionsCheckPassed: boolean;
  amlCheckPassed: boolean;
  pepCheckPassed: boolean;
  overallStatus: string;
  verifiedAt?: string;
  verifiedBy?: string;
  expiryDate?: string;
  requiredActions: string[];
  notes?: string;
}

export interface VerifyAcademicRequest {
  universityId: string;
  studentId: string; // will be hashed
  academicProgram?: string;
  enrollmentYear?: number;
  expectedGraduationYear?: number;
  verificationMethod: string;
  documentIds?: string[];
  notes?: string;
}

export interface VerifyBankingRequest {
  bankCode: string;
  accountNumber: string; // will be hashed
  accountHolderName: string; // will be hashed
  nationalId: string; // will be hashed
  documentIds?: string[];
  notes?: string;
}

export interface GenerateRegulatoryReportRequest {
  type:
    | 'MONTHLY_TRANSACTIONS'
    | 'QUARTERLY_COMPLIANCE'
    | 'ANNUAL_AUDIT'
    | 'SUSPICIOUS_ACTIVITY';
  period: {
    start: string; // YYYY-MM-DD
    end: string;
  };
  format?: 'PDF' | 'CSV' | 'JSON';
  includeInstitutions?: string[]; // if empty, all
}

export interface RegulatoryReportSummary {
  id: string;
  type: string;
  periodStart: string;
  periodEnd: string;
  generatedAt: string;
  generatedBy: string;
  status: string;
  format: string;
  size?: number;
}

export interface YemeniHoliday {
  id: string;
  name: string;
  nameArabic: string;
  date: string; // YYYY-MM-DD
  hijriDate?: string;
  type: string;
  subtype?: string;
  durationDays: number;
  affectsBanking: boolean;
  isRecurring: boolean;
}

export interface AddHolidayRequest {
  name: string;
  nameArabic: string;
  date: string;
  hijriDate?: string;
  type: string;
  subtype?: string;
  durationDays?: number;
  affectsBanking?: boolean;
  isRecurring?: boolean;
}

export interface YemeniBank {
  code: string;
  name: string;
  nameArabic: string;
  swiftCode?: string;
  supportsInternational: boolean;
  hasMobileWallet: boolean;
  mobileWalletName?: string;
  logoUrl?: string;
}

export interface YemeniUniversity {
  id: string;
  name: string;
  nameArabic: string;
  governorate: string;
  city: string;
  type: string;
  accreditationStatus: string;
  website?: string;
  emailDomain?: string;
}

// --------------------------------------------------------------------
// ADMIN SERVICE
// --------------------------------------------------------------------

export interface IAdminService {
  /**
   * GET /api/admin/users
   * List all users with full details
   */
  listAllUsers(
    params: ListUsersParams & { includeDeleted?: boolean },
  ): Promise<ApiResponse<{ users: UserDetail[]; total: number }>>;

  /**
   * GET /api/admin/users/:id
   * Get full user details (admin view)
   */
  getUser(id: string): Promise<ApiResponse<UserDetail>>;

  /**
   * PUT /api/admin/users/:id
   * Update user account (status, role, etc.)
   */
  updateUser(
    id: string,
    data: AdminUpdateUserRequest,
  ): Promise<ApiResponse<UserDetail>>;

  /**
   * POST /api/admin/users/:id/suspend
   * Suspend a user account
   */
  suspendUser(
    id: string,
    data: { reason: string; durationDays?: number },
  ): Promise<ApiResponse<void>>;

  /**
   * POST /api/admin/users/:id/reactivate
   * Reactivate a suspended account
   */
  reactivateUser(
    id: string,
    data: { reason?: string },
  ): Promise<ApiResponse<void>>;

  /**
   * DELETE /api/admin/users/:id
   * Soft delete a user (anonymize)
   */
  deleteUser(id: string, data: { reason: string }): Promise<ApiResponse<void>>;

  /**
   * GET /api/admin/institutions
   * List all institutions with full details
   */
  listAllInstitutions(
    params: ListInstitutionsParams & { includePending?: boolean },
  ): Promise<ApiResponse<{ institutions: InstitutionDetail[]; total: number }>>;

  /**
   * POST /api/admin/institutions/:id/verify
   * Verify an institution (change verification status)
   */
  verifyInstitution(
    id: string,
    data: { status: string; notes?: string },
  ): Promise<ApiResponse<InstitutionDetail>>;

  /**
   * GET /api/admin/reports
   * List all reports (system-wide)
   */
  listAllReports(
    params: ListReportsParams,
  ): Promise<ApiResponse<{ reports: ReportDetail[]; total: number }>>;

  /**
   * GET /api/admin/dashboard
   * System-wide statistics
   */
  getSystemStats(
    period?: 'day' | 'week' | 'month' | 'year',
  ): Promise<ApiResponse<SystemStats>>;

  /**
   * GET /api/admin/audit-logs
   * View audit logs
   */
  getAuditLogs(
    params: PaginationParams & {
      userId?: string;
      action?: string;
      fromDate?: string;
      toDate?: string;
    },
  ): Promise<ApiResponse<{ logs: AuditLogEntry[]; total: number }>>;

  /**
   * GET /api/admin/security-events
   * View security events
   */
  getSecurityEvents(
    params: PaginationParams & {
      severity?: string[];
      type?: string;
      fromDate?: string;
      toDate?: string;
    },
  ): Promise<ApiResponse<{ events: SecurityEvent[]; total: number }>>;

  /**
   * POST /api/admin/config
   * Update system configuration
   */
  updateConfig(data: UpdateConfigRequest): Promise<ApiResponse<void>>;

  /**
   * GET /api/admin/config
   * Get system configuration
   */
  getConfig(): Promise<ApiResponse<SystemConfig>>;
}

// DTOs for Admin

export interface AdminUpdateUserRequest {
  accountStatus?: string;
  securityLevel?: string;
  riskScore?: number;
  yemeniVerificationLevel?: string;
  yemeniVerified?: boolean;
  roles?: string[];
  notes?: string;
}

export interface SystemStats {
  users: {
    total: number;
    active: number;
    yemeniVerified: number;
    newLastMonth: number;
  };
  institutions: {
    total: number;
    verified: number;
    withPrograms: number;
  };
  reports: {
    total: number;
    open: number;
    resolved: number;
    averageTimeToResolution: number; // hours
  };
  bounties: {
    totalPaid: number;
    currency: string;
    averageBounty: number;
    pendingPayments: number;
  };
  payments: {
    totalProcessed: number;
    totalAmount: number;
    byMethod: Record<string, number>;
  };
  compliance: {
    pendingAcademicVerifications: number;
    pendingBankingVerifications: number;
    pendingBountyApprovals: number;
    flaggedReports: number;
  };
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userId?: string;
  username?: string;
  action: string;
  entityType: string;
  entityId: string;
  oldValues?: any;
  newValues?: any;
  ipAddress?: string;
  userAgent?: string;
}

export interface SecurityEvent {
  id: string;
  timestamp: string;
  type: string;
  severity: string;
  description: string;
  userId?: string;
  ipAddress?: string;
  sourceCountry?: string;
  status: string;
  resolvedAt?: string;
}

export interface UpdateConfigRequest {
  key: string;
  value: any;
  environment?: string;
}

export interface SystemConfig {
  [key: string]: any;
}

// --------------------------------------------------------------------
// UTILITY & HEALTH
// --------------------------------------------------------------------

export interface IUtilityService {
  /**
   * GET /api/health
   * Health check
   */
  healthCheck(): Promise<ApiResponse<{ status: string; timestamp: string }>>;

  /**
   * GET /api/versions
   * Get API versions
   */
  getVersions(): Promise<ApiResponse<{ api: string; schema: string }>>;

  /**
   * GET /api/countries
   * Get list of countries (with Yemeni governorates)
   */
  getCountries(): Promise<ApiResponse<Country[]>>;

  /**
   * GET /api/governorates
   * Get Yemeni governorates
   */
  getGovernorates(): Promise<ApiResponse<Governorate[]>>;

  /**
   * GET /api/currencies
   * Get supported currencies
   */
  getCurrencies(): Promise<ApiResponse<Currency[]>>;

  /**
   * GET /api/cwe
   * Get CWE list
   */
  getCweList(search?: string): Promise<ApiResponse<CweItem[]>>;

  /**
   * GET /api/cvss
   * Calculate CVSS score from vector
   */
  calculateCvss(
    vector: string,
  ): Promise<ApiResponse<{ score: number; severity: string }>>;
}

export interface Country {
  code: string;
  name: string;
  nameArabic?: string;
  dialCode: string;
  flag?: string;
}

export interface Governorate {
  id: string;
  name: string;
  nameArabic: string;
  cities?: string[];
}

export interface Currency {
  code: string;
  name: string;
  symbol: string;
  decimals: number;
}

export interface CweItem {
  id: number;
  name: string;
  description?: string;
} // ====================================================================
// ADDITIONAL SERVICE INTERFACES & DTOs
// ====================================================================

// --------------------------------------------------------------------
// MESSAGING SERVICE (Direct messages between users)
// --------------------------------------------------------------------

export interface IMessagingService {
  /**
   * POST /api/messages
   * Send a direct message to another user
   */
  sendMessage(data: SendMessageRequest): Promise<ApiResponse<Message>>;

  /**
   * GET /api/messages/conversations
   * List all conversations for current user
   */
  listConversations(
    params: PaginationParams,
  ): Promise<ApiResponse<{ conversations: Conversation[]; total: number }>>;

  /**
   * GET /api/messages/conversations/:userId
   * Get conversation with a specific user
   */
  getConversation(
    otherUserId: string,
    params: PaginationParams,
  ): Promise<
    ApiResponse<{ messages: Message[]; otherUser: UserProfile; total: number }>
  >;

  /**
   * PUT /api/messages/:id/read
   * Mark a message as read
   */
  markAsRead(messageId: string): Promise<ApiResponse<void>>;

  /**
   * PUT /api/messages/conversations/:userId/read-all
   * Mark all messages in a conversation as read
   */
  markConversationAsRead(otherUserId: string): Promise<ApiResponse<void>>;

  /**
   * DELETE /api/messages/:id
   * Delete a message (soft delete for self)
   */
  deleteMessage(messageId: string): Promise<ApiResponse<void>>;

  /**
   * GET /api/messages/unread-count
   * Get count of unread messages
   */
  getUnreadCount(): Promise<
    ApiResponse<{ total: number; byUser: Record<string, number> }>
  >;
}

// DTOs for Messaging

export interface SendMessageRequest {
  recipientId: string;
  content: string;
  attachments?: string[]; // file IDs
  inReplyTo?: string; // message ID
}

export interface Message {
  id: string;
  senderId: string;
  senderUsername: string;
  recipientId: string;
  content: string;
  attachments?: MessageAttachment[];
  isRead: boolean;
  readAt?: string;
  createdAt: string;
  updatedAt: string;
  inReplyTo?: string;
}

export interface MessageAttachment {
  id: string;
  fileName: string;
  fileSize: number;
  url: string; // temporary signed URL
}

export interface Conversation {
  otherUserId: string;
  otherUsername: string;
  otherProfileImage?: string;
  lastMessage: Message;
  unreadCount: number;
  updatedAt: string; // last activity
}

// --------------------------------------------------------------------
// DISPUTE SERVICE (Handle disagreements on bounties/reports)
// --------------------------------------------------------------------

export interface IDisputeService {
  /**
   * POST /api/disputes
   * Create a new dispute (reporter or institution)
   */
  createDispute(data: CreateDisputeRequest): Promise<ApiResponse<Dispute>>;

  /**
   * GET /api/disputes
   * List disputes (filtered by role)
   */
  listDisputes(
    params: ListDisputesParams,
  ): Promise<ApiResponse<{ disputes: Dispute[]; total: number }>>;

  /**
   * GET /api/disputes/:id
   * Get dispute details
   */
  getDispute(id: string): Promise<ApiResponse<DisputeDetail>>;

  /**
   * POST /api/disputes/:id/respond
   * Respond to a dispute (by other party)
   */
  respondToDispute(
    id: string,
    data: { message: string; attachments?: string[] },
  ): Promise<ApiResponse<Dispute>>;

  /**
   * POST /api/disputes/:id/escalate
   * Escalate dispute to platform admin
   */
  escalateDispute(
    id: string,
    data: { reason: string },
  ): Promise<ApiResponse<Dispute>>;

  /**
   * POST /api/disputes/:id/resolve
   * Resolve a dispute (admin only)
   */
  resolveDispute(
    id: string,
    data: ResolveDisputeRequest,
  ): Promise<ApiResponse<Dispute>>;

  /**
   * GET /api/disputes/:id/timeline
   * Get dispute timeline
   */
  getDisputeTimeline(id: string): Promise<ApiResponse<DisputeEvent[]>>;

  /**
   * POST /api/disputes/:id/evidence
   * Upload evidence for a dispute
   */
  uploadEvidence(
    id: string,
    file: File,
    description?: string,
  ): Promise<ApiResponse<DisputeEvidence>>;
}

// DTOs for Dispute

export interface CreateDisputeRequest {
  relatedEntityType: 'REPORT' | 'BOUNTY' | 'PAYMENT';
  relatedEntityId: string;
  reason: string;
  description: string;
  desiredOutcome: string;
  attachments?: string[];
}

export interface ListDisputesParams extends PaginationParams {
  status?: 'OPEN' | 'IN_REVIEW' | 'ESCALATED' | 'RESOLVED' | 'CLOSED';
  role?: 'REPORTER' | 'INSTITUTION' | 'ADMIN';
  fromDate?: string;
  toDate?: string;
}

export interface Dispute {
  id: string;
  caseNumber: string; // e.g., DSP-2024-001
  relatedEntityType: string;
  relatedEntityId: string;
  relatedEntityTitle?: string;
  createdBy: {
    id: string;
    username: string;
    role: 'REPORTER' | 'INSTITUTION' | 'ADMIN';
  };
  againstParty: {
    id: string;
    username: string;
    role: string;
  };
  reason: string;
  description: string;
  status: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
  outcome?: string;
}

export interface DisputeDetail extends Dispute {
  messages: DisputeMessage[];
  evidence: DisputeEvidence[];
  timeline: DisputeEvent[];
  adminNotes?: string;
}

export interface DisputeMessage {
  id: string;
  userId: string;
  username: string;
  content: string;
  attachments?: string[];
  createdAt: string;
}

export interface DisputeEvidence {
  id: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  url: string;
  description?: string;
  uploadedBy: string;
  uploadedAt: string;
}

export interface DisputeEvent {
  id: string;
  type: string; // e.g., 'CREATED', 'RESPONDED', 'ESCALATED', 'RESOLVED'
  description: string;
  userId: string;
  username: string;
  timestamp: string;
  data?: any;
}

export interface ResolveDisputeRequest {
  resolution:
    | 'IN_FAVOR_OF_REPORTER'
    | 'IN_FAVOR_OF_INSTITUTION'
    | 'COMPROMISE'
    | 'DISMISSED';
  notes: string;
  action?: {
    adjustBounty?: number; // new amount
    adjustPayment?: boolean;
    suspendUser?: string; // user ID
    warning?: string;
  };
}

// --------------------------------------------------------------------
// COLLABORATION SERVICE (Team reports – multiple researchers)
// --------------------------------------------------------------------

export interface ICollaborationService {
  /**
   * POST /api/reports/:id/team
   * Invite another researcher to collaborate on a report
   */
  inviteCollaborator(
    reportId: string,
    data: { userId: string; role: 'CO_AUTHOR' | 'REVIEWER' },
  ): Promise<ApiResponse<void>>;

  /**
   * PUT /api/reports/:id/team/:userId/accept
   * Accept invitation to collaborate
   */
  acceptInvitation(
    reportId: string,
    invitationId: string,
  ): Promise<ApiResponse<void>>;

  /**
   * PUT /api/reports/:id/team/:userId/decline
   * Decline invitation
   */
  declineInvitation(
    reportId: string,
    invitationId: string,
  ): Promise<ApiResponse<void>>;

  /**
   * GET /api/reports/:id/team
   * List collaborators on a report
   */
  listCollaborators(reportId: string): Promise<ApiResponse<Collaborator[]>>;

  /**
   * PUT /api/reports/:id/team/:userId/role
   * Change collaborator role (owner only)
   */
  updateCollaboratorRole(
    reportId: string,
    userId: string,
    data: { role: string },
  ): Promise<ApiResponse<void>>;

  /**
   * DELETE /api/reports/:id/team/:userId
   * Remove a collaborator (owner only)
   */
  removeCollaborator(
    reportId: string,
    userId: string,
  ): Promise<ApiResponse<void>>;

  /**
   * GET /api/users/:userId/collaborations
   * List reports where user is a collaborator
   */
  listCollaborations(
    userId: string,
    params: PaginationParams,
  ): Promise<ApiResponse<{ reports: ReportSummary[]; total: number }>>;

  /**
   * POST /api/reports/:id/team/leave
   * Leave a collaborative report
   */
  leaveReport(reportId: string): Promise<ApiResponse<void>>;
}

// DTOs for Collaboration

export interface Collaborator {
  userId: string;
  username: string;
  profileImage?: string;
  role: 'OWNER' | 'CO_AUTHOR' | 'REVIEWER';
  invitedBy?: string;
  invitedAt: string;
  joinedAt?: string;
  permissions: {
    canEdit: boolean;
    canAddComments: boolean;
    canUploadAttachments: boolean;
    canInvite: boolean;
  };
}

// --------------------------------------------------------------------
// GAMIFICATION SERVICE (Leaderboards, badges, achievements)
// --------------------------------------------------------------------

export interface IGamificationService {
  /**
   * GET /api/leaderboard
   * Get global leaderboard
   */
  getLeaderboard(
    params: LeaderboardParams,
  ): Promise<ApiResponse<LeaderboardEntry[]>>;

  /**
   * GET /api/leaderboard/yemeni
   * Get Yemeni-specific leaderboard
   */
  getYemeniLeaderboard(
    params: LeaderboardParams,
  ): Promise<ApiResponse<LeaderboardEntry[]>>;

  /**
   * GET /api/leaderboard/institutions
   * Get institution leaderboard (by bounties paid, reports resolved)
   */
  getInstitutionLeaderboard(
    params: LeaderboardParams,
  ): Promise<ApiResponse<InstitutionLeaderboardEntry[]>>;

  /**
   * GET /api/users/me/badges
   * Get badges earned by current user
   */
  getMyBadges(): Promise<ApiResponse<UserBadge[]>>;

  /**
   * GET /api/users/:userId/badges
   * Get badges of another user
   */
  getUserBadges(userId: string): Promise<ApiResponse<UserBadge[]>>;

  /**
   * GET /api/badges
   * List all available badges and achievements
   */
  listBadges(): Promise<ApiResponse<BadgeDefinition[]>>;

  /**
   * GET /api/users/me/achievements
   * Get progress on achievements
   */
  getAchievementProgress(): Promise<ApiResponse<AchievementProgress[]>>;

  /**
   * GET /api/users/me/levels
   * Get current level and progress
   */
  getLevelInfo(): Promise<ApiResponse<LevelInfo>>;

  /**
   * GET /api/users/me/reputation-history
   * Get reputation score history (graph)
   */
  getReputationHistory(
    period?: 'week' | 'month' | 'year',
  ): Promise<ApiResponse<ReputationHistoryPoint[]>>;

  /**
   * GET /api/streaks
   * Get current user's streaks (submission streaks, etc.)
   */
  getStreaks(): Promise<ApiResponse<StreakInfo>>;
}

// DTOs for Gamification

export interface LeaderboardParams {
  period?: 'all' | 'month' | 'week' | 'year';
  limit?: number;
  offset?: number;
  category?: 'bounties' | 'reports' | 'acceptance_rate' | 'reputation';
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  profileImage?: string;
  countryCode: string;
  yemeniVerified: boolean;
  score: number; // based on category
  reportsAccepted: number;
  totalBounty: number;
  reputation: number;
}

export interface InstitutionLeaderboardEntry {
  rank: number;
  institutionId: string;
  name: string;
  logoUrl?: string;
  countryCode: string;
  score: number; // e.g., total bounties paid
  totalBountiesPaid: number;
  reportsResolved: number;
  averageSeverity?: string;
}

export interface BadgeDefinition {
  id: string;
  name: string;
  nameArabic?: string;
  description: string;
  descriptionArabic?: string;
  iconUrl: string;
  category: string; // e.g., 'submission', 'quality', 'community'
  tier?: 'bronze' | 'silver' | 'gold' | 'platinum';
  criteria: string; // how to earn
  points: number;
}

export interface UserBadge {
  badge: BadgeDefinition;
  earnedAt: string;
  context?: string; // e.g., report ID
  isFeatured: boolean;
}

export interface AchievementProgress {
  achievementId: string;
  name: string;
  description: string;
  progress: number; // current value
  target: number; // required value
  percentage: number;
  completed: boolean;
  completedAt?: string;
  reward?: {
    points: number;
    badge?: BadgeDefinition;
  };
}

export interface LevelInfo {
  currentLevel: number;
  currentXP: number;
  nextLevelXP: number;
  progress: number; // percentage to next level
  totalXP: number;
  title?: string;
  titleArabic?: string;
}

export interface ReputationHistoryPoint {
  date: string; // YYYY-MM-DD
  score: number;
  change: number; // delta from previous
}

export interface StreakInfo {
  currentSubmissionStreak: number; // consecutive days with submissions
  longestSubmissionStreak: number;
  currentCommentStreak: number;
  longestCommentStreak: number;
  lastSubmissionDate?: string;
  lastCommentDate?: string;
}

// --------------------------------------------------------------------
// INTEGRATION SERVICE (Webhooks, API keys, OAuth apps)
// --------------------------------------------------------------------

export interface IIntegrationService {
  /**
   * POST /api/integrations/webhooks
   * Register a new outgoing webhook
   */
  createWebhook(data: CreateWebhookRequest): Promise<ApiResponse<Webhook>>;

  /**
   * GET /api/integrations/webhooks
   * List registered webhooks
   */
  listWebhooks(
    params: PaginationParams,
  ): Promise<ApiResponse<{ webhooks: Webhook[]; total: number }>>;

  /**
   * GET /api/integrations/webhooks/:id
   * Get webhook details
   */
  getWebhook(id: string): Promise<ApiResponse<WebhookDetail>>;

  /**
   * PUT /api/integrations/webhooks/:id
   * Update webhook
   */
  updateWebhook(
    id: string,
    data: UpdateWebhookRequest,
  ): Promise<ApiResponse<Webhook>>;

  /**
   * DELETE /api/integrations/webhooks/:id
   * Delete webhook
   */
  deleteWebhook(id: string): Promise<ApiResponse<void>>;

  /**
   * POST /api/integrations/webhooks/:id/test
   * Test webhook by sending a sample event
   */
  testWebhook(
    id: string,
  ): Promise<ApiResponse<{ success: boolean; response?: any }>>;

  /**
   * GET /api/integrations/webhooks/:id/deliveries
   * List delivery attempts for a webhook
   */
  listWebhookDeliveries(
    id: string,
    params: PaginationParams,
  ): Promise<ApiResponse<{ deliveries: WebhookDelivery[]; total: number }>>;

  /**
   * POST /api/integrations/api-keys
   * Create a new API key for programmatic access
   */
  createApiKey(data: CreateApiKeyRequest): Promise<ApiResponse<ApiKey>>;

  /**
   * GET /api/integrations/api-keys
   * List API keys
   */
  listApiKeys(): Promise<ApiResponse<ApiKey[]>>;

  /**
   * DELETE /api/integrations/api-keys/:id
   * Revoke an API key
   */
  revokeApiKey(id: string): Promise<ApiResponse<void>>;

  /**
   * POST /api/integrations/oauth/clients
   * Register an OAuth 2.0 client application
   */
  registerOAuthClient(
    data: RegisterOAuthClientRequest,
  ): Promise<ApiResponse<OAuthClient>>;

  /**
   * GET /api/integrations/oauth/clients
   * List OAuth clients
   */
  listOAuthClients(): Promise<ApiResponse<OAuthClient[]>>;

  /**
   * PUT /api/integrations/oauth/clients/:id
   * Update OAuth client
   */
  updateOAuthClient(
    id: string,
    data: UpdateOAuthClientRequest,
  ): Promise<ApiResponse<OAuthClient>>;

  /**
   * DELETE /api/integrations/oauth/clients/:id
   * Delete OAuth client
   */
  deleteOAuthClient(id: string): Promise<ApiResponse<void>>;

  /**
   * GET /api/integrations/events
   * Get available event types for webhooks
   */
  getEventTypes(): Promise<ApiResponse<EventTypeDefinition[]>>;
}

// DTOs for Integrations

export interface CreateWebhookRequest {
  url: string;
  description?: string;
  events: string[]; // e.g., ['report.submitted', 'bounty.paid']
  secret?: string; // for HMAC signature
  isActive?: boolean;
  headers?: Record<string, string>;
}

export interface Webhook {
  id: string;
  url: string;
  description?: string;
  events: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  lastTriggeredAt?: string;
  lastSuccessAt?: string;
  lastFailureAt?: string;
  failureCount: number;
}

export interface WebhookDetail extends Webhook {
  secret?: string; // only shown once
  headers?: Record<string, string>;
  deliveries?: WebhookDelivery[];
}

export interface UpdateWebhookRequest {
  url?: string;
  description?: string;
  events?: string[];
  secret?: string;
  isActive?: boolean;
  headers?: Record<string, string>;
}

export interface WebhookDelivery {
  id: string;
  webhookId: string;
  event: string;
  payload: any;
  responseStatus?: number;
  responseBody?: string;
  success: boolean;
  attempt: number;
  durationMs: number;
  createdAt: string;
}

export interface CreateApiKeyRequest {
  name: string;
  expiresAt?: string;
  permissions?: string[]; // list of permission codes
}

export interface ApiKey {
  id: string;
  name: string;
  prefix: string; // first few chars for identification
  createdAt: string;
  expiresAt?: string;
  lastUsedAt?: string;
  permissions: string[];
  key?: string; // full key (only returned on creation)
}

export interface RegisterOAuthClientRequest {
  name: string;
  redirectUris: string[];
  allowedGrants: string[]; // e.g., ['authorization_code', 'refresh_token']
  logoUrl?: string;
  description?: string;
}

export interface OAuthClient {
  id: string;
  clientId: string;
  clientSecret?: string; // only on creation
  name: string;
  redirectUris: string[];
  allowedGrants: string[];
  logoUrl?: string;
  description?: string;
  createdAt: string;
  createdBy: string;
  isActive: boolean;
}

export interface UpdateOAuthClientRequest {
  name?: string;
  redirectUris?: string[];
  allowedGrants?: string[];
  logoUrl?: string;
  description?: string;
  isActive?: boolean;
}

export interface EventTypeDefinition {
  name: string;
  description: string;
  category: string;
  samplePayload?: any;
}

// --------------------------------------------------------------------
// SUPPORT SERVICE (Helpdesk tickets)
// --------------------------------------------------------------------

export interface ISupportService {
  /**
   * POST /api/support/tickets
   * Create a new support ticket
   */
  createTicket(data: CreateTicketRequest): Promise<ApiResponse<Ticket>>;

  /**
   * GET /api/support/tickets
   * List user's tickets
   */
  listTickets(
    params: PaginationParams & { status?: string[] },
  ): Promise<ApiResponse<{ tickets: Ticket[]; total: number }>>;

  /**
   * GET /api/support/tickets/:id
   * Get ticket details
   */
  getTicket(id: string): Promise<ApiResponse<TicketDetail>>;

  /**
   * POST /api/support/tickets/:id/reply
   * Reply to a ticket (user or agent)
   */
  replyToTicket(
    id: string,
    data: { message: string; attachments?: string[] },
  ): Promise<ApiResponse<TicketMessage>>;

  /**
   * PUT /api/support/tickets/:id/status
   * Change ticket status (user can close, agent can update)
   */
  updateTicketStatus(
    id: string,
    data: { status: string; reason?: string },
  ): Promise<ApiResponse<Ticket>>;

  /**
   * POST /api/support/tickets/:id/assign
   * Assign ticket to agent (admin only)
   */
  assignTicket(
    id: string,
    data: { agentId: string },
  ): Promise<ApiResponse<Ticket>>;

  /**
   * GET /api/support/faq
   * Get frequently asked questions
   */
  getFaq(category?: string): Promise<ApiResponse<FaqItem[]>>;

  /**
   * POST /api/support/feedback
   * Submit feedback about the platform
   */
  submitFeedback(data: {
    type: string;
    message: string;
    rating?: number;
  }): Promise<ApiResponse<void>>;
}

// DTOs for Support

export interface CreateTicketRequest {
  subject: string;
  category: 'ACCOUNT' | 'REPORT' | 'BOUNTY' | 'PAYMENT' | 'TECHNICAL' | 'OTHER';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  message: string;
  attachments?: string[];
  relatedEntityId?: string; // e.g., report ID
}

export interface Ticket {
  id: string;
  ticketNumber: string;
  subject: string;
  category: string;
  priority: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'WAITING_ON_USER' | 'RESOLVED' | 'CLOSED';
  createdBy: {
    id: string;
    username: string;
  };
  assignedTo?: {
    id: string;
    username: string;
  };
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  closedAt?: string;
  messageCount: number;
  lastMessageAt?: string;
}

export interface TicketDetail extends Ticket {
  messages: TicketMessage[];
  attachments: TicketAttachment[];
  internalNotes?: string[]; // for agents
}

export interface TicketMessage {
  id: string;
  userId: string;
  username: string;
  content: string;
  attachments?: string[];
  isInternal: boolean; // internal notes visible only to agents
  createdAt: string;
}

export interface TicketAttachment {
  id: string;
  fileName: string;
  fileSize: number;
  url: string;
}

export interface FaqItem {
  id: string;
  question: string;
  questionArabic?: string;
  answer: string;
  answerArabic?: string;
  category: string;
  order: number;
}

// --------------------------------------------------------------------
// EXPORT SERVICE (Data export for users/institutions)
// --------------------------------------------------------------------

export interface IExportService {
  /**
   * POST /api/export/reports
   * Request export of reports (as CSV/JSON)
   */
  requestReportsExport(
    data: ExportReportsRequest,
  ): Promise<ApiResponse<ExportJob>>;

  /**
   * POST /api/export/bounties
   * Request export of bounties
   */
  requestBountiesExport(
    data: ExportBountiesRequest,
  ): Promise<ApiResponse<ExportJob>>;

  /**
   * POST /api/export/institution-data
   * Request full institution data export (admin only)
   */
  requestInstitutionExport(
    institutionId: string,
    data: ExportInstitutionRequest,
  ): Promise<ApiResponse<ExportJob>>;

  /**
   * GET /api/export/jobs
   * List user's export jobs
   */
  listExportJobs(
    params: PaginationParams,
  ): Promise<ApiResponse<{ jobs: ExportJob[]; total: number }>>;

  /**
   * GET /api/export/jobs/:id
   * Get export job status and download URL
   */
  getExportJob(id: string): Promise<ApiResponse<ExportJobDetail>>;

  /**
   * DELETE /api/export/jobs/:id
   * Delete an export job (and associated file)
   */
  deleteExportJob(id: string): Promise<ApiResponse<void>>;

  /**
   * POST /api/export/jobs/:id/cancel
   * Cancel a pending export job
   */
  cancelExportJob(id: string): Promise<ApiResponse<void>>;
}

// DTOs for Export

export interface ExportReportsRequest {
  format: 'CSV' | 'JSON' | 'EXCEL';
  filters: ListReportsParams;
  includeFields?: string[]; // specific columns
  emailWhenReady?: boolean;
}

export interface ExportBountiesRequest {
  format: 'CSV' | 'JSON' | 'EXCEL';
  filters: ListBountiesParams;
  includeFields?: string[];
  emailWhenReady?: boolean;
}

export interface ExportInstitutionRequest {
  format: 'CSV' | 'JSON' | 'EXCEL';
  sections: string[]; // e.g., ['reports', 'bounties', 'members', 'programs']
  dateRange?: DateRange;
  emailWhenReady?: boolean;
}

export interface ExportJob {
  id: string;
  type: string; // e.g., 'reports', 'bounties', 'institution'
  format: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  progress: number; // 0-100
  createdAt: string;
  completedAt?: string;
  expiresAt?: string;
  fileSize?: number;
  recordCount?: number;
  errorMessage?: string;
}

export interface ExportJobDetail extends ExportJob {
  downloadUrl?: string; // temporary signed URL
  filters: any;
  includedFields?: string[];
}

// --------------------------------------------------------------------
// BULK OPERATION SERVICE (Batch actions on reports, bounties, etc.)
// --------------------------------------------------------------------

export interface IBulkOperationService {
  /**
   * POST /api/bulk/reports/status
   * Bulk update report status (institution/admin only)
   */
  bulkUpdateReportStatus(
    data: BulkUpdateReportStatusRequest,
  ): Promise<ApiResponse<BulkOperationJob>>;

  /**
   * POST /api/bulk/reports/assign
   * Bulk assign reports to a team member
   */
  bulkAssignReports(
    data: BulkAssignReportsRequest,
  ): Promise<ApiResponse<BulkOperationJob>>;

  /**
   * POST /api/bulk/bounties/approve
   * Bulk approve bounties
   */
  bulkApproveBounties(
    data: BulkApproveBountiesRequest,
  ): Promise<ApiResponse<BulkOperationJob>>;

  /**
   * POST /api/bulk/bounties/pay
   * Bulk initiate payments for bounties
   */
  bulkPayBounties(
    data: BulkPayBountiesRequest,
  ): Promise<ApiResponse<BulkOperationJob>>;

  /**
   * POST /api/bulk/users/verify-yemeni
   * Bulk verify Yemeni researchers (admin only)
   */
  bulkVerifyYemeniUsers(
    data: BulkVerifyYemeniRequest,
  ): Promise<ApiResponse<BulkOperationJob>>;

  /**
   * GET /api/bulk/jobs
   * List bulk operation jobs
   */
  listBulkJobs(
    params: PaginationParams,
  ): Promise<ApiResponse<{ jobs: BulkOperationJob[]; total: number }>>;

  /**
   * GET /api/bulk/jobs/:id
   * Get bulk job details and results
   */
  getBulkJob(id: string): Promise<ApiResponse<BulkOperationJobDetail>>;

  /**
   * POST /api/bulk/jobs/:id/cancel
   * Cancel a pending bulk job
   */
  cancelBulkJob(id: string): Promise<ApiResponse<void>>;
}

// DTOs for Bulk Operations

export interface BulkUpdateReportStatusRequest {
  reportIds: string[];
  status: string;
  internalNotes?: string;
  notifyReporters?: boolean;
  institutionId: string; // for permission check
}

export interface BulkAssignReportsRequest {
  reportIds: string[];
  assignToUserId: string;
  notes?: string;
  institutionId: string;
}

export interface BulkApproveBountiesRequest {
  bountyIds: string[];
  approvedAmounts?: Record<string, number>; // override per bounty
  notes?: string;
  institutionId: string;
}

export interface BulkPayBountiesRequest {
  bountyIds: string[];
  paymentMethod: string;
  scheduledDate?: string;
  institutionId: string;
}

export interface BulkVerifyYemeniRequest {
  userIds: string[];
  verificationLevel: string;
  notes?: string;
}

export interface BulkOperationJob {
  id: string;
  type: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  totalItems: number;
  processedItems: number;
  succeeded: number;
  failed: number;
  createdAt: string;
  completedAt?: string;
  createdBy: string;
}

export interface BulkOperationJobDetail extends BulkOperationJob {
  items: BulkOperationItem[];
  summary?: any;
  errorLog?: string;
}

export interface BulkOperationItem {
  id: string; // original entity ID
  status: 'SUCCESS' | 'FAILED';
  result?: any;
  error?: string;
}

// --------------------------------------------------------------------
// REPORT DRAFT SERVICE (Save reports as drafts before submission)
// --------------------------------------------------------------------

export interface IReportDraftService {
  /**
   * POST /api/reports/drafts
   * Create a new draft report
   */
  createDraft(data: CreateDraftRequest): Promise<ApiResponse<ReportDraft>>;

  /**
   * GET /api/reports/drafts
   * List user's drafts
   */
  listDrafts(
    params: PaginationParams,
  ): Promise<ApiResponse<{ drafts: ReportDraft[]; total: number }>>;

  /**
   * GET /api/reports/drafts/:id
   * Get a specific draft
   */
  getDraft(id: string): Promise<ApiResponse<ReportDraft>>;

  /**
   * PUT /api/reports/drafts/:id
   * Update a draft
   */
  updateDraft(
    id: string,
    data: UpdateDraftRequest,
  ): Promise<ApiResponse<ReportDraft>>;

  /**
   * DELETE /api/reports/drafts/:id
   * Delete a draft
   */
  deleteDraft(id: string): Promise<ApiResponse<void>>;

  /**
   * POST /api/reports/drafts/:id/submit
   * Submit a draft as a final report
   */
  submitDraft(id: string): Promise<ApiResponse<ReportDetail>>;

  /**
   * POST /api/reports/drafts/:id/duplicate
   * Duplicate a draft (to use as template)
   */
  duplicateDraft(id: string): Promise<ApiResponse<ReportDraft>>;
}

// DTOs for Drafts

export interface CreateDraftRequest {
  institutionId?: string;
  programId?: string;
  title?: string;
  vulnerabilityType?: string;
  stepsToReproduce?: string;
  impactDescription?: string;
  severity?: string;
  attachments?: string[]; // file IDs
  isAnonymous?: boolean;
}

export interface ReportDraft {
  id: string;
  userId: string;
  institutionId?: string;
  programId?: string;
  title?: string;
  vulnerabilityType?: string;
  stepsToReproduce?: string;
  impactDescription?: string;
  severity?: string;
  attachments: string[]; // file IDs
  isAnonymous: boolean;
  lastSavedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateDraftRequest {
  institutionId?: string;
  programId?: string;
  title?: string;
  vulnerabilityType?: string;
  stepsToReproduce?: string;
  impactDescription?: string;
  severity?: string;
  attachments?: string[];
  isAnonymous?: boolean;
}

// --------------------------------------------------------------------
// ANALYTICS SERVICE (Advanced analytics endpoints)
// --------------------------------------------------------------------

export interface IAnalyticsService {
  /**
   * GET /api/analytics/reports/trends
   * Get report submission trends over time
   */
  getReportTrends(
    params: AnalyticsTimeParams,
  ): Promise<ApiResponse<TimeSeriesData[]>>;

  /**
   * GET /api/analytics/bounties/trends
   * Get bounty payment trends
   */
  getBountyTrends(
    params: AnalyticsTimeParams,
  ): Promise<ApiResponse<TimeSeriesData[]>>;

  /**
   * GET /api/analytics/reports/by-severity
   * Breakdown of reports by severity
   */
  getReportsBySeverity(
    params: AnalyticsFilterParams,
  ): Promise<ApiResponse<CategoryCount[]>>;

  /**
   * GET /api/analytics/reports/by-type
   * Breakdown by vulnerability type
   */
  getReportsByType(
    params: AnalyticsFilterParams,
  ): Promise<ApiResponse<CategoryCount[]>>;

  /**
   * GET /api/analytics/bounties/by-institution
   * Bounties paid per institution
   */
  getBountiesByInstitution(
    params: AnalyticsFilterParams,
  ): Promise<ApiResponse<InstitutionBountyStats[]>>;

  /**
   * GET /api/analytics/users/active
   * Active users over time
   */
  getActiveUsers(
    params: AnalyticsTimeParams,
  ): Promise<ApiResponse<TimeSeriesData[]>>;

  /**
   * GET /api/analytics/yemeni-compliance
   * Yemeni compliance stats (verification rates, etc.)
   */
  getYemeniComplianceStats(): Promise<ApiResponse<YemeniComplianceStats>>;

  /**
   * GET /api/analytics/institution/:id/performance
   * Performance metrics for a specific institution
   */
  getInstitutionPerformance(
    institutionId: string,
    period?: string,
  ): Promise<ApiResponse<InstitutionPerformance>>;

  /**
   * GET /api/analytics/researcher/:id/performance
   * Performance metrics for a researcher
   */
  getResearcherPerformance(
    userId: string,
    period?: string,
  ): Promise<ApiResponse<ResearcherPerformance>>;

  /**
   * GET /api/analytics/custom
   * Run custom analytics query (admin only)
   */
  runCustomQuery(data: CustomQueryRequest): Promise<ApiResponse<any>>;
}

// DTOs for Analytics

export interface AnalyticsTimeParams {
  from: string;
  to: string;
  interval: 'day' | 'week' | 'month' | 'quarter' | 'year';
  institutionId?: string;
  programId?: string;
  countryCode?: string;
}

export interface AnalyticsFilterParams {
  from?: string;
  to?: string;
  institutionId?: string;
  programId?: string;
  countryCode?: string;
  severity?: string[];
  status?: string[];
}

export interface TimeSeriesData {
  timestamp: string; // start of interval
  value: number;
  [key: string]: any; // additional dimensions
}

export interface CategoryCount {
  category: string;
  count: number;
  percentage?: number;
  value?: number; // for amounts
}

export interface InstitutionBountyStats {
  institutionId: string;
  institutionName: string;
  totalBounties: number;
  totalAmount: number;
  currency: string;
  averageBounty: number;
  reportCount: number;
}

export interface YemeniComplianceStats {
  totalYemeniUsers: number;
  verifiedAcademic: number;
  verifiedBanking: number;
  fullyCompliant: number;
  pendingVerification: number;
  averageMonthlyLimit: number;
  totalBountiesToYemeni: number;
}

export interface InstitutionPerformance {
  institutionId: string;
  period: string;
  reportsReceived: number;
  reportsTriaged: number;
  reportsAccepted: number;
  averageTimeToTriage: number; // hours
  averageTimeToBounty: number; // hours
  totalBountiesPaid: number;
  averageBountyAmount: number;
  researcherSatisfaction?: number; // 1-5
  topResearchers: Array<{
    userId: string;
    username: string;
    reports: number;
    bounties: number;
  }>;
}

export interface ResearcherPerformance {
  userId: string;
  period: string;
  reportsSubmitted: number;
  reportsAccepted: number;
  acceptanceRate: number;
  totalBountiesEarned: number;
  averageBountyPerReport: number;
  averageSeverity: string;
  topInstitutions: Array<{
    institutionId: string;
    name: string;
    reports: number;
    bounties: number;
  }>;
}

export interface CustomQueryRequest {
  sql: string; // only for admin, sanitized
  params?: any;
}

// --------------------------------------------------------------------
// TRUST & SAFETY SERVICE (Reporting abuse, moderation)
// --------------------------------------------------------------------

export interface ITrustSafetyService {
  /**
   * POST /api/report-abuse
   * Report abusive content (user, comment, report)
   */
  reportAbuse(data: ReportAbuseRequest): Promise<ApiResponse<void>>;

  /**
   * GET /api/moderation/queue
   * Get moderation queue (admin/moderator only)
   */
  getModerationQueue(
    params: PaginationParams & { type?: string[] },
  ): Promise<ApiResponse<{ items: ModerationItem[]; total: number }>>;

  /**
   * POST /api/moderation/:id/review
   * Review a reported item
   */
  reviewReportedItem(
    id: string,
    data: ReviewModerationRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * POST /api/moderation/:id/action
   * Take action on a reported item (warn, suspend, delete)
   */
  takeModerationAction(
    id: string,
    data: ModerationActionRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * GET /api/moderation/blocked-users
   * List users blocked by current user
   */
  getBlockedUsers(): Promise<ApiResponse<UserProfile[]>>;

  /**
   * POST /api/moderation/block-user
   * Block another user
   */
  blockUser(userId: string): Promise<ApiResponse<void>>;

  /**
   * DELETE /api/moderation/block-user/:userId
   * Unblock a user
   */
  unblockUser(userId: string): Promise<ApiResponse<void>>;

  /**
   * GET /api/moderation/content-policy
   * Get platform content policy
   */
  getContentPolicy(): Promise<ApiResponse<ContentPolicy>>;
}

// DTOs for Trust & Safety

export interface ReportAbuseRequest {
  entityType: 'USER' | 'REPORT' | 'COMMENT' | 'MESSAGE' | 'INSTITUTION';
  entityId: string;
  reason: string;
  description?: string;
  attachments?: string[];
}

export interface ModerationItem {
  id: string;
  entityType: string;
  entityId: string;
  entitySummary: string; // e.g., comment preview, report title
  reportedBy: {
    id: string;
    username: string;
  };
  reportedAt: string;
  reason: string;
  description?: string;
  status: 'PENDING' | 'IN_REVIEW' | 'RESOLVED' | 'DISMISSED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  flags: string[]; // e.g., 'SPAM', 'HATE_SPEECH', 'HARASSMENT'
  attachments?: string[];
}

export interface ReviewModerationRequest {
  notes: string;
  action?:
    | 'DISMISS'
    | 'WARN_USER'
    | 'DELETE_CONTENT'
    | 'SUSPEND_USER'
    | 'BAN_USER';
  actionDetails?: any;
}

export interface ModerationActionRequest {
  action: string;
  reason: string;
  duration?: number; // for suspensions
  notifyUser?: boolean;
}

export interface ContentPolicy {
  version: string;
  lastUpdated: string;
  sections: Array<{
    title: string;
    titleArabic?: string;
    content: string;
    contentArabic?: string;
  }>;
}

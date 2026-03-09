// ============================================================================
// SERVICE INTERFACES - Enhanced with Security Best Practices
// Version: 1.1
// 
// This file defines the contract for all platform services.
// Each method includes detailed JSDoc comments explaining:
// - Purpose and business logic
// - Required permissions (roles / permissions)
// - Security considerations (rate limiting, input validation, data masking, etc.)
// - Error handling expectations
// - Idempotency requirements (where applicable)
// - Logging and audit requirements
//
// Developers implementing these services MUST adhere to these guidelines
// to ensure the platform remains secure against external attacks.
// ============================================================================

import {
  // Enums (imported from your enum file)
  AuditEntityType,
  BackupFrequency,
  BackupStatus,
  BackupType,
  BountyStatus,
  BulkOperationStatus,
  ComplianceRecordStatus,
  ComplianceRecordType,
  DisputePriority,
  DisputeStatus,
  ExportFormat,
  FileCategory,
  FileScanStatus,
  JobStatus,
  JobType,
  NotificationChannel,
  PaymentGatewayProvider,
  PaymentMethodType,
  PaymentTransactionStatus,
  PermissionRiskLevel,
  ProgramStatus,
  ProgramVisibility,
  ReportStatus,
  SearchEntityType,
  SecurityEventCategory,
  SecurityEventSeverity,
  SecurityEventStatus,
  Severity,
  SupportTicketCategory,
  SupportTicketStatus,
  YemeniVerificationLevel,
  AnomalyRuleType,
  KeyState,
  InstitutionType,
  AssetType,
  VerificationMethod,
  // Additional enums from the updated file
  InstitutionVerificationStatus,
  InstitutionMembershipType,
  DisclosureStatus,
  SensitivityLevel,
  BankAccountType,
  NationalIdType,
  KycLevel,
  AcademicVerificationStatus,
  RegulatoryReportType,
  RegulatoryReportStatus,
  SecurityLevel,
  ReportSource,
  CommentType,
  ModerationStatus,
  AttachmentAccessLevel,
} from '../enums/enum';

import {
  // Response interfaces
  AchievementProgress,
  ActiveSession,
  ActivityItem,
  ApiKey,
  ApiResponse,
  AuditLogEntry,
  AuthorizationScope,
  AuthResponse,
  BadgeDefinition,
  BountyDetail,
  BountyProgramDetail,
  BountyProgramSummary,
  BountySummary,
  BulkOperationJob,
  BulkOperationJobDetail,
  CategoryCount,
  Collaborator,
  ComplianceRecord,
  ContentPolicy,
  Conversation,
  Country,
  CreateRoleRequest,
  Currency,
  CweItem,
  DataRetentionPolicy,
  Dispute,
  DisputeDetail,
  DisputeEvent,
  DisputeEvidence,
  EventTypeDefinition,
  ExportJob,
  ExportJobDetail,
  FaqItem,
  FileInfo,
  GlobalBountyStats,
  Governorate,
  InstitutionBountyStats,
  InstitutionCompliance,
  InstitutionDetail,
  InstitutionLeaderboardEntry,
  InstitutionMember,
  InstitutionPerformance,
  InstitutionProfile,
  InstitutionStats,
  JobInfo,
  LeaderboardEntry,
  LevelInfo,
  Message,
  MfaSetupResponse,
  ModerationItem,
  NotificationMessage,
  NotificationSettings,
  OAuthClient,
  PaymentMethod,
  PaymentTransaction,
  PaymentTransactionDetail,
  PermissionFilters,
  PermissionGrantOptions,
  PermissionInterface,
  ProgramAccess,
  ProgramStats,
  RegulatoryReportSummary,
  ReportActivityItem,
  ReportAttachment,
  ReportComment,
  ReportDetail,
  ReportDraft,
  ReportSummary,
  ReputationHistoryPoint,
  ResearcherPerformance,
  RoleAssignmentOptions,
  RoleFilters,
  RoleInheritance,
  RoleInterface,
  StreakInfo,
  SystemConfig,
  SystemStats,
  Ticket,
  TicketDetail,
  TicketMessage,
  TimeSeriesData,
  UpdateRoleRequest,
  UserBadge,
  UserDetail,
  UserProfile,
  UserRoleAssignment,
  UserStats,
  Webhook,
  WebhookDelivery,
  WebhookDetail,
  YemeniBank,
  YemeniBountyCompliance,
  YemeniComplianceDetail,
  YemeniComplianceStats,
  YemeniComplianceStatus,
  YemeniHoliday,
  YemeniUniversity,
  AnomalyRule,
  SecurityEvent,
  BackupVerificationResult,
  SearchResponse,
  Suggestion,
  PaymentIntentResponse,
  UserNotification,
  AuditChainVerificationResult,
  AuditChainTip,
  NotificationTemplate,
  SecurityConfiguration,
  SchemaMigration,
  SchemaVersion,
    BackupSchedule,
  BackupRecord,
  UserSession,
  EncryptionKeyReference,
  EncryptedData,
  IpGeolocation,
  SanctionsScreeningResult,
} from './responses';

import {
  // DTOs (request objects)
  PaginationParams,
  DateRange,
  RegisterRequest,
  LoginRequest,
  RefreshTokenRequest,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  VerifyEmailRequest,
  ResendVerificationRequest,
  SetupMfaRequest,
  VerifyMfaRequest,
  DisableMfaRequest,
  GenerateBackupCodesRequest,
  UpdateProfileRequest,
  ListUsersParams,
  AddPaymentMethodRequest,
  RequestPhoneVerificationRequest,
  ConfirmPhoneVerificationRequest,
  UpdateNotificationSettingsRequest,
  CreateInstitutionRequest,
  ListInstitutionsParams,
  UpdateInstitutionRequest,
  MemberPermissions,
  AddMemberRequest,
  UpdateMemberRequest,
  VerificationDocument,
  VerificationRequest,
  CreateProgramRequest,
  ListProgramsParams,
  UpdateProgramRequest,
  GrantAccessRequest,
  SubmitReportRequest,
  ListReportsParams,
  UpdateReportRequest,
  TriageReportRequest,
  AcceptReportRequest,
  RejectReportRequest,
  MarkDuplicateRequest,
  ResolveReportRequest,
  CloseReportRequest,
  AddCommentRequest,
  EditCommentRequest,
  AssignReportRequest,
  FlagYemeniDataRequest,
  ApproveYemeniComplianceRequest,
  ListBountiesParams,
  ApproveBountyRequest,
  RejectBountyRequest,
  InitiatePaymentRequest,
  ConfirmPaymentRequest,
  VerifyAcademicRequest,
  VerifyBankingRequest,
  VerifyNationalIdRequest,
  ApproveResearcherRequest,
  ApproveBountyComplianceRequest,
  RejectBountyComplianceRequest,
  ReviewReportRequest,
  RegulatoryReportPeriod,
  GenerateRegulatoryReportRequest,
  AddHolidayRequest,
  AdminUpdateUserRequest,
  SuspendUserRequest,
  ReactivateUserRequest,
  DeleteUserRequest,
  VerifyInstitutionRequest,
  UpdateConfigRequest,
  SendMessageRequest,
  CreateDisputeRequest,
  ListDisputesParams,
  RespondToDisputeRequest,
  EscalateDisputeRequest,
  ResolveDisputeRequest,
  InviteCollaboratorRequest,
  UpdateCollaboratorRoleRequest,
  CreateWebhookRequest,
  UpdateWebhookRequest,
  CreateApiKeyRequest,
  RegisterOAuthClientRequest,
  UpdateOAuthClientRequest,
  CreateTicketRequest,
  ReplyToTicketRequest,
  UpdateTicketStatusRequest,
  AssignTicketRequest,
  SubmitFeedbackRequest,
  ExportReportsRequest,
  ExportBountiesRequest,
  ExportInstitutionRequest,
  BulkUpdateReportStatusRequest,
  BulkAssignReportsRequest,
  BulkApproveBountiesRequest,
  BulkPayBountiesRequest,
  BulkVerifyYemeniRequest,
  CreateDraftRequest,
  UpdateDraftRequest,
  AnalyticsTimeParams,
  AnalyticsFilterParams,
  ReportAbuseRequest,
  ReviewModerationRequest,
  ModerationActionRequest,
  InitiateUploadRequest,
  InitiateUploadResponse,
  CompleteUploadRequest,
  ListFilesParams,
  SendEmailRequest,
  SendSmsRequest,
  SendPushRequest,
  SendInAppRequest,
  ListNotificationsParams,
  EnqueueJobRequest,
  ListJobsParams,
  CancelJobRequest,
  SearchRequest,
  SuggestRequest,
  ListAuditLogsParams,
  ExportAuditLogsRequest,
  CreatePaymentRequest,
  RefundPaymentRequest,
  ListPaymentsParams,
  CreateBackupScheduleRequest,
  UpdateBackupScheduleRequest,

  ListBackupSchedulesParams,
  ListBackupRecordsParams,
  TriggerBackupRequest,
  RestoreBackupRequest,
  CreateAnomalyRuleRequest,
  UpdateAnomalyRuleRequest,
  ListAnomalyRulesParams,
  ListSecurityEventsParams,
  UpdateSecurityEventRequest,
  AcknowledgeSecurityEventRequest,
  TriggerAnomalyEvaluationRequest,
  ExportSecurityEventsRequest,
  CreateDataRetentionPolicyRequest,
  UpdateDataRetentionPolicyRequest,
  ListDataRetentionPoliciesParams,
  ExecuteRetentionPolicyRequest,
  CreateComplianceRecordRequest,
  UpdateComplianceRecordRequest,
  ListComplianceRecordsParams,
  LeaderboardParams,
  UpdateNotificationTemplateRequest,
  CreateNotificationTemplateRequest,
  CreateKeyReferenceRequest,
  UpdateKeyReferenceRequest,
} from '../dto/dto';

// ============================================================================
// AUTHORIZATION SERVICE INTERFACE
// ============================================================================

/**
 * Service responsible for managing roles, permissions, and access control.
 * Supports both global and resource‑scoped (institution/program) authorisation.
 *
 * SECURITY NOTES:
 * - All methods must verify that the caller has the necessary permissions
 *   to perform the requested operation.
 * - Methods that accept a `userId` must ensure the caller is either that user
 *   or has appropriate admin rights (e.g., `PLATFORM_ADMIN`).
 * - All permission checks must be logged for audit purposes.
 * - Role assignments and permission grants are sensitive; require elevated
 *   privileges and should be logged.
 */
export interface IAuthorizationService {
  /**
   * Check if a user has a specific permission in a given scope.
   * This is an internal method, not exposed directly to clients.
   *
   * @param userId - The user's UUID.
   * @param permission - Permission code (e.g., "report:read").
   * @param scope - Optional scope (institutionId, programId).
   * @returns True if the user has the permission.
   */
  checkPermission(
    userId: string,
    permission: string,
    scope?: AuthorizationScope,
  ): Promise<boolean>;

  /**
   * Check if a user has at least one of the given permissions.
   * Internal method.
   */
  hasAnyPermission(
    userId: string,
    permissions: string[],
    scope?: AuthorizationScope,
  ): Promise<boolean>;

  /**
   * Check if a user has all of the given permissions.
   * Internal method.
   */
  hasAllPermissions(
    userId: string,
    permissions: string[],
    scope?: AuthorizationScope,
  ): Promise<boolean>;

  /**
   * Retrieve all permission codes a user has in a given scope.
   * Internal method.
   */
  getUserPermissions(
    userId: string,
    scope?: AuthorizationScope,
  ): Promise<string[]>;

  /**
   * Assign a role to a user within an optional scope.
   *
   * SECURITY:
   * - Caller must have permission to assign roles (e.g., `role:assign`).
   * - The assignment must be logged, including reason and expiry.
   * - If the role requires Yemeni verification, the user must be verified.
   *
   * @param userId - The user to assign to.
   * @param roleId - The role UUID.
   * @param assignorId - UUID of the user making the assignment.
   * @param options - Additional options (expiry, reason, etc.).
   */
  assignRoleToUser(
    userId: string,
    roleId: string,
    assignorId: string,
    options?: RoleAssignmentOptions,
  ): Promise<void>;

  /**
   * Remove a role from a user within a scope.
   *
   * SECURITY:
   * - Caller must have permission to revoke roles.
   * - Log the revocation.
   */
  removeRoleFromUser(
    userId: string,
    roleId: string,
    revokerId: string,
    scope?: AuthorizationScope,
  ): Promise<void>;

  /**
   * Get all roles assigned to a user in a given scope.
   * Internal method (can be used by other services).
   */
  getUserRoles(
    userId: string,
    scope?: AuthorizationScope,
  ): Promise<UserRoleAssignment[]>;

  /**
   * Check if a user has a specific role (by code) in a given scope.
   * Internal method.
   */
  hasRole(
    userId: string,
    roleCode: string,
    scope?: AuthorizationScope,
  ): Promise<boolean>;

  /**
   * Get all users that have a specific role in a given scope.
   *
   * SECURITY:
   * - Caller must have permission to view role assignments.
   * - The list of users may be sensitive; ensure proper scoping.
   */
  getUsersWithRole(
    roleId: string,
    scope?: AuthorizationScope,
  ): Promise<string[]>;

  /**
   * Grant a direct permission to a user (overrides role‑based permissions).
   *
   * SECURITY:
   * - Highly sensitive; caller must have `permission:grant` privilege.
   * - Must be logged.
   * - Consider whether a permission should be allowed to be granted directly
   *   (role-based is preferred).
   */
  grantUserPermission(
    userId: string,
    permissionId: string,
    grantorId: string,
    options?: PermissionGrantOptions,
  ): Promise<void>;

  /**
   * Revoke a directly granted permission from a user.
   */
  revokeUserPermission(
    userId: string,
    permissionId: string,
    revokerId: string,
    scope?: AuthorizationScope,
  ): Promise<void>;

  /**
   * Assign a permission to a role.
   *
   * SECURITY:
   * - Caller must have `role:manage` permission.
   * - Log the change.
   */
  assignPermissionToRole(
    roleId: string,
    permissionId: string,
    grantorId: string,
    options?: PermissionGrantOptions,
  ): Promise<void>;

  /**
   * Remove a permission from a role.
   */
  removePermissionFromRole(
    roleId: string,
    permissionId: string,
    revokerId: string,
    scope?: AuthorizationScope,
  ): Promise<void>;

  /**
   * Get all permissions assigned to a role.
   */
  getRolePermissions(
    roleId: string,
    scope?: AuthorizationScope,
  ): Promise<PermissionInterface[]>;

  /**
   * Check resource ownership or permission.
   * Useful for endpoints where a user may have special permissions for their own resources.
   *
   * @param userId - The user's UUID.
   * @param resourceOwnerId - UUID of the resource owner.
   * @param permissionAny - Permission code for any resource (e.g., "report:read:any").
   * @param permissionOwn - Permission code for own resources (e.g., "report:read:own").
   * @param scope - Optional scope.
   * @returns True if the user has the appropriate permission.
   */
  checkResourcePermission(
    userId: string,
    resourceOwnerId: string,
    permissionAny: string,
    permissionOwn: string,
    scope?: AuthorizationScope,
  ): Promise<boolean>;

  /**
   * List all permissions with optional filters.
   *
   * SECURITY:
   * - Caller must have `permission:list` permission.
   */
  listPermissions(filters?: PermissionFilters): Promise<PermissionInterface[]>;

  /**
   * List all roles with optional filters.
   *
   * SECURITY:
   * - Caller must have `role:list` permission.
   */
  listRoles(filters?: RoleFilters): Promise<RoleInterface[]>;

  /**
   * Create a new custom role.
   *
   * SECURITY:
   * - Caller must have `role:create` permission.
   * - Log the creation.
   * - Validate that the role code is unique and follows naming conventions.
   */
  createRole(
    data: CreateRoleRequest,
    creatorId: string,
  ): Promise<RoleInterface>;

  /**
   * Update an existing role.
   *
   * SECURITY:
   * - Caller must have `role:update` permission.
   * - System roles (isSystemRole=true) should not be updatable by non-system users.
   */
  updateRole(
    roleId: string,
    data: UpdateRoleRequest,
    updaterId: string,
  ): Promise<RoleInterface>;

  /**
   * Delete a role (only custom roles can be deleted).
   *
   * SECURITY:
   * - Caller must have `role:delete` permission.
   * - Ensure no users are currently assigned to the role before deletion.
   */
  deleteRole(roleId: string, deleterId: string): Promise<void>;

  /**
   * Set role inheritance (a role can inherit permissions from another role).
   *
   * SECURITY:
   * - Caller must have `role:manage` permission.
   * - Prevent circular inheritance.
   */
  setRoleInheritance(
    roleId: string,
    inheritsFromRoleId: string | null,
    updaterId: string,
  ): Promise<void>;

  /**
   * Get inheritance information for a role.
   */
  getRoleInheritance(roleId: string): Promise<RoleInheritance>;

  /**
   * Assign a role to a user within a specific program.
   * Convenience method for program‑scoped assignments.
   */
  assignProgramRole(
    userId: string,
    roleId: string,
    programId: string,
    assignorId: string,
    options?: Omit<RoleAssignmentOptions, 'scopeType' | 'scopeId'>,
  ): Promise<void>;

  /**
   * Remove a role from a user within a program.
   */
  removeProgramRole(
    userId: string,
    roleId: string,
    programId: string,
    revokerId: string,
  ): Promise<void>;

  /**
   * Get all users that have a specific role in a given program.
   */
  getUsersWithProgramRole(roleId: string, programId: string): Promise<string[]>;

  /**
   * Get all roles assigned to a user in a specific program.
   */
  getUserProgramRoles(
    userId: string,
    programId: string,
  ): Promise<UserRoleAssignment[]>;

  /**
   * Check if a user has a specific permission in a program context.
   */
  checkProgramPermission(
    userId: string,
    permission: string,
    programId: string,
  ): Promise<boolean>;

  /**
   * Get all permissions a user has within a program.
   */
  getUserProgramPermissions(
    userId: string,
    programId: string,
  ): Promise<string[]>;

  /**
   * Check if a role is designed for program‑level scoping.
   */
  isProgramRole(roleId: string): Promise<boolean>;

  /**
   * Get all roles that are applicable at the program level.
   */
  getProgramRoles(): Promise<RoleInterface[]>;

  /**
   * Check if a user can manage a program (e.g., edit settings, manage members).
   */
  canManageProgram(userId: string, programId: string): Promise<boolean>;

  /**
   * Check if a user can review reports for a program.
   */
  canReviewProgramReports(userId: string, programId: string): Promise<boolean>;

  /**
   * Check if a user can triage reports for a program.
   */
  canTriageProgramReports(userId: string, programId: string): Promise<boolean>;

  /**
   * Check if a user can view reports for a program.
   */
  canViewProgramReports(userId: string, programId: string): Promise<boolean>;

  /**
   * Check if a user can manage access to a program (grant/revoke access).
   */
  canManageProgramAccess(userId: string, programId: string): Promise<boolean>;
}

// ============================================================================
// AUTHENTICATION SERVICE INTERFACE
// ============================================================================

/**
 * Service handling user authentication, registration, MFA, and session management.
 *
 * SECURITY NOTES:
 * - All authentication endpoints must be protected against brute-force attacks
 *   (rate limiting, account lockout after multiple failures).
 * - Passwords must be hashed using a strong algorithm (bcrypt with cost factor ≥12).
 * - Tokens (JWT) must be signed with a strong secret, have short expiration,
 *   and be transmitted only over HTTPS.
 * - Refresh tokens must be stored securely (hashed) and rotated.
 * - MFA setup and verification must be protected against replay attacks.
 * - All authentication events must be logged for audit.
 */
export interface IAuthService {
  /**
   * Register a new user.
   *
   * SECURITY:
   * - Validate that the email and username are not already taken.
   * - Enforce password policy (already in DTO).
   * - Hash the password before storing.
   * - Send a verification email (with a secure, expiring token).
   * - Log the registration attempt (success/failure).
   * - Rate limit per IP to prevent account creation abuse.
   *
   * @param data - Registration data.
   * @param ip - Client IP address (for audit).
   * @param userAgent - Client user agent (for audit).
   * @returns Auth response with tokens and user profile, or MFA required flag.
   */
  register(
    data: RegisterRequest,
    ip?: string,
    userAgent?: string,
  ): Promise<ApiResponse<AuthResponse>>;

  /**
   * Authenticate a user and issue tokens.
   *
   * SECURITY:
   * - Rate limit per IP and per username.
   * - After a configurable number of failures, lock the account temporarily.
   * - Check if the account is locked or suspended.
   * - If MFA is enabled, return `mfaRequired` and do not issue tokens.
   * - On success, create a session and return tokens.
   * - Log the login attempt.
   */
  login(data: LoginRequest): Promise<ApiResponse<AuthResponse>>;

  /**
   * Refresh an access token using a refresh token.
   *
   * SECURITY:
   * - Validate that the refresh token exists and is not revoked.
   * - Check that it hasn't expired.
   * - Rotate the refresh token (issue a new one, invalidate the old).
   * - Log the refresh event.
   */
  refreshToken(
    data: RefreshTokenRequest,
  ): Promise<ApiResponse<{ token: string; refreshToken: string }>>;

  /**
   * Logout the current user (invalidate the session).
   *
   * SECURITY:
   * - Revoke the session token.
   * - Optionally, also revoke refresh token.
   */
  logout(): Promise<ApiResponse<void>>;

  /**
   * Change the password for the authenticated user.
   *
   * SECURITY:
   * - Verify the current password.
   * - Ensure the new password meets policy and is not in the password history.
   * - Hash the new password.
   * - Invalidate all existing sessions except the current one (optional but recommended).
   * - Log the change.
   */
  changePassword(data: ChangePasswordRequest): Promise<ApiResponse<void>>;

  /**
   * Initiate password reset (send email with token).
   *
   * SECURITY:
   * - Always return success to prevent email enumeration.
   * - Generate a secure, short-lived token and email it.
   * - Rate limit per email/IP.
   */
  forgotPassword(data: ForgotPasswordRequest): Promise<ApiResponse<void>>;

  /**
   * Reset password using a token received via email.
   *
   * SECURITY:
   * - Validate the token (exists, not expired, not used).
   * - Ensure the new password meets policy.
   * - Invalidate the token after use.
   * - Log the reset.
   */
  resetPassword(data: ResetPasswordRequest): Promise<ApiResponse<void>>;

  /**
   * Verify email address using a token.
   *
   * SECURITY:
   * - Validate token, mark email as verified.
   * - Token should be single-use.
   */
  verifyEmail(data: VerifyEmailRequest): Promise<ApiResponse<void>>;

  /**
   * Resend email verification link.
   *
   * SECURITY:
   * - Rate limit per email.
   * - Only allow if email not yet verified.
   */
  resendVerification(
    data: ResendVerificationRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * Set up multi‑factor authentication for the current user.
   *
   * SECURITY:
   * - Require password confirmation before allowing setup.
   * - For TOTP, generate a secret and return QR code.
   * - Store the secret hashed (or encrypted).
   * - Generate backup codes (store hashed).
   */
  setupMfa(data: SetupMfaRequest): Promise<ApiResponse<MfaSetupResponse>>;

  /**
   * Verify and enable MFA using a code.
   *
   * SECURITY:
   * - Validate the code (TOTP, SMS, etc.).
   * - Enable MFA for the user.
   * - Log the event.
   */
  verifyMfa(data: VerifyMfaRequest): Promise<ApiResponse<void>>;

  /**
   * Disable MFA for the current user.
   *
   * SECURITY:
   * - Require password confirmation.
   * - Remove MFA secrets and backup codes.
   * - Log the event.
   */
  disableMfa(data: DisableMfaRequest): Promise<ApiResponse<void>>;

  /**
   * Generate new backup codes for MFA recovery.
   *
   * SECURITY:
   * - Require password confirmation.
   * - Invalidate old backup codes.
   * - Store new codes hashed.
   * - Return plain codes only once.
   */
  generateBackupCodes(
    data: GenerateBackupCodesRequest,
  ): Promise<ApiResponse<{ codes: string[] }>>;

  /**
   * Get all active sessions for the current user.
   *
   * SECURITY:
   * - Only return sessions belonging to the authenticated user.
   * - Mask sensitive device info if necessary.
   */
  getActiveSessions(): Promise<ApiResponse<ActiveSession[]>>;

  /**
   * Terminate a specific session (logout from that device).
   *
   * SECURITY:
   * - Ensure the session belongs to the user (or user has admin rights).
   * - Revoke the session token.
   */
  terminateSession(sessionId: string): Promise<ApiResponse<void>>;

  /**
   * Terminate all sessions except the current one.
   *
   * SECURITY:
   * - Revoke all other sessions for the user.
   * - Log the action.
   */
  terminateOtherSessions(): Promise<ApiResponse<void>>;
}

// ============================================================================
// USER SERVICE INTERFACE
// ============================================================================

/**
 * Service for managing user profiles, settings, and personal data.
 *
 * SECURITY NOTES:
 * - All methods must ensure that the authenticated user can only access their own data,
 *   unless they have elevated permissions (e.g., admin).
 * - Personal data (email, phone, etc.) must be masked in responses unless the user
 *   is the owner or has explicit permission.
 * - Payment method details must be stored encrypted; only last 4 digits returned.
 * - File uploads (avatar) must be validated for type, size, and scanned for malware.
 * - All changes to user data must be logged.
 */
export interface IUserService {
  /**
   * Get the profile of the currently authenticated user.
   *
   * SECURITY:
   * - Returns detailed information including email, phone (masked?).
   * - No special permissions needed beyond authentication.
   */
  getCurrentUser(): Promise<ApiResponse<UserDetail>>;

  /**
   * Update the profile of the current user.
   *
   * SECURITY:
   * - Only allow updating fields that the user is allowed to change.
   * - Validate input (already in DTO).
   * - Log changes.
   */
  updateProfile(data: UpdateProfileRequest): Promise<ApiResponse<UserProfile>>;

  /**
   * Upload a new avatar image.
   *
   * SECURITY:
   * - Validate file type (e.g., image/jpeg, image/png).
   * - Limit file size (e.g., 2 MB).
   * - Scan for malware.
   * - Store with a random filename to prevent path traversal.
   */
  uploadAvatar(file: File): Promise<ApiResponse<{ avatarUrl: string }>>;

  /**
   * Delete the current user's avatar.
   */
  deleteAvatar(): Promise<ApiResponse<void>>;

  /**
   * Get a public profile of another user.
   *
   * SECURITY:
   * - Return only non-sensitive information (as defined in UserProfile).
   * - Do not include email, phone, etc.
   */
  getUserProfile(userId: string): Promise<ApiResponse<UserProfile>>;

  /**
   * List users with optional filters.
   *
   * SECURITY:
   * - Admin only. Requires `user:list` permission.
   * - Return limited profile (UserProfile), not full details.
   */
  listUsers(
    params: ListUsersParams,
  ): Promise<ApiResponse<{ users: UserProfile[]; total: number }>>;

  /**
   * Get notifications for the current user.
   *
   * SECURITY:
   * - Only return notifications belonging to the user.
   */
  getNotifications(
    params: PaginationParams & { unreadOnly?: boolean },
  ): Promise<
    ApiResponse<{
      notifications: UserNotification[];
      total: number;
      unreadCount: number;
    }>
  >;

  /**
   * Mark a specific notification as read.
   */
  markNotificationRead(notificationId: string): Promise<ApiResponse<void>>;

  /**
   * Mark all notifications as read for the current user.
   */
  markAllNotificationsRead(): Promise<ApiResponse<void>>;

  /**
   * Get notification settings for the current user.
   */
  getNotificationSettings(): Promise<ApiResponse<NotificationSettings>>;

  /**
   * Update notification settings.
   */
  updateNotificationSettings(
    settings: UpdateNotificationSettingsRequest,
  ): Promise<ApiResponse<NotificationSettings>>;

  /**
   * Get saved payment methods for the current user.
   *
   * SECURITY:
   * - Mask sensitive data (return only last 4 digits, etc.).
   */
  getPaymentMethods(): Promise<ApiResponse<PaymentMethod[]>>;

  /**
   * Add a new payment method.
   *
   * SECURITY:
   * - Encrypt sensitive details before storage.
   * - Validate the details (e.g., bank account number format).
   */
  addPaymentMethod(
    data: AddPaymentMethodRequest,
  ): Promise<ApiResponse<PaymentMethod>>;

  /**
   * Set a payment method as default.
   */
  setDefaultPaymentMethod(methodId: string): Promise<ApiResponse<void>>;

  /**
   * Delete a payment method.
   */
  deletePaymentMethod(methodId: string): Promise<ApiResponse<void>>;

  /**
   * Get statistics for the current user (reports, bounties, reputation).
   */
  getUserStats(): Promise<ApiResponse<UserStats>>;

  /**
   * Get activity log for the current user.
   */
  getActivityLog(
    params: PaginationParams & { types?: string[] },
  ): Promise<ApiResponse<ActivityItem[]>>;

  /**
   * Request verification of a phone number.
   *
   * SECURITY:
   * - Rate limit per user/IP.
   * - Generate a secure code and send via SMS.
   */
  requestPhoneVerification(
    data: RequestPhoneVerificationRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * Confirm phone verification with a code.
   *
   * SECURITY:
   * - Validate the code (check attempts, expiry).
   * - Mark phone as verified.
   */
  confirmPhoneVerification(
    data: ConfirmPhoneVerificationRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * Get Yemeni compliance status for the current user.
   *
   * SECURITY:
   * - Only the user themselves or compliance officers can view this.
   */
  getYemeniComplianceStatus(): Promise<ApiResponse<YemeniComplianceStatus>>;
}

// ============================================================================
// INSTITUTION SERVICE INTERFACE
// ============================================================================

/**
 * Service for managing institutions (organisations running bounty programs).
 *
 * SECURITY NOTES:
 * - Institution data is sensitive; access must be restricted based on membership.
 * - Only institution owners/admins can modify institution details.
 * - Members with appropriate permissions can view certain data.
 * - Verification requests contain sensitive documents; must be stored securely.
 */
export interface IInstitutionService {
  /**
   * Create a new institution.
   *
   * SECURITY:
   * - Anyone can create? Possibly require email verification or payment to prevent spam.
   * - The creator becomes the institution owner (membershipType = OWNER).
   * - Log the creation.
   */
  createInstitution(
    data: CreateInstitutionRequest,
  ): Promise<ApiResponse<InstitutionDetail>>;

  /**
   * List institutions with filters.
   *
   * SECURITY:
   * - Public endpoint; return only public information.
   * - Do not expose pending/private institutions to unauthorized users.
   */
  listInstitutions(
    params: ListInstitutionsParams,
  ): Promise<
    ApiResponse<{ institutions: InstitutionProfile[]; total: number }>
  >;

  /**
   * Get a public institution profile.
   *
   * SECURITY:
   * - Return only public information.
   */
  getInstitution(id: string): Promise<ApiResponse<InstitutionProfile>>;

  /**
   * Get detailed institution information.
   *
   * SECURITY:
   * - Requires that the user is a member of the institution or an admin.
   * - Return detailed data including member list (if permitted).
   */
  getInstitutionDetail(id: string): Promise<ApiResponse<InstitutionDetail>>;

  /**
   * Update institution details.
   *
   * SECURITY:
   * - Only users with `canManageSettings` permission (or institution owner) can update.
   */
  updateInstitution(
    id: string,
    data: UpdateInstitutionRequest,
  ): Promise<ApiResponse<InstitutionDetail>>;

  /**
   * Upload a logo for the institution.
   *
   * SECURITY:
   * - Validate file type and size.
   * - Only users with `canManageSettings` can upload.
   */
  uploadLogo(id: string, file: File): Promise<ApiResponse<{ logoUrl: string }>>;

  /**
   * Delete the institution logo.
   */
  deleteLogo(id: string): Promise<ApiResponse<void>>;

  /**
   * Get members of an institution.
   *
   * SECURITY:
   * - Only members of the institution can view the member list.
   * - Optionally, restrict to users with `canManageMembers`.
   */
  getMembers(
    id: string,
    params: PaginationParams,
  ): Promise<ApiResponse<{ members: InstitutionMember[]; total: number }>>;

  /**
   * Add a member to the institution (invite or direct add).
   *
   * SECURITY:
   * - Only users with `canManageMembers` can add.
   * - If inviting, send an invitation email with a token.
   */
  addMember(
    id: string,
    data: AddMemberRequest,
  ): Promise<ApiResponse<InstitutionMember>>;

  /**
   * Update a member's role or permissions.
   *
   * SECURITY:
   * - Only users with `canManageMembers` can update.
   */
  updateMember(
    id: string,
    userId: string,
    data: UpdateMemberRequest,
  ): Promise<ApiResponse<InstitutionMember>>;

  /**
   * Remove a member from the institution.
   *
   * SECURITY:
   * - Only users with `canManageMembers` can remove.
   */
  removeMember(id: string, userId: string): Promise<ApiResponse<void>>;

  /**
   * Get programs belonging to the institution.
   *
   * SECURITY:
   * - Programs are filtered by visibility and user's access.
   */
  getPrograms(
    id: string,
    params: ListProgramsParams,
  ): Promise<ApiResponse<{ programs: BountyProgramSummary[]; total: number }>>;

  /**
   * Submit a verification request for the institution.
   *
   * SECURITY:
   * - Only institution owner can request verification.
   * - Documents must be stored securely.
   */
  requestVerification(
    id: string,
    data: VerificationRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * Get compliance status of the institution (Yemeni regulations).
   *
   * SECURITY:
   * - Only institution owner and compliance officers can view.
   */
  getComplianceStatus(id: string): Promise<ApiResponse<InstitutionCompliance>>;

  /**
   * Get statistics for the institution.
   *
   * SECURITY:
   * - May be public or restricted; follow program visibility.
   */
  getStats(
    id: string,
    period?: 'week' | 'month' | 'year',
  ): Promise<ApiResponse<InstitutionStats>>;

  /**
   * Get reports submitted to the institution.
   *
   * SECURITY:
   * - Only members with `canViewReports` can see.
   */
  getReports(
    id: string,
    params: ListReportsParams,
  ): Promise<ApiResponse<{ reports: ReportSummary[]; total: number }>>;
}

// ============================================================================
// PROGRAM SERVICE INTERFACE
// ============================================================================

/**
 * Service for managing bounty programs.
 *
 * SECURITY NOTES:
 * - Program visibility must be respected: public, private, Yemeni-only, etc.
 * - Access to private programs must be explicitly granted.
 * - Program data may contain sensitive scope information; ensure proper access control.
 */
export interface IProgramService {
  /**
   * Create a new bounty program.
   *
   * SECURITY:
   * - User must have `canManagePrograms` permission for the institution.
   * - Validate that the institution is verified if required.
   */
  createProgram(
    data: CreateProgramRequest,
  ): Promise<ApiResponse<BountyProgramDetail>>;

  /**
   * List programs with filters.
   *
   * SECURITY:
   * - Apply visibility rules based on the authenticated user.
   * - Do not return private programs to users without access.
   */
  listPrograms(
    params: ListProgramsParams,
  ): Promise<ApiResponse<{ programs: BountyProgramSummary[]; total: number }>>;

  /**
   * Get detailed program information.
   *
   * SECURITY:
   * - Check if the user has access to this program.
   */
  getProgram(id: string): Promise<ApiResponse<BountyProgramDetail>>;

  /**
   * Update an existing program.
   *
   * SECURITY:
   * - User must have manage permissions for this program.
   */
  updateProgram(
    id: string,
    data: UpdateProgramRequest,
  ): Promise<ApiResponse<BountyProgramDetail>>;

  /**
   * Delete a program (soft delete).
   *
   * SECURITY:
   * - Only users with manage permissions can delete.
   */
  deleteProgram(id: string): Promise<ApiResponse<void>>;

  /**
   * Publish a draft program (make it active).
   */
  publishProgram(id: string): Promise<ApiResponse<BountyProgramDetail>>;

  /**
   * Pause an active program.
   */
  pauseProgram(id: string): Promise<ApiResponse<BountyProgramDetail>>;

  /**
   * Close a program (permanently).
   */
  closeProgram(id: string): Promise<ApiResponse<BountyProgramDetail>>;

  /**
   * Get reports submitted to this program.
   *
   * SECURITY:
   * - User must have `canViewReports` for this program.
   */
  getProgramReports(
    id: string,
    params: ListReportsParams,
  ): Promise<ApiResponse<{ reports: ReportSummary[]; total: number }>>;

  /**
   * Get statistics for the program.
   *
   * SECURITY:
   * - May be public; if private, restrict to users with access.
   */
  getProgramStats(id: string): Promise<ApiResponse<ProgramStats>>;

  /**
   * Get list of users who have explicit access to this program (for private/invite‑only programs).
   *
   * SECURITY:
   * - Only users with `canManageProgramAccess` can view.
   */
  getAccessList(id: string): Promise<ApiResponse<ProgramAccess[]>>;

  /**
   * Grant a user access to a private program.
   *
   * SECURITY:
   * - Only users with `canManageProgramAccess` can grant.
   */
  grantAccess(id: string, data: GrantAccessRequest): Promise<ApiResponse<void>>;

  /**
   * Revoke a user's access to a program.
   */
  revokeAccess(id: string, userId: string): Promise<ApiResponse<void>>;

  /**
   * Check if the current user is eligible to submit reports to this program.
   *
   * SECURITY:
   * - Public method; returns eligibility based on program rules and user's verification.
   */
  checkEligibility(
    id: string,
  ): Promise<ApiResponse<{ eligible: boolean; reasons?: string[] }>>;
}

// ============================================================================
// REPORT SERVICE INTERFACE
// ============================================================================

/**
 * Service for handling vulnerability reports.
 *
 * SECURITY NOTES:
 * - Reports contain sensitive vulnerability information.
 * - Access control is critical: only reporter, assignees, institution members with proper roles.
 * - Internal notes and comments must be visible only to authorized users.
 * - Attachments must be scanned for malware.
 * - Yemeni data flagging and compliance approval must be restricted.
 */
export interface IReportService {
  /**
   * Submit a new vulnerability report.
   *
   * SECURITY:
   * - Verify that the user is eligible to submit to the target (institution/program).
   * - Validate attachments (already uploaded via file service).
   * - If anonymous, ensure reporter identity is hidden but still trackable internally.
   * - Log the submission.
   */
  submitReport(data: SubmitReportRequest): Promise<ApiResponse<ReportDetail>>;

  /**
   * List reports with filters.
   *
   * SECURITY:
   * - Apply filters based on user's permissions (e.g., only reports they can see).
   */
  listReports(
    params: ListReportsParams,
  ): Promise<ApiResponse<{ reports: ReportSummary[]; total: number }>>;

  /**
   * Get detailed report information.
   *
   * SECURITY:
   * - Check that the user has permission to view this report.
   */
  getReport(id: string): Promise<ApiResponse<ReportDetail>>;

  /**
   * Update a report (only allowed for reporter before triage, or admins).
   *
   * SECURITY:
   * - Verify that the user is the reporter and report status allows updates,
   *   or user has `report:update` permission.
   */
  updateReport(
    id: string,
    data: UpdateReportRequest,
  ): Promise<ApiResponse<ReportDetail>>;

  /**
   * Triage a report (change status, assign, add internal notes).
   *
   * SECURITY:
   * - User must have `report:triage` permission for this institution/program.
   */
  triageReport(
    id: string,
    data: TriageReportRequest,
  ): Promise<ApiResponse<ReportDetail>>;

  /**
   * Accept a report and optionally set a bounty amount.
   *
   * SECURITY:
   * - User must have `bounty:create` permission (or similar).
   */
  acceptReport(
    id: string,
    data: AcceptReportRequest,
  ): Promise<ApiResponse<{ report: ReportDetail; bounty: BountyDetail }>>;

  /**
   * Reject a report.
   *
   * SECURITY:
   * - User must have `report:triage` permission.
   */
  rejectReport(
    id: string,
    data: RejectReportRequest,
  ): Promise<ApiResponse<ReportDetail>>;

  /**
   * Mark a report as duplicate of another.
   */
  markDuplicate(
    id: string,
    data: MarkDuplicateRequest,
  ): Promise<ApiResponse<ReportDetail>>;

  /**
   * Resolve a report (after fix is verified).
   */
  resolveReport(
    id: string,
    data: ResolveReportRequest,
  ): Promise<ApiResponse<ReportDetail>>;

  /**
   * Close a report (final state).
   */
  closeReport(
    id: string,
    data: CloseReportRequest,
  ): Promise<ApiResponse<ReportDetail>>;

  /**
   * Add a comment to a report.
   *
   * SECURITY:
   * - Check if user can add comments (usually anyone with view access can add public comments).
   * - For internal comments, require higher privileges.
   */
  addComment(
    id: string,
    data: AddCommentRequest,
  ): Promise<ApiResponse<ReportComment>>;

  /**
   * Edit an existing comment.
   *
   * SECURITY:
   * - Only the comment author or users with moderation rights can edit.
   */
  editComment(
    reportId: string,
    commentId: string,
    data: EditCommentRequest,
  ): Promise<ApiResponse<ReportComment>>;

  /**
   * Delete a comment.
   */
  deleteComment(
    reportId: string,
    commentId: string,
  ): Promise<ApiResponse<void>>;

  /**
   * Upload an attachment to a report.
   *
   * SECURITY:
   * - User must have permission to add attachments to this report.
   * - File must be scanned.
   */
  uploadAttachment(
    id: string,
    file: File,
    description?: string,
  ): Promise<ApiResponse<ReportAttachment>>;

  /**
   * Delete an attachment.
   */
  deleteAttachment(
    reportId: string,
    attachmentId: string,
  ): Promise<ApiResponse<void>>;

  /**
   * Assign a report to a user.
   *
   * SECURITY:
   * - User must have `report:assign` permission.
   */
  assignReport(
    id: string,
    data: AssignReportRequest,
  ): Promise<ApiResponse<ReportDetail>>;

  /**
   * Get activity timeline for a report.
   *
   * SECURITY:
   * - Only users with view access can see timeline.
   */
  getReportActivity(id: string): Promise<ApiResponse<ReportActivityItem[]>>;

  /**
   * Flag that the report contains Yemeni‑regulated data.
   *
   * SECURITY:
   * - Any user with view access can flag? Possibly restrict to reporter or institution.
   */
  flagYemeniData(
    id: string,
    data: FlagYemeniDataRequest,
  ): Promise<ApiResponse<ReportDetail>>;

  /**
   * Approve the Yemeni compliance of a report (for compliance officers).
   *
   * SECURITY:
   * - Requires `yemeni:manage_compliance` permission.
   */
  approveYemeniCompliance(
    id: string,
    data: ApproveYemeniComplianceRequest,
  ): Promise<ApiResponse<ReportDetail>>;
}

// ============================================================================
// BOUNTY SERVICE INTERFACE
// ============================================================================

/**
 * Service for managing bounties and payments.
 *
 * SECURITY NOTES:
 * - Bounties involve money; access must be tightly controlled.
 * - Only users with `bounty:approve` can approve bounties.
 * - Payment operations require `bounty:pay` permission.
 * - All financial transactions must be idempotent and logged.
 */
export interface IBountyService {
  /**
   * List bounties with filters.
   *
   * SECURITY:
   * - Filter based on user's access (e.g., their own bounties, institution bounties if member).
   */
  listBounties(
    params: ListBountiesParams,
  ): Promise<ApiResponse<{ bounties: BountySummary[]; total: number }>>;

  /**
   * Get detailed bounty information.
   *
   * SECURITY:
   * - Check that the user can view this bounty (reporter, institution member, admin).
   */
  getBounty(id: string): Promise<ApiResponse<BountyDetail>>;

  /**
   * Approve a pending bounty (set amount, trigger compliance).
   *
   * SECURITY:
   * - User must have `bounty:approve` permission.
   */
  approveBounty(
    id: string,
    data: ApproveBountyRequest,
  ): Promise<ApiResponse<BountyDetail>>;

  /**
   * Reject a bounty.
   *
   * SECURITY:
   * - User must have `bounty:approve` permission.
   */
  rejectBounty(
    id: string,
    data: RejectBountyRequest,
  ): Promise<ApiResponse<BountyDetail>>;

  /**
   * Initiate a payment for a bounty.
   *
   * SECURITY:
   * - User must have `bounty:pay` permission.
   * - Validate payment method.
   * - Ensure idempotency (prevent duplicate payments).
   */
  initiatePayment(
    id: string,
    data: InitiatePaymentRequest,
  ): Promise<ApiResponse<PaymentTransaction>>;

  /**
   * Get payment history for a bounty.
   *
   * SECURITY:
   * - Only users involved (reporter, institution) can view.
   */
  getPaymentHistory(id: string): Promise<ApiResponse<PaymentTransaction[]>>;

  /**
   * Confirm a payment (after successful processing).
   *
   * SECURITY:
   * - This may be called by a webhook or manually by an admin.
   * - Verify that the payment matches the expected amount and method.
   */
  confirmPayment(
    bountyId: string,
    paymentId: string,
    data: ConfirmPaymentRequest,
  ): Promise<ApiResponse<BountyDetail>>;

  /**
   * Mark a payment as failed.
   */
  failPayment(
    bountyId: string,
    paymentId: string,
    data: { reason: string },
  ): Promise<ApiResponse<PaymentTransaction>>;

  /**
   * Get global bounty statistics.
   *
   * SECURITY:
   * - Public endpoint; aggregate data only.
   */
  getGlobalBountyStats(params?: {
    from?: string;
    to?: string;
  }): Promise<ApiResponse<GlobalBountyStats>>;

  /**
   * Get Yemeni compliance status for a bounty.
   *
   * SECURITY:
   * - Only compliance officers and involved parties can view.
   */
  getYemeniCompliance(
    bountyId: string,
  ): Promise<ApiResponse<YemeniBountyCompliance>>;

  /**
   * Approve Yemeni compliance for a bounty (by compliance officer).
   *
   * SECURITY:
   * - Requires `yemeni:manage_compliance` permission.
   */
  approveYemeniCompliance(
    bountyId: string,
    data: { notes?: string },
  ): Promise<ApiResponse<BountyDetail>>;
}

// ============================================================================
// YEMENI COMPLIANCE SERVICE INTERFACE
// ============================================================================

/**
 * Service dedicated to Yemeni regulatory compliance: researcher verification,
 * banking compliance, regulatory reporting, and holiday management.
 *
 * SECURITY NOTES:
 * - This service handles highly sensitive personal data (national ID, bank accounts).
 * - All methods must be accessible only to compliance officers and admins,
 *   except public reference data (banks, universities).
 * - Personal data must be masked in responses (last 4 digits only).
 * - Verification documents must be stored encrypted and access-controlled.
 */
export interface IYemeniComplianceService {
  /**
   * List researchers pending verification.
   *
   * SECURITY:
   * - Compliance officers only.
   */
  listPendingResearchers(
    params: PaginationParams,
  ): Promise<ApiResponse<{ items: UserProfile[]; total: number }>>;

  /**
   * Get detailed compliance information for a researcher.
   *
   * SECURITY:
   * - Only the researcher themselves and compliance officers can view.
   */
  getResearcherCompliance(
    userId: string,
  ): Promise<ApiResponse<YemeniComplianceDetail>>;

  /**
   * Verify a user's academic affiliation.
   *
   * SECURITY:
   * - Compliance officers only.
   * - Validate that the provided university exists and method is appropriate.
   */
  verifyAcademic(
    userId: string,
    data: VerifyAcademicRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * Verify a user's banking details (Yemeni bank account).
   *
   * SECURITY:
   * - Compliance officers only.
   * - Validate bank code and account number format.
   */
  verifyBanking(
    userId: string,
    data: VerifyBankingRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * Verify a user's national ID.
   *
   * SECURITY:
   * - Compliance officers only.
   * - Validate format and possibly check against government database.
   */
  verifyNationalId(
    userId: string,
    data: VerifyNationalIdRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * Approve a researcher after all verifications are complete.
   *
   * SECURITY:
   * - Compliance officers only.
   * - Set the appropriate verification level.
   */
  approveResearcher(
    userId: string,
    data: ApproveResearcherRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * List bounties pending Yemeni compliance approval.
   */
  listPendingBounties(
    params: PaginationParams,
  ): Promise<ApiResponse<{ items: BountySummary[]; total: number }>>;

  /**
   * Approve a bounty's compliance with Yemeni regulations.
   */
  approveBountyCompliance(
    bountyId: string,
    data: ApproveBountyComplianceRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * Reject a bounty's compliance.
   */
  rejectBountyCompliance(
    bountyId: string,
    data: RejectBountyComplianceRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * List reports flagged as containing Yemeni data.
   */
  listFlaggedReports(
    params: PaginationParams,
  ): Promise<ApiResponse<{ items: ReportSummary[]; total: number }>>;

  /**
   * Review a flagged report and decide on compliance action.
   */
  reviewReport(
    reportId: string,
    data: ReviewReportRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * Generate a regulatory report for Yemeni authorities.
   *
   * SECURITY:
   * - Compliance officers only.
   * - Report may contain sensitive data; ensure proper encryption in transit and at rest.
   */
  generateRegulatoryReport(
    data: GenerateRegulatoryReportRequest,
  ): Promise<ApiResponse<{ reportId: string; downloadUrl: string }>>;

  /**
   * List previously generated regulatory reports.
   */
  listRegulatoryReports(
    params: PaginationParams & { type?: string; year?: number },
  ): Promise<ApiResponse<{ items: RegulatoryReportSummary[]; total: number }>>;

  /**
   * Download a regulatory report.
   *
   * SECURITY:
   * - Generate a short-lived, signed URL.
   */
  downloadRegulatoryReport(id: string): Promise<ApiResponse<{ url: string }>>;

  /**
   * Get Yemeni holidays for a given year.
   *
   * SECURITY:
   * - Public data.
   */
  getHolidays(year?: number): Promise<ApiResponse<YemeniHoliday[]>>;

  /**
   * Add a new Yemeni holiday.
   *
   * SECURITY:
   * - Admin only.
   */
  addHoliday(data: AddHolidayRequest): Promise<ApiResponse<YemeniHoliday>>;

  /**
   * Get list of Yemeni banks.
   *
   * SECURITY:
   * - Public data.
   */
  getBanks(): Promise<ApiResponse<YemeniBank[]>>;

  /**
   * Get list of Yemeni universities.
   *
   * SECURITY:
   * - Public data.
   */
  getUniversities(params?: {
    governorate?: string;
    type?: string;
  }): Promise<ApiResponse<YemeniUniversity[]>>;
}

// ============================================================================
// ADMIN SERVICE INTERFACE
// ============================================================================

/**
 * Administrative operations for platform management.
 *
 * SECURITY NOTES:
 * - All methods require `PLATFORM_ADMIN` role.
 * - These endpoints have high privileges; they must be protected by MFA,
 *   IP whitelisting, and thorough audit logging.
 * - Changes to configurations, user roles, and system settings must be logged.
 */
export interface IAdminService {
  /**
   * List all users (including deleted, with optional filters).
   */
  listAllUsers(
    params: ListUsersParams & { includeDeleted?: boolean },
  ): Promise<ApiResponse<{ users: UserDetail[]; total: number }>>;

  /**
   * Get detailed user information (admin view).
   */
  getUser(id: string): Promise<ApiResponse<UserDetail>>;

  /**
   * Update a user's account status, roles, or security settings.
   */
  updateUser(
    id: string,
    data: AdminUpdateUserRequest,
  ): Promise<ApiResponse<UserDetail>>;

  /**
   * Suspend a user account.
   */
  suspendUser(id: string, data: SuspendUserRequest): Promise<ApiResponse<void>>;

  /**
   * Reactivate a suspended user.
   */
  reactivateUser(
    id: string,
    data: ReactivateUserRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * Soft‑delete a user account.
   */
  deleteUser(id: string, data: DeleteUserRequest): Promise<ApiResponse<void>>;

  /**
   * List all institutions (including pending verification).
   */
  listAllInstitutions(
    params: ListInstitutionsParams & { includePending?: boolean },
  ): Promise<ApiResponse<{ institutions: InstitutionDetail[]; total: number }>>;

  /**
   * Verify or reject an institution.
   */
  verifyInstitution(
    id: string,
    data: VerifyInstitutionRequest,
  ): Promise<ApiResponse<InstitutionDetail>>;

  /**
   * List all reports (admin view).
   */
  listAllReports(
    params: ListReportsParams,
  ): Promise<ApiResponse<{ reports: ReportDetail[]; total: number }>>;

  /**
   * Get system‑wide statistics.
   */
  getSystemStats(
    period?: 'day' | 'week' | 'month' | 'year',
  ): Promise<ApiResponse<SystemStats>>;

  /**
   * Get audit logs with filters.
   */
  getAuditLogs(
    params: ListAuditLogsParams,
  ): Promise<ApiResponse<{ logs: AuditLogEntry[]; total: number }>>;

  /**
   * Update a system configuration value.
   */
  updateConfig(data: UpdateConfigRequest): Promise<ApiResponse<void>>;

  /**
   * Get all system configurations.
   */
  getConfig(): Promise<ApiResponse<SystemConfig>>;

  /**
   * Get configurations by group.
   */
  getConfigByGroup(group: string): Promise<ApiResponse<Record<string, any>>>;

  /**
   * Get change history for a configuration key.
   */
  getConfigHistory(
    configKey: string,
  ): Promise<ApiResponse<SecurityConfiguration[]>>;

  // Schema migrations
  listMigrations(
    params?: PaginationParams & { status?: string },
  ): Promise<ApiResponse<{ migrations: SchemaMigration[]; total: number }>>;

  getCurrentSchemaVersion(): Promise<ApiResponse<SchemaVersion>>;

  runMigration(migrationName: string): Promise<ApiResponse<{ jobId: string }>>;

  rollbackMigration(
    migrationName: string,
  ): Promise<ApiResponse<{ jobId: string }>>;

  // Session management
  listAllSessions(
    params: PaginationParams & { userId?: string },
  ): Promise<ApiResponse<{ sessions: UserSession[]; total: number }>>;

  terminateUserSession(sessionId: string): Promise<ApiResponse<void>>;

  terminateAllUserSessions(userId: string): Promise<ApiResponse<void>>;
}

// ============================================================================
// MESSAGING SERVICE INTERFACE
// ============================================================================

/**
 * Service for direct messages between users.
 *
 * SECURITY NOTES:
 * - Users can only access their own conversations.
 * - Messages may contain sensitive information; encrypt at rest.
 * - Rate limit sending to prevent spam.
 */
export interface IMessagingService {
  /**
   * Send a direct message to another user.
   *
   * SECURITY:
   * - Check that the recipient exists and is not blocking the sender.
   * - Rate limit per user.
   */
  sendMessage(data: SendMessageRequest): Promise<ApiResponse<Message>>;

  /**
   * List conversations for the current user.
   */
  listConversations(
    params: PaginationParams,
  ): Promise<ApiResponse<{ conversations: Conversation[]; total: number }>>;

  /**
   * Get the message history with a specific user.
   */
  getConversation(
    otherUserId: string,
    params: PaginationParams,
  ): Promise<
    ApiResponse<{ messages: Message[]; otherUser: UserProfile; total: number }>
  >;

  /**
   * Mark a specific message as read.
   */
  markAsRead(messageId: string): Promise<ApiResponse<void>>;

  /**
   * Mark all messages in a conversation as read.
   */
  markConversationAsRead(otherUserId: string): Promise<ApiResponse<void>>;

  /**
   * Delete a message (soft delete).
   */
  deleteMessage(messageId: string): Promise<ApiResponse<void>>;

  /**
   * Get unread message count.
   */
  getUnreadCount(): Promise<
    ApiResponse<{ total: number; byUser: Record<string, number> }>
  >;
}

// ============================================================================
// DISPUTE SERVICE INTERFACE
// ============================================================================

/**
 * Service for handling disputes between researchers and institutions.
 *
 * SECURITY NOTES:
 * - Dispute participants (reporter, institution) and admins can view and respond.
 * - Evidence attachments must be scanned and access-controlled.
 */
export interface IDisputeService {
  /**
   * Create a new dispute.
   *
   * SECURITY:
   * - Ensure the user is involved in the related entity (reporter or institution member).
   */
  createDispute(data: CreateDisputeRequest): Promise<ApiResponse<Dispute>>;

  /**
   * List disputes with filters.
   *
   * SECURITY:
   * - Return only disputes the user is involved in, unless admin.
   */
  listDisputes(
    params: ListDisputesParams,
  ): Promise<ApiResponse<{ disputes: Dispute[]; total: number }>>;

  /**
   * Get detailed dispute information.
   */
  getDispute(id: string): Promise<ApiResponse<DisputeDetail>>;

  /**
   * Respond to a dispute with a message.
   */
  respondToDispute(
    id: string,
    data: RespondToDisputeRequest,
  ): Promise<ApiResponse<Dispute>>;

  /**
   * Escalate a dispute to higher authority.
   */
  escalateDispute(
    id: string,
    data: EscalateDisputeRequest,
  ): Promise<ApiResponse<Dispute>>;

  /**
   * Resolve a dispute (admin only).
   */
  resolveDispute(
    id: string,
    data: ResolveDisputeRequest,
  ): Promise<ApiResponse<Dispute>>;

  /**
   * Get timeline events for a dispute.
   */
  getDisputeTimeline(id: string): Promise<ApiResponse<DisputeEvent[]>>;

  /**
   * Upload evidence for a dispute.
   */
  uploadEvidence(
    id: string,
    file: File,
    description?: string,
  ): Promise<ApiResponse<DisputeEvidence>>;
}

// ============================================================================
// COLLABORATION SERVICE INTERFACE
// ============================================================================

/**
 * Service for collaborative reports (co‑authors, reviewers).
 *
 * SECURITY NOTES:
 * - Only the report owner can invite/manage collaborators.
 * - Collaborators have limited permissions based on their role.
 */
export interface ICollaborationService {
  /**
   * Invite another user to collaborate on a report.
   *
   * SECURITY:
   * - Only the report owner can invite.
   */
  inviteCollaborator(
    reportId: string,
    data: InviteCollaboratorRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * Accept a collaboration invitation.
   */
  acceptInvitation(
    reportId: string,
    invitationId: string,
  ): Promise<ApiResponse<void>>;

  /**
   * Decline a collaboration invitation.
   */
  declineInvitation(
    reportId: string,
    invitationId: string,
  ): Promise<ApiResponse<void>>;

  /**
   * List collaborators on a report.
   */
  listCollaborators(reportId: string): Promise<ApiResponse<Collaborator[]>>;

  /**
   * Update a collaborator's role.
   */
  updateCollaboratorRole(
    reportId: string,
    userId: string,
    data: UpdateCollaboratorRoleRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * Remove a collaborator from a report.
   */
  removeCollaborator(
    reportId: string,
    userId: string,
  ): Promise<ApiResponse<void>>;

  /**
   * List all reports a user is collaborating on.
   */
  listCollaborations(
    userId: string,
    params: PaginationParams,
  ): Promise<ApiResponse<{ reports: ReportSummary[]; total: number }>>;

  /**
   * Leave a collaborative report (remove self).
   */
  leaveReport(reportId: string): Promise<ApiResponse<void>>;
}

// ============================================================================
// GAMIFICATION SERVICE INTERFACE
// ============================================================================

/**
 * Service for leaderboards, badges, achievements, and reputation.
 *
 * SECURITY NOTES:
 * - Most data is public (leaderboards).
 * - Personal achievements are visible only to the user.
 */
export interface IGamificationService {
  /**
   * Get the global researcher leaderboard.
   */
  getLeaderboard(
    params: LeaderboardParams,
  ): Promise<ApiResponse<LeaderboardEntry[]>>;

  /**
   * Get the Yemeni‑only researcher leaderboard.
   */
  getYemeniLeaderboard(
    params: LeaderboardParams,
  ): Promise<ApiResponse<LeaderboardEntry[]>>;

  /**
   * Get the institution leaderboard.
   */
  getInstitutionLeaderboard(
    params: LeaderboardParams,
  ): Promise<ApiResponse<InstitutionLeaderboardEntry[]>>;

  /**
   * Get badges earned by the current user.
   */
  getMyBadges(): Promise<ApiResponse<UserBadge[]>>;

  /**
   * Get badges earned by another user.
   */
  getUserBadges(userId: string): Promise<ApiResponse<UserBadge[]>>;

  /**
   * List all available badge definitions.
   */
  listBadges(): Promise<ApiResponse<BadgeDefinition[]>>;

  /**
   * Get achievement progress for the current user.
   */
  getAchievementProgress(): Promise<ApiResponse<AchievementProgress[]>>;

  /**
   * Get level information for the current user.
   */
  getLevelInfo(): Promise<ApiResponse<LevelInfo>>;

  /**
   * Get reputation history over time.
   */
  getReputationHistory(
    period?: 'week' | 'month' | 'year',
  ): Promise<ApiResponse<ReputationHistoryPoint[]>>;

  /**
   * Get streak information for the current user.
   */
  getStreaks(): Promise<ApiResponse<StreakInfo>>;
}

// ============================================================================
// INTEGRATION SERVICE INTERFACE
// ============================================================================

/**
 * Service for managing webhooks, API keys, and OAuth clients.
 *
 * SECURITY NOTES:
 * - Webhooks can be used to exfiltrate data; restrict to institution owners/admins.
 * - API keys grant programmatic access; must be stored hashed and shown only once.
 * - OAuth clients are sensitive; require admin approval.
 */
export interface IIntegrationService {
  /**
   * Create a new webhook.
   *
   * SECURITY:
   * - User must have permission to manage webhooks for the institution.
   * - Validate URL (prevent SSRF, allow only HTTPS).
   */
  createWebhook(data: CreateWebhookRequest): Promise<ApiResponse<Webhook>>;

  /**
   * List webhooks owned by the institution/user.
   */
  listWebhooks(
    params: PaginationParams,
  ): Promise<ApiResponse<{ webhooks: Webhook[]; total: number }>>;

  /**
   * Get detailed webhook information.
   */
  getWebhook(id: string): Promise<ApiResponse<WebhookDetail>>;

  /**
   * Update a webhook.
   */
  updateWebhook(
    id: string,
    data: UpdateWebhookRequest,
  ): Promise<ApiResponse<Webhook>>;

  /**
   * Delete a webhook.
   */
  deleteWebhook(id: string): Promise<ApiResponse<void>>;

  /**
   * Test a webhook by sending a sample payload.
   */
  testWebhook(
    id: string,
  ): Promise<ApiResponse<{ success: boolean; response?: any }>>;

  /**
   * List delivery attempts for a webhook.
   */
  listWebhookDeliveries(
    id: string,
    params: PaginationParams,
  ): Promise<ApiResponse<{ deliveries: WebhookDelivery[]; total: number }>>;

  /**
   * Create a new API key.
   *
   * SECURITY:
   * - User must have permission to create API keys.
   * - Store the key hashed; return plain key only once.
   */
  createApiKey(data: CreateApiKeyRequest): Promise<ApiResponse<ApiKey>>;

  /**
   * List all API keys for the authenticated entity.
   */
  listApiKeys(): Promise<ApiResponse<ApiKey[]>>;

  /**
   * Revoke an API key.
   */
  revokeApiKey(id: string): Promise<ApiResponse<void>>;

  /**
   * Register a new OAuth client.
   *
   * SECURITY:
   * - Admin only.
   * - Validate redirect URIs (allow only HTTPS, no localhost in production).
   */
  registerOAuthClient(
    data: RegisterOAuthClientRequest,
  ): Promise<ApiResponse<OAuthClient>>;

  /**
   * List OAuth clients.
   */
  listOAuthClients(): Promise<ApiResponse<OAuthClient[]>>;

  /**
   * Update an OAuth client.
   */
  updateOAuthClient(
    id: string,
    data: UpdateOAuthClientRequest,
  ): Promise<ApiResponse<OAuthClient>>;

  /**
   * Delete an OAuth client.
   */
  deleteOAuthClient(id: string): Promise<ApiResponse<void>>;

  /**
   * Get available webhook event types.
   */
  getEventTypes(): Promise<ApiResponse<EventTypeDefinition[]>>;
}

// ============================================================================
// SUPPORT SERVICE INTERFACE
// ============================================================================

/**
 * Service for customer support tickets and FAQ.
 *
 * SECURITY NOTES:
 * - Tickets may contain personal data; ensure encryption and limited access.
 * - Users can only see their own tickets; agents/admins see all.
 */
export interface ISupportService {
  /**
   * Create a new support ticket.
   */
  createTicket(data: CreateTicketRequest): Promise<ApiResponse<Ticket>>;

  /**
   * List tickets (for user or admin).
   */
  listTickets(
    params: PaginationParams & { status?: string[] },
  ): Promise<ApiResponse<{ tickets: Ticket[]; total: number }>>;

  /**
   * Get detailed ticket information.
   */
  getTicket(id: string): Promise<ApiResponse<TicketDetail>>;

  /**
   * Reply to a ticket.
   */
  replyToTicket(
    id: string,
    data: ReplyToTicketRequest,
  ): Promise<ApiResponse<TicketMessage>>;

  /**
   * Update the status of a ticket.
   */
  updateTicketStatus(
    id: string,
    data: UpdateTicketStatusRequest,
  ): Promise<ApiResponse<Ticket>>;

  /**
   * Assign a ticket to a support agent.
   */
  assignTicket(
    id: string,
    data: AssignTicketRequest,
  ): Promise<ApiResponse<Ticket>>;

  /**
   * Get FAQ items.
   */
  getFaq(category?: string): Promise<ApiResponse<FaqItem[]>>;

  /**
   * Submit feedback (general platform feedback).
   */
  submitFeedback(data: SubmitFeedbackRequest): Promise<ApiResponse<void>>;
}

// ============================================================================
// EXPORT SERVICE INTERFACE
// ============================================================================

/**
 * Service for exporting data (reports, bounties, etc.) as files.
 *
 * SECURITY NOTES:
 * - Users can only export data they have access to.
 * - Exported files may contain sensitive data; they must be encrypted and have short-lived download URLs.
 */
export interface IExportService {
  /**
   * Request an export of reports based on filters.
   */
  requestReportsExport(
    data: ExportReportsRequest,
  ): Promise<ApiResponse<ExportJob>>;

  /**
   * Request an export of bounties based on filters.
   */
  requestBountiesExport(
    data: ExportBountiesRequest,
  ): Promise<ApiResponse<ExportJob>>;

  /**
   * Request an export of an institution's data.
   */
  requestInstitutionExport(
    institutionId: string,
    data: ExportInstitutionRequest,
  ): Promise<ApiResponse<ExportJob>>;

  /**
   * List export jobs for the current user.
   */
  listExportJobs(
    params: PaginationParams,
  ): Promise<ApiResponse<{ jobs: ExportJob[]; total: number }>>;

  /**
   * Get detailed information about an export job.
   */
  getExportJob(id: string): Promise<ApiResponse<ExportJobDetail>>;

  /**
   * Delete an export job and its associated file.
   */
  deleteExportJob(id: string): Promise<ApiResponse<void>>;

  /**
   * Cancel a pending or in‑progress export job.
   */
  cancelExportJob(id: string): Promise<ApiResponse<void>>;
}

// ============================================================================
// BULK OPERATION SERVICE INTERFACE
// ============================================================================

/**
 * Service for performing bulk operations on reports, bounties, etc.
 *
 * SECURITY NOTES:
 * - Bulk operations are powerful; must be restricted to users with appropriate permissions.
 * - Operations should be processed as background jobs to avoid timeouts.
 * - All items in a bulk operation must belong to the same scope (e.g., same institution)
 *   and the user must have permission for each item.
 */
export interface IBulkOperationService {
  /**
   * Bulk update the status of multiple reports.
   */
  bulkUpdateReportStatus(
    data: BulkUpdateReportStatusRequest,
  ): Promise<ApiResponse<BulkOperationJob>>;

  /**
   * Bulk assign reports to a user.
   */
  bulkAssignReports(
    data: BulkAssignReportsRequest,
  ): Promise<ApiResponse<BulkOperationJob>>;

  /**
   * Bulk approve bounties.
   */
  bulkApproveBounties(
    data: BulkApproveBountiesRequest,
  ): Promise<ApiResponse<BulkOperationJob>>;

  /**
   * Bulk initiate payments for bounties.
   */
  bulkPayBounties(
    data: BulkPayBountiesRequest,
  ): Promise<ApiResponse<BulkOperationJob>>;

  /**
   * Bulk verify Yemeni users (set verification level).
   */
  bulkVerifyYemeniUsers(
    data: BulkVerifyYemeniRequest,
  ): Promise<ApiResponse<BulkOperationJob>>;

  /**
   * List bulk operation jobs.
   */
  listBulkJobs(
    params: PaginationParams,
  ): Promise<ApiResponse<{ jobs: BulkOperationJob[]; total: number }>>;

  /**
   * Get detailed information about a bulk operation job.
   */
  getBulkJob(id: string): Promise<ApiResponse<BulkOperationJobDetail>>;

  /**
   * Cancel a bulk operation job.
   */
  cancelBulkJob(id: string): Promise<ApiResponse<void>>;
}

// ============================================================================
// REPORT DRAFT SERVICE INTERFACE
// ============================================================================

/**
 * Service for managing draft reports (before submission).
 *
 * SECURITY NOTES:
 * - Drafts belong to the user; access is restricted to that user only.
 * - Drafts may contain sensitive data; ensure encryption at rest.
 */
export interface IReportDraftService {
  /**
   * Create a new draft report.
   */
  createDraft(data: CreateDraftRequest): Promise<ApiResponse<ReportDraft>>;

  /**
   * List drafts for the current user.
   */
  listDrafts(
    params: PaginationParams,
  ): Promise<ApiResponse<{ drafts: ReportDraft[]; total: number }>>;

  /**
   * Get a specific draft.
   */
  getDraft(id: string): Promise<ApiResponse<ReportDraft>>;

  /**
   * Update a draft.
   */
  updateDraft(
    id: string,
    data: UpdateDraftRequest,
  ): Promise<ApiResponse<ReportDraft>>;

  /**
   * Delete a draft.
   */
  deleteDraft(id: string): Promise<ApiResponse<void>>;

  /**
   * Submit a draft as a final report.
   */
  submitDraft(id: string): Promise<ApiResponse<ReportDetail>>;

  /**
   * Duplicate an existing draft.
   */
  duplicateDraft(id: string): Promise<ApiResponse<ReportDraft>>;
}

// ============================================================================
// ANALYTICS SERVICE INTERFACE
// ============================================================================

/**
 * Service for platform analytics and custom queries.
 *
 * SECURITY NOTES:
 * - Aggregated data is generally safe, but must ensure that individual records cannot be inferred.
 * - The `runCustomQuery` method is extremely dangerous and should be removed.
 *   If absolutely necessary, it must be restricted to admins and use a read-only database user.
 */
export interface IAnalyticsService {
  /**
   * Get trend data for reports over time.
   */
  getReportTrends(
    params: AnalyticsTimeParams,
  ): Promise<ApiResponse<TimeSeriesData[]>>;

  /**
   * Get trend data for bounties over time.
   */
  getBountyTrends(
    params: AnalyticsTimeParams,
  ): Promise<ApiResponse<TimeSeriesData[]>>;

  /**
   * Get report counts by severity.
   */
  getReportsBySeverity(
    params: AnalyticsFilterParams,
  ): Promise<ApiResponse<CategoryCount[]>>;

  /**
   * Get report counts by vulnerability type.
   */
  getReportsByType(
    params: AnalyticsFilterParams,
  ): Promise<ApiResponse<CategoryCount[]>>;

  /**
   * Get bounty statistics grouped by institution.
   */
  getBountiesByInstitution(
    params: AnalyticsFilterParams,
  ): Promise<ApiResponse<InstitutionBountyStats[]>>;

  /**
   * Get active user counts over time.
   */
  getActiveUsers(
    params: AnalyticsTimeParams,
  ): Promise<ApiResponse<TimeSeriesData[]>>;

  /**
   * Get Yemeni compliance statistics.
   */
  getYemeniComplianceStats(): Promise<ApiResponse<YemeniComplianceStats>>;

  /**
   * Get performance metrics for a specific institution.
   *
   * SECURITY:
   * - Only institution members or admins can access.
   */
  getInstitutionPerformance(
    institutionId: string,
    period?: string,
  ): Promise<ApiResponse<InstitutionPerformance>>;

  /**
   * Get performance metrics for a specific researcher.
   *
   * SECURITY:
   * - Only the researcher or admins can access.
   */
  getResearcherPerformance(
    userId: string,
    period?: string,
  ): Promise<ApiResponse<ResearcherPerformance>>;

  /**
   * Run a custom SQL query.
   *
   * @deprecated This method is a security risk. Use predefined reports instead.
   * @throws {ForbiddenException} If not authorized (should be impossible).
   */
  // runCustomQuery(data: CustomQueryRequest): Promise<ApiResponse<any>>;
}

// ============================================================================
// TRUST & SAFETY SERVICE INTERFACE
// ============================================================================

/**
 * Service for handling abuse reports, moderation, and content policy.
 *
 * SECURITY NOTES:
 * - Abuse reports are user-generated; rate limit to prevent spam.
 * - Moderation actions are sensitive; must be logged and restricted to moderators.
 */
export interface ITrustSafetyService {
  /**
   * Report an abusive entity (user, report, comment, etc.).
   *
   * SECURITY:
   * - Rate limit per user.
   */
  reportAbuse(data: ReportAbuseRequest): Promise<ApiResponse<void>>;

  /**
   * Get the moderation queue (reported items pending review).
   *
   * SECURITY:
   * - Moderator only.
   */
  getModerationQueue(
    params: PaginationParams & { type?: string[] },
  ): Promise<ApiResponse<{ items: ModerationItem[]; total: number }>>;

  /**
   * Review a reported item and take action.
   *
   * SECURITY:
   * - Moderator only.
   */
  reviewReportedItem(
    id: string,
    data: ReviewModerationRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * Take a moderation action (warn, suspend, ban) on a user.
   *
   * SECURITY:
   * - Moderator only.
   */
  takeModerationAction(
    id: string,
    data: ModerationActionRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * Get list of users blocked by the current user.
   */
  getBlockedUsers(): Promise<ApiResponse<UserProfile[]>>;

  /**
   * Block another user.
   */
  blockUser(userId: string): Promise<ApiResponse<void>>;

  /**
   * Unblock a previously blocked user.
   */
  unblockUser(userId: string): Promise<ApiResponse<void>>;

  /**
   * Get the platform's content policy.
   */
  getContentPolicy(): Promise<ApiResponse<ContentPolicy>>;
}

// ============================================================================
// UTILITY SERVICE INTERFACE
// ============================================================================

/**
 * Service for miscellaneous utility endpoints (health, versions, reference data).
 *
 * SECURITY NOTES:
 * - Health and version endpoints can be public, but avoid exposing detailed version info.
 * - Database and queue status are admin-only.
 */
export interface IUtilityService {
  /**
   * Health check endpoint.
   *
   * SECURITY:
   * - Public.
   */
  healthCheck(): Promise<ApiResponse<{ status: string; timestamp: string }>>;

  /**
   * Get API and schema versions.
   *
   * SECURITY:
   * - Public, but consider not exposing exact version numbers to prevent vulnerability probing.
   */
  getVersions(): Promise<ApiResponse<{ api: string; schema: string }>>;

  /**
   * Get list of countries.
   */
  getCountries(): Promise<ApiResponse<Country[]>>;

  /**
   * Get list of Yemeni governorates.
   */
  getGovernorates(): Promise<ApiResponse<Governorate[]>>;

  /**
   * Get list of supported currencies.
   */
  getCurrencies(): Promise<ApiResponse<Currency[]>>;

  /**
   * Get CWE (Common Weakness Enumeration) list.
   */
  getCweList(search?: string): Promise<ApiResponse<CweItem[]>>;

  /**
   * Calculate CVSS score and severity from a vector string.
   */
  calculateCvss(
    vector: string,
  ): Promise<ApiResponse<{ score: number; severity: string }>>;

  /**
   * Get database status.
   *
   * SECURITY:
   * - Admin only.
   */
  getDatabaseStatus(): Promise<
    ApiResponse<{
      connections: number;
      uptime: string;
      replicationLag?: number;
      activeQueries?: number;
    }>
  >;

  /**
   * Get queue status.
   *
   * SECURITY:
   * - Admin only.
   */
  getQueueStatus(): Promise<
    ApiResponse<{
      pendingJobs: number;
      runningJobs: number;
      failedJobs: number;
      completedJobsLastHour: number;
      averageJobDurationSeconds: number;
    }>
  >;
}

// ============================================================================
// BACKUP SERVICE INTERFACE
// ============================================================================

/**
 * Service for managing database backups and restoration.
 *
 * SECURITY NOTES:
 * - All backup operations are admin-only.
 * - Backups contain all data; download URLs must be short-lived and access-controlled.
 * - Restore operations are extremely dangerous; require multiple confirmations and logging.
 */
export interface IBackupService {
  /**
   * Create a new backup schedule.
   */
  createSchedule(
    data: CreateBackupScheduleRequest,
    userId: string,
  ): Promise<ApiResponse<BackupSchedule>>;

  /**
   * Update an existing backup schedule.
   */
  updateSchedule(
    scheduleId: string,
    data: UpdateBackupScheduleRequest,
    userId: string,
  ): Promise<ApiResponse<BackupSchedule>>;

  /**
   * Delete a backup schedule.
   */
  deleteSchedule(scheduleId: string): Promise<ApiResponse<void>>;

  /**
   * Get a specific backup schedule.
   */
  getSchedule(scheduleId: string): Promise<ApiResponse<BackupSchedule>>;

  /**
   * List backup schedules with optional filters.
   */
  listSchedules(
    params: ListBackupSchedulesParams,
  ): Promise<ApiResponse<{ schedules: BackupSchedule[]; total: number }>>;

  /**
   * Activate or deactivate a backup schedule.
   */
  toggleSchedule(
    scheduleId: string,
    isActive: boolean,
  ): Promise<ApiResponse<BackupSchedule>>;

  /**
   * Trigger an immediate backup (on‑demand).
   */
  triggerBackup(
    data: TriggerBackupRequest,
    userId: string,
  ): Promise<ApiResponse<BackupRecord>>;

  /**
   * List backup records with filters.
   */
  listBackups(
    params: ListBackupRecordsParams,
  ): Promise<ApiResponse<{ backups: BackupRecord[]; total: number }>>;

  /**
   * Get a specific backup record.
   */
  getBackup(backupId: string): Promise<ApiResponse<BackupRecord>>;

  /**
   * Delete a backup record (and its stored file).
   */
  deleteBackup(backupId: string): Promise<ApiResponse<void>>;

  /**
   * Verify the integrity of a backup.
   */
  verifyBackup(
    backupId: string,
  ): Promise<ApiResponse<BackupVerificationResult>>;

  /**
   * Restore a backup.
   *
   * SECURITY:
   * - This is a critical operation; require two-person approval in production.
   */
  restoreBackup(
    data: RestoreBackupRequest,
    userId: string,
  ): Promise<ApiResponse<{ jobId: string }>>;

  /**
   * Get a temporary download URL for a backup file.
   */
  getBackupDownloadUrl(
    backupId: string,
  ): Promise<ApiResponse<{ url: string; expiresAt: string }>>;
}

// ============================================================================
// SECURITY MONITORING SERVICE INTERFACE
// ============================================================================

/**
 * Service for security monitoring: anomaly detection, security events, and rules.
 *
 * SECURITY NOTES:
 * - All methods are restricted to security team and admins.
 * - Anomaly rules and security events contain sensitive information.
 */
export interface ISecurityMonitoringService {
  /**
   * Create a new anomaly detection rule.
   */
  createAnomalyRule(
    data: CreateAnomalyRuleRequest,
    userId: string,
  ): Promise<ApiResponse<AnomalyRule>>;

  /**
   * Update an existing anomaly rule.
   */
  updateAnomalyRule(
    ruleId: string,
    data: UpdateAnomalyRuleRequest,
    userId: string,
  ): Promise<ApiResponse<AnomalyRule>>;

  /**
   * Delete an anomaly rule.
   */
  deleteAnomalyRule(ruleId: string): Promise<ApiResponse<void>>;

  /**
   * Get a specific anomaly rule.
   */
  getAnomalyRule(ruleId: string): Promise<ApiResponse<AnomalyRule>>;

  /**
   * List anomaly rules with optional filters.
   */
  listAnomalyRules(
    params: ListAnomalyRulesParams,
  ): Promise<ApiResponse<{ rules: AnomalyRule[]; total: number }>>;

  /**
   * Activate or deactivate an anomaly rule.
   */
  toggleAnomalyRule(
    ruleId: string,
    isActive: boolean,
  ): Promise<ApiResponse<AnomalyRule>>;

  /**
   * Trigger an immediate evaluation of anomaly rules.
   */
  triggerAnomalyEvaluation(
    data: TriggerAnomalyEvaluationRequest,
  ): Promise<ApiResponse<{ jobId: string }>>;

  /**
   * List security events with filters.
   */
  listSecurityEvents(
    params: ListSecurityEventsParams,
  ): Promise<ApiResponse<{ events: SecurityEvent[]; total: number }>>;

  /**
   * Get a specific security event.
   */
  getSecurityEvent(eventId: string): Promise<ApiResponse<SecurityEvent>>;

  /**
   * Update a security event (e.g., change status, add notes).
   */
  updateSecurityEvent(
    eventId: string,
    data: UpdateSecurityEventRequest,
    userId: string,
  ): Promise<ApiResponse<SecurityEvent>>;

  /**
   * Acknowledge a security event (mark as being investigated).
   */
  acknowledgeSecurityEvent(
    eventId: string,
    data: AcknowledgeSecurityEventRequest,
    userId: string,
  ): Promise<ApiResponse<SecurityEvent>>;

  /**
   * Resolve a security event.
   */
  resolveSecurityEvent(
    eventId: string,
    data: { resolutionNotes: string },
    userId: string,
  ): Promise<ApiResponse<SecurityEvent>>;

  /**
   * Mark a security event as false positive.
   */
  markAsFalsePositive(
    eventId: string,
    reason: string,
  ): Promise<ApiResponse<SecurityEvent>>;

  /**
   * Get security dashboard statistics.
   */
  getSecurityDashboardStats(
    period?: 'day' | 'week' | 'month',
  ): Promise<ApiResponse<any>>;

  /**
   * Export security events to a file.
   */
  exportSecurityEvents(
    data: ExportSecurityEventsRequest,
  ): Promise<ApiResponse<ExportJob>>;
}

// ============================================================================
// COMPLIANCE MANAGEMENT SERVICE INTERFACE
// ============================================================================

/**
 * Service for managing compliance records and data retention policies.
 *
 * SECURITY NOTES:
 * - All methods restricted to compliance officers and admins.
 * - Compliance records contain personal data; must be encrypted.
 */
export interface IComplianceManagementService {
  /**
   * Create a new compliance record (e.g., GDPR request, audit trail).
   */
  createComplianceRecord(
    data: CreateComplianceRecordRequest,
    userId: string,
  ): Promise<ApiResponse<ComplianceRecord>>;

  /**
   * Update an existing compliance record.
   */
  updateComplianceRecord(
    recordId: string,
    data: UpdateComplianceRecordRequest,
    userId: string,
  ): Promise<ApiResponse<ComplianceRecord>>;

  /**
   * Get a specific compliance record.
   */
  getComplianceRecord(recordId: string): Promise<ApiResponse<ComplianceRecord>>;

  /**
   * List compliance records with filters.
   */
  listComplianceRecords(
    params: ListComplianceRecordsParams,
  ): Promise<ApiResponse<{ records: ComplianceRecord[]; total: number }>>;

  /**
   * Delete a compliance record.
   */
  deleteComplianceRecord(recordId: string): Promise<ApiResponse<void>>;

  /**
   * Mark a compliance record as completed.
   */
  completeComplianceRecord(
    recordId: string,
    data: { responseData?: any; notes?: string },
    userId: string,
  ): Promise<ApiResponse<ComplianceRecord>>;

  /**
   * Create a new data retention policy.
   */
  createRetentionPolicy(
    data: CreateDataRetentionPolicyRequest,
    userId: string,
  ): Promise<ApiResponse<DataRetentionPolicy>>;

  /**
   * Update a data retention policy.
   */
  updateRetentionPolicy(
    policyId: string,
    data: UpdateDataRetentionPolicyRequest,
    userId: string,
  ): Promise<ApiResponse<DataRetentionPolicy>>;

  /**
   * Delete a data retention policy.
   */
  deleteRetentionPolicy(policyId: string): Promise<ApiResponse<void>>;

  /**
   * Get a specific data retention policy.
   */
  getRetentionPolicy(
    policyId: string,
  ): Promise<ApiResponse<DataRetentionPolicy>>;

  /**
   * List data retention policies with filters.
   */
  listRetentionPolicies(
    params: ListDataRetentionPoliciesParams,
  ): Promise<ApiResponse<{ policies: DataRetentionPolicy[]; total: number }>>;

  /**
   * Activate or deactivate a retention policy.
   */
  toggleRetentionPolicy(
    policyId: string,
    isActive: boolean,
  ): Promise<ApiResponse<DataRetentionPolicy>>;

  /**
   * Execute a retention policy immediately.
   */
  executeRetentionPolicy(
    data: ExecuteRetentionPolicyRequest,
    userId: string,
  ): Promise<ApiResponse<{ jobId: string; recordsAffected: number }>>;

  /**
   * Get execution history for a retention policy.
   */
  getRetentionExecutionHistory(
    policyId: string,
    params: PaginationParams,
  ): Promise<ApiResponse<{ executions: any[]; total: number }>>;
}

// ============================================================================
// FILE UPLOAD SERVICE INTERFACE
// ============================================================================

/**
 * Service for handling file uploads, storage, and retrieval.
 *
 * SECURITY NOTES:
 * - All uploaded files must be scanned for malware.
 * - File access must be restricted based on ownership and permissions.
 * - Download URLs must be short-lived and signed.
 */
export interface IFileUploadService {
  /**
   * Initiate a file upload (get a presigned URL for direct upload).
   *
   * SECURITY:
   * - Verify that the user has permission to upload to the specified entity.
   * - Validate file size and type.
   */
  initiateUpload(
    data: InitiateUploadRequest,
    userId: string,
  ): Promise<ApiResponse<InitiateUploadResponse>>;

  /**
   * Complete an upload after the file has been stored.
   *
   * SECURITY:
   * - Verify that the upload session is valid.
   * - Trigger malware scan.
   */
  completeUpload(
    data: CompleteUploadRequest,
    userId: string,
  ): Promise<ApiResponse<FileInfo>>;

  /**
   * Get file metadata and a temporary download URL.
   *
   * SECURITY:
   * - Check that the user has permission to access this file.
   */
  getFile(fileId: string, userId: string): Promise<ApiResponse<FileInfo>>;

  /**
   * Delete a file (soft delete).
   *
   * SECURITY:
   * - Only the owner or users with delete permission can delete.
   */
  deleteFile(fileId: string, userId: string): Promise<ApiResponse<void>>;

  /**
   * List files with optional filters.
   *
   * SECURITY:
   * - Return only files the user has access to.
   */
  listFiles(
    params: ListFilesParams,
    userId: string,
  ): Promise<ApiResponse<{ files: FileInfo[]; total: number }>>;

  /**
   * Trigger a virus scan on a file (or get current scan status).
   */
  scanFile(
    fileId: string,
  ): Promise<ApiResponse<{ scanStatus: FileScanStatus }>>;

  /**
   * Get file metadata without generating a download URL.
   */
  getFileMetadata(fileId: string): Promise<ApiResponse<FileInfo>>;
}

// ============================================================================
// NOTIFICATION SERVICE INTERFACE
// ============================================================================

/**
 * Service for sending and managing notifications across channels.
 *
 * SECURITY NOTES:
 * - Notification sending is typically triggered internally; direct exposure should be admin-only.
 * - Templates may contain dynamic content; ensure escaping to prevent injection.
 */
export interface INotificationService {
  /**
   * Send an email notification.
   *
   * SECURITY:
   * - Admin only (or internal).
   */
  sendEmail(data: SendEmailRequest): Promise<ApiResponse<NotificationMessage>>;

  /**
   * Send an SMS notification.
   *
   * SECURITY:
   * - Admin only (or internal).
   */
  sendSms(data: SendSmsRequest): Promise<ApiResponse<NotificationMessage>>;

  /**
   * Send a push notification.
   */
  sendPush(data: SendPushRequest): Promise<ApiResponse<NotificationMessage>>;

  /**
   * Send an in‑app notification.
   */
  sendInApp(data: SendInAppRequest): Promise<ApiResponse<NotificationMessage>>;

  /**
   * List notification messages (admin or user).
   */
  listNotifications(
    params: ListNotificationsParams,
  ): Promise<
    ApiResponse<{ notifications: NotificationMessage[]; total: number }>
  >;

  /**
   * Get a specific notification message.
   */
  getNotification(id: string): Promise<ApiResponse<NotificationMessage>>;

  /**
   * Retry a failed notification.
   */
  retryNotification(id: string): Promise<ApiResponse<NotificationMessage>>;

  /**
   * Delete a notification message.
   */
  deleteNotification(id: string): Promise<ApiResponse<void>>;

  /**
   * List available notification templates.
   */
  listTemplates(): Promise<
    ApiResponse<Array<{ name: string; channels: NotificationChannel[] }>>
  >;

  /**
   * Create a new notification template.
   *
   * SECURITY:
   * - Admin only.
   */
  createTemplate(
    data: CreateNotificationTemplateRequest,
  ): Promise<ApiResponse<NotificationTemplate>>;

  /**
   * Update an existing notification template.
   */
  updateTemplate(
    templateKey: string,
    data: UpdateNotificationTemplateRequest,
  ): Promise<ApiResponse<NotificationTemplate>>;

  /**
   * Delete a notification template.
   */
  deleteTemplate(templateKey: string): Promise<ApiResponse<void>>;

  /**
   * Get a specific notification template.
   */
  getTemplate(templateKey: string): Promise<ApiResponse<NotificationTemplate>>;
}

// ============================================================================
// PAYMENT GATEWAY SERVICE INTERFACE
// ============================================================================

/**
 * Service for processing payments and managing transactions.
 *
 * SECURITY NOTES:
 * - Payment operations involve money; must be idempotent and logged.
 * - Webhook handling must validate signatures.
 * - Sensitive payment details must be encrypted.
 */
export interface IPaymentGatewayService {
  /**
   * Create a payment intent/transaction.
   *
   * SECURITY:
   * - Verify that the user is the intended recipient or has permission.
   * - Use idempotency key to prevent duplicates.
   */
  createPayment(
    data: CreatePaymentRequest,
  ): Promise<ApiResponse<PaymentIntentResponse>>;

  /**
   * Confirm a payment (manual confirmation or webhook handling).
   *
   * SECURITY:
   * - If called via webhook, validate provider signature.
   */
  confirmPayment(
    data: ConfirmPaymentRequest,
  ): Promise<ApiResponse<PaymentTransactionDetail>>;

  /**
   * Get details of a payment transaction.
   *
   * SECURITY:
   * - Only involved parties can view.
   */
  getPayment(
    transactionId: string,
  ): Promise<ApiResponse<PaymentTransactionDetail>>;

  /**
   * Refund a payment (full or partial).
   *
   * SECURITY:
   * - Only users with `bounty:pay` permission can refund.
   */
  refundPayment(
    transactionId: string,
    data: RefundPaymentRequest,
  ): Promise<ApiResponse<PaymentTransactionDetail>>;

  /**
   * List payment transactions with filters.
   *
   * SECURITY:
   * - Filter based on user's access.
   */
  listPayments(
    params: ListPaymentsParams,
  ): Promise<
    ApiResponse<{ payments: PaymentTransactionDetail[]; total: number }>
  >;

  /**
   * Handle a webhook from a payment provider.
   *
   * SECURITY:
   * - This endpoint is public; validate signature or use IP whitelisting.
   */
  handleWebhook(
    provider: PaymentGatewayProvider,
    payload: any,
    headers: any,
  ): Promise<ApiResponse<void>>;

  /**
   * Get saved payment methods for a user.
   *
   * SECURITY:
   * - Only the user can view their methods.
   */
  getSavedPaymentMethods(userId: string): Promise<ApiResponse<PaymentMethod[]>>;

  /**
   * Delete a saved payment method.
   */
  deleteSavedPaymentMethod(methodId: string): Promise<ApiResponse<void>>;
}

// ============================================================================
// BACKGROUND JOB SERVICE INTERFACE
// ============================================================================

/**
 * Service for managing background jobs (exports, bulk operations, etc.).
 *
 * SECURITY NOTES:
 * - Job management should be restricted to admins or the job owner.
 * - Job payloads may contain sensitive data; ensure encryption.
 */
export interface IBackgroundJobService {
  /**
   * Enqueue a new background job.
   *
   * SECURITY:
   * - Admin only (or internal).
   */
  enqueueJob(data: EnqueueJobRequest): Promise<ApiResponse<JobInfo>>;

  /**
   * Get job details and status.
   *
   * SECURITY:
   * - Only the job creator or admin can view.
   */
  getJob(jobId: string): Promise<ApiResponse<JobInfo>>;

  /**
   * List jobs with filters.
   *
   * SECURITY:
   * - Return only jobs the user created, unless admin.
   */
  listJobs(
    params: ListJobsParams,
  ): Promise<ApiResponse<{ jobs: JobInfo[]; total: number }>>;

  /**
   * Cancel a pending or running job.
   */
  cancelJob(
    jobId: string,
    data: CancelJobRequest,
  ): Promise<ApiResponse<JobInfo>>;

  /**
   * Retry a failed job.
   */
  retryJob(jobId: string): Promise<ApiResponse<JobInfo>>;

  /**
   * Delete a job (only if completed/failed/cancelled).
   */
  deleteJob(jobId: string): Promise<ApiResponse<void>>;

  /**
   * Get job statistics (counts by status, average duration, etc.).
   *
   * SECURITY:
   * - Admin only.
   */
  getJobStats(params?: {
    fromDate?: string;
    toDate?: string;
  }): Promise<ApiResponse<Record<string, any>>>;
}

// ============================================================================
// SEARCH SERVICE INTERFACE
// ============================================================================

/**
 * Service for full‑text search across platform entities.
 *
 * SECURITY NOTES:
 * - Search results must respect access controls (users can only see entities they have permission to view).
 * - Search queries may be used for reconnaissance; rate limit.
 */
export interface ISearchService {
  /**
   * Perform a full‑text search across entities.
   *
   * SECURITY:
   * - Apply access control filters based on the authenticated user.
   */
  search(data: SearchRequest): Promise<ApiResponse<SearchResponse>>;

  /**
   * Get search suggestions (autocomplete).
   *
   * SECURITY:
   * - Suggestions should not reveal sensitive information.
   */
  suggest(data: SuggestRequest): Promise<ApiResponse<Suggestion[]>>;

  /**
   * Index or update a specific entity in the search index.
   *
   * SECURITY:
   * - Admin only (or internal).
   */
  indexEntity(
    entityType: SearchEntityType,
    entityId: string,
  ): Promise<ApiResponse<void>>;

  /**
   * Remove an entity from the search index.
   */
  removeFromIndex(
    entityType: SearchEntityType,
    entityId: string,
  ): Promise<ApiResponse<void>>;

  /**
   * Trigger a full reindex of all entities.
   *
   * SECURITY:
   * - Admin only.
   */
  reindexAll(
    entities?: SearchEntityType[],
  ): Promise<ApiResponse<{ jobId: string }>>;
}

// ============================================================================
// AUDIT SERVICE INTERFACE
// ============================================================================

/**
 * Service for tamper‑proof audit logging and chain management.
 *
 * SECURITY NOTES:
 * - Audit logs are sensitive; access restricted to auditors and admins.
 * - The `log` method is internal and should not be exposed via API.
 * - The audit chain provides integrity verification.
 */
export interface IAuditService {
  /**
   * Log an audit event. This method is for internal use only (not exposed via API).
   * It automatically computes the hash of the entry, links it to the previous entry,
   * and stores it with an incrementing block number.
   *
   * @param entry - Audit log entry (without id, timestamp, hash, blockNumber).
   */
  log(
    entry: Omit<
      AuditLogEntry,
      'id' | 'timestamp' | 'log_hash' | 'previous_log_hash' | 'block_number'
    >,
  ): Promise<void>;

  /**
   * List audit logs with filters.
   *
   * SECURITY:
   * - Auditor/admin only.
   */
  listLogs(
    params: ListAuditLogsParams,
  ): Promise<ApiResponse<{ logs: AuditLogEntry[]; total: number }>>;

  /**
   * Get a specific audit log entry by its ID.
   */
  getLog(id: string): Promise<ApiResponse<AuditLogEntry>>;

  /**
   * Export audit logs to a file.
   *
   * SECURITY:
   * - Auditor/admin only.
   * - Exported file must be encrypted.
   */
  exportLogs(data: ExportAuditLogsRequest): Promise<ApiResponse<ExportJob>>;

  /**
   * Get audit statistics (activity summary).
   */
  getStats(params?: {
    fromDate?: string;
    toDate?: string;
    interval?: 'hour' | 'day' | 'week' | 'month';
  }): Promise<ApiResponse<any>>;

  /**
   * Get audit history for a specific entity.
   *
   * SECURITY:
   * - Only users with access to that entity can view its audit history.
   */
  getEntityHistory(
    entityType: AuditEntityType,
    entityId: string,
    params: PaginationParams,
  ): Promise<ApiResponse<{ logs: AuditLogEntry[]; total: number }>>;

  /**
   * Verify the integrity of the audit log hash chain over a range of blocks.
   */
  verifyChain(
    fromBlock?: number,
    toBlock?: number,
  ): Promise<ApiResponse<AuditChainVerificationResult>>;

  /**
   * Get the latest block (tip) of the audit log chain.
   */
  getLatestBlock(): Promise<ApiResponse<AuditChainTip>>;

  /**
   * Retrieve a contiguous segment of the audit log chain.
   */
  getChainSegment(
    fromBlock: number,
    toBlock: number,
  ): Promise<ApiResponse<AuditLogEntry[]>>;

  /**
   * Recompute and re‑index the hash chain (admin only). Useful if hashes were corrupted
   * or after a manual database repair. This is a heavyweight operation and should run as a background job.
   *
   * SECURITY:
   * - Admin only.
   */
  reindexChain(startBlock?: number): Promise<ApiResponse<{ jobId: string }>>;
}

// ============================================================================
// ENCRYPTION KEY SERVICE INTERFACE
// ============================================================================

/**
 * Service for managing encryption key references (keys themselves are stored in KMS).
 *
 * SECURITY NOTES:
 * - Extremely sensitive; access restricted to security admins.
 * - Keys are never stored in the database; only references.
 * - Key rotations must be logged and may require two-person approval.
 */
export interface IEncryptionKeyService {
  /**
   * List all encryption key references with optional filters.
   *
   * SECURITY:
   * - Security admin only.
   */
  listKeys(
    params?: PaginationParams & { state?: KeyState },
  ): Promise<ApiResponse<{ keys: EncryptionKeyReference[]; total: number }>>;

  /**
   * Get a specific encryption key reference by its ID.
   */
  getKey(keyId: string): Promise<ApiResponse<EncryptionKeyReference>>;

  /**
   * Create a new encryption key reference (the actual key must already exist in KMS).
   *
   * SECURITY:
   * - Security admin only.
   */
  createKeyReference(
    data: CreateKeyReferenceRequest,
  ): Promise<ApiResponse<EncryptionKeyReference>>;

  /**
   * Update an existing encryption key reference (metadata only).
   */
  updateKeyReference(
    keyId: string,
    data: UpdateKeyReferenceRequest,
  ): Promise<ApiResponse<EncryptionKeyReference>>;

  /**
   * Rotate the encryption key (creates a new key in KMS and updates the reference).
   *
   * SECURITY:
   * - Security admin only.
   * - Requires confirmation.
   */
  rotateKey(
    keyId: string,
    data: { reason?: string },
  ): Promise<ApiResponse<EncryptionKeyReference>>;

  /**
   * Activate a key reference.
   */
  activateKey(keyId: string): Promise<ApiResponse<EncryptionKeyReference>>;

  /**
   * Deactivate a key reference.
   */
  deactivateKey(keyId: string): Promise<ApiResponse<EncryptionKeyReference>>;

  /**
   * Get usage statistics for a key.
   */
  getKeyUsageStats(
    keyId: string,
  ): Promise<ApiResponse<{ encryptedTables: string[]; lastUsedAt?: string }>>;
}

// ============================================================================
// ENCRYPTION OPERATIONS SERVICE INTERFACE
// ============================================================================

/**
 * Service for performing encryption/decryption operations using managed keys.
 * This centralizes encryption logic and ensures consistent use of KMS.
 *
 * SECURITY NOTES:
 * - This service is internal and should not be exposed via API.
 * - All operations are logged for audit.
 * - Decryption is restricted to authorized users/services.
 */
export interface IEncryptionOperationsService {
  /**
   * Encrypt a plaintext value using a specific key context.
   *
   * @param plainText - The text to encrypt.
   * @param context - Context string for key derivation (e.g., "user:phone").
   * @param keyId - Optional specific key ID to use; otherwise uses the active key.
   * @returns Encrypted data object (as used in database).
   */
  encrypt(
    plainText: string,
    context: string,
    keyId?: string,
  ): Promise<EncryptedData>;

  /**
   * Decrypt an encrypted data object.
   *
   * @param encryptedData - The encrypted object.
   * @param context - Context must match the one used during encryption.
   * @param userId - UUID of the user requesting decryption (for audit).
   * @returns Decrypted plain text.
   * @throws {ForbiddenException} If user is not authorized to decrypt this data.
   */
  decrypt(
    encryptedData: EncryptedData,
    context: string,
    userId: string,
  ): Promise<string>;

  /**
   * Check if the current user is allowed to decrypt data for a given context.
   *
   * @param userId - UUID of the user.
   * @param context - Encryption context.
   * @returns True if allowed.
   */
  canDecrypt(userId: string, context: string): Promise<boolean>;
}

// ============================================================================
// DATA LOCALIZATION SERVICE INTERFACE
// ============================================================================

/**
 * Service to enforce Yemeni data localization requirements.
 * Ensures that certain data remains within Yemen and does not cross borders.
 *
 * SECURITY NOTES:
 * - This service checks operations that might move data out of Yemen.
 * - It can block operations or trigger alerts.
 */
export interface IDataLocalizationService {
  /**
   * Validate that a data operation complies with localization rules.
   *
   * @param operation - Type of operation (e.g., "export", "backup", "api-call").
   * @param dataType - Type of data involved (e.g., "personal", "financial").
   * @param targetLocation - Target country/region.
   * @param userId - UUID of the user initiating the operation.
   * @returns Validation result with allowed flag and reason if blocked.
   */
  validateOperation(
    operation: string,
    dataType: string,
    targetLocation: string,
    userId: string,
  ): Promise<{ allowed: boolean; reason?: string }>;

  /**
   * Check if a specific piece of data is subject to localization.
   *
   * @param entityType - Entity type (e.g., "user", "report").
   * @param entityId - Entity UUID.
   * @returns True if the data is localizable.
   */
  isLocalizable(entityType: string, entityId: string): Promise<boolean>;

  /**
   * Mark data as localized (stored in Yemen).
   *
   * @param entityType - Entity type.
   * @param entityId - Entity UUID.
   */
  markAsLocalized(entityType: string, entityId: string): Promise<void>;

  /**
   * Get a list of operations that have been blocked due to localization.
   *
   * @param params - Pagination and date filters.
   * @returns List of blocked operation records.
   */
  getBlockedOperations(
    params: PaginationParams & { fromDate?: string; toDate?: string },
  ): Promise<ApiResponse<{ operations: any[]; total: number }>>;
}

// ============================================================================
// SANCTIONS SCREENING SERVICE INTERFACE
// ============================================================================

/**
 * Service for screening users and institutions against sanctions lists.
 *
 * SECURITY NOTES:
 * - This service integrates with external sanctions databases.
 * - Results are cached and must be refreshed periodically.
 * - Screening failures must be logged and may require manual review.
 */
export interface ISanctionsScreeningService {
  /**
   * Screen a user against sanctions lists.
   *
   * @param userId - UUID of the user.
   * @param forceRefresh - Bypass cache and force new screening.
   * @returns Screening result.
   */
  screenUser(
    userId: string,
    forceRefresh?: boolean,
  ): Promise<ApiResponse<SanctionsScreeningResult>>;

  /**
   * Screen an institution against sanctions lists.
   */
  screenInstitution(
    institutionId: string,
    forceRefresh?: boolean,
  ): Promise<ApiResponse<SanctionsScreeningResult>>;

  /**
   * Get screening history for a user.
   */
  getUserScreeningHistory(
    userId: string,
    params: PaginationParams,
  ): Promise<ApiResponse<{ screenings: any[]; total: number }>>;

  /**
   * Manually override a screening result (admin only).
   *
   * SECURITY:
   * - Requires `sanctions:override` permission.
   * - Must be logged.
   */
  overrideScreening(
    screeningId: string,
    data: { status: 'pass' | 'fail'; reason: string },
    adminId: string,
  ): Promise<ApiResponse<void>>;

  /**
   * Get statistics on sanctions screenings.
   */
  getScreeningStats(params?: {
    fromDate?: string;
    toDate?: string;
  }): Promise<ApiResponse<any>>;
}

// ============================================================================
// IP GEOLOCATION SERVICE INTERFACE
// ============================================================================

/**
 * Service for geolocating IP addresses, primarily for compliance and security monitoring.
 *
 * SECURITY NOTES:
 * - IP geolocation data may be used for access control (e.g., Yemeni-only access).
 * - Results are cached to reduce external API calls.
 */
export interface IIpGeolocationService {
  /**
   * Get geolocation information for an IP address.
   *
   * @param ip - IPv4 or IPv6 address.
   * @param userId - Optional user ID for audit.
   * @returns Geolocation data (country, city, etc.).
   */
  getLocation(ip: string, userId?: string): Promise<IpGeolocation>;

  /**
   * Check if an IP address originates from Yemen.
   */
  isYemeniIp(ip: string): Promise<boolean>;

  /**
   * Get the country code for an IP.
   */
  getCountryCode(ip: string): Promise<string>;

  /**
   * Bulk geolocation (admin only).
   *
   * @param ips - Array of IP addresses.
   * @returns Map of IP to location.
   */
  bulkGetLocations(ips: string[]): Promise<Map<string, IpGeolocation>>;
}

// ============================================================================
// METRICS SERVICE INTERFACE
// ============================================================================

/**
 * Service for exposing platform metrics to monitoring systems (Prometheus, etc.).
 *
 * SECURITY NOTES:
 * - Metrics endpoint should be restricted to internal networks or require authentication.
 * - Avoid exposing personally identifiable information in metrics.
 */
export interface IMetricsService {
  /**
   * Get current metrics in Prometheus format.
   *
   * @returns Metrics string.
   */
  getPrometheusMetrics(): Promise<string>;

  /**
   * Get JSON metrics for custom dashboards.
   */
  getJsonMetrics(): Promise<any>;

  /**
   * Increment a counter metric.
   *
   * @param name - Metric name.
   * @param labels - Key-value labels.
   */
  incrementCounter(name: string, labels?: Record<string, string>): void;

  /**
   * Observe a histogram value.
   *
   * @param name - Metric name.
   * @param value - Observed value.
   * @param labels - Key-value labels.
   */
  observeHistogram(
    name: string,
    value: number,
    labels?: Record<string, string>,
  ): void;

  /**
   * Set a gauge value.
   */
  setGauge(
    name: string,
    value: number,
    labels?: Record<string, string>,
  ): void;
}


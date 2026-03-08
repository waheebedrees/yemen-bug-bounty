import {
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
} from './enum';
import {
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
  UserSession,
  EncryptionKeyReference,
} from './responses';

import {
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
  CustomQueryRequest,
  ReportAbuseRequest,
  ReviewModerationRequest,
  ModerationActionRequest,
  ComplianceDocument,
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
  BackupSchedule,
  BackupRecord,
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
} from './dto';

// ============================================================================
// AUTHORIZATION SERVICE INTERFACE
// ============================================================================

/**
 * Service responsible for managing roles, permissions, and access control.
 * Supports both global and resource‑scoped (institution/program) authorisation.
 */
export interface IAuthorizationService {
  /**
   * Check if a user has a specific permission in a given scope.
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
   * @param userId - The user's UUID.
   * @param permissions - Array of permission codes.
   * @param scope - Optional scope.
   * @returns True if the user has any of the permissions.
   */
  hasAnyPermission(
    userId: string,
    permissions: string[],
    scope?: AuthorizationScope,
  ): Promise<boolean>;

  /**
   * Check if a user has all of the given permissions.
   * @param userId - The user's UUID.
   * @param permissions - Array of permission codes.
   * @param scope - Optional scope.
   * @returns True if the user has all permissions.
   */
  hasAllPermissions(
    userId: string,
    permissions: string[],
    scope?: AuthorizationScope,
  ): Promise<boolean>;

  /**
   * Retrieve all permission codes a user has in a given scope.
   * @param userId - The user's UUID.
   * @param scope - Optional scope.
   * @returns Array of permission codes.
   */
  getUserPermissions(
    userId: string,
    scope?: AuthorizationScope,
  ): Promise<string[]>;

  /**
   * Assign a role to a user within an optional scope.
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
   * @param userId - The user's UUID.
   * @param roleId - The role UUID.
   * @param revokerId - UUID of the user revoking the role.
   * @param scope - Scope from which the role is removed.
   */
  removeRoleFromUser(
    userId: string,
    roleId: string,
    revokerId: string,
    scope?: AuthorizationScope,
  ): Promise<void>;

  /**
   * Get all roles assigned to a user in a given scope.
   * @param userId - The user's UUID.
   * @param scope - Optional scope.
   * @returns Array of user role assignments.
   */
  getUserRoles(
    userId: string,
    scope?: AuthorizationScope,
  ): Promise<UserRoleAssignment[]>;

  /**
   * Check if a user has a specific role (by code) in a given scope.
   * @param userId - The user's UUID.
   * @param roleCode - Role code (e.g., "INSTITUTION_ADMIN").
   * @param scope - Optional scope.
   * @returns True if the user has the role.
   */
  hasRole(
    userId: string,
    roleCode: string,
    scope?: AuthorizationScope,
  ): Promise<boolean>;

  /**
   * Get all users that have a specific role in a given scope.
   * @param roleId - The role UUID.
   * @param scope - Optional scope.
   * @returns Array of user UUIDs.
   */
  getUsersWithRole(
    roleId: string,
    scope?: AuthorizationScope,
  ): Promise<string[]>;

  /**
   * Grant a direct permission to a user (overrides role‑based permissions).
   * @param userId - The user's UUID.
   * @param permissionId - The permission UUID.
   * @param grantorId - UUID of the user granting the permission.
   * @param options - Additional options (expiry, scope, etc.).
   */
  grantUserPermission(
    userId: string,
    permissionId: string,
    grantorId: string,
    options?: PermissionGrantOptions,
  ): Promise<void>;

  /**
   * Revoke a directly granted permission from a user.
   * @param userId - The user's UUID.
   * @param permissionId - The permission UUID.
   * @param revokerId - UUID of the user revoking the permission.
   * @param scope - Scope from which the permission is revoked.
   */
  revokeUserPermission(
    userId: string,
    permissionId: string,
    revokerId: string,
    scope?: AuthorizationScope,
  ): Promise<void>;

  /**
   * Assign a permission to a role.
   * @param roleId - The role UUID.
   * @param permissionId - The permission UUID.
   * @param grantorId - UUID of the user assigning the permission.
   * @param options - Additional options.
   */
  assignPermissionToRole(
    roleId: string,
    permissionId: string,
    grantorId: string,
    options?: PermissionGrantOptions,
  ): Promise<void>;

  /**
   * Remove a permission from a role.
   * @param roleId - The role UUID.
   * @param permissionId - The permission UUID.
   * @param revokerId - UUID of the user removing the permission.
   * @param scope - Scope (usually global for roles).
   */
  removePermissionFromRole(
    roleId: string,
    permissionId: string,
    revokerId: string,
    scope?: AuthorizationScope,
  ): Promise<void>;

  /**
   * Get all permissions assigned to a role.
   * @param roleId - The role UUID.
   * @param scope - Optional scope.
   * @returns Array of permission interfaces.
   */
  getRolePermissions(
    roleId: string,
    scope?: AuthorizationScope,
  ): Promise<PermissionInterface[]>;

  /**
   * Check resource ownership or permission.
   * @param userId - The user's UUID.
   * @param resourceOwnerId - UUID of the resource owner.
   * @param permissionAny - Permission code for any resource.
   * @param permissionOwn - Permission code for own resources.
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
   * @param filters - Filters by category, risk level, etc.
   * @returns Array of permission interfaces.
   */
  listPermissions(filters?: PermissionFilters): Promise<PermissionInterface[]>;

  /**
   * List all roles with optional filters.
   * @param filters - Filters by system/default/active, etc.
   * @returns Array of role interfaces.
   */
  listRoles(filters?: RoleFilters): Promise<RoleInterface[]>;

  /**
   * Create a new custom role.
   * @param data - Role creation data.
   * @param creatorId - UUID of the user creating the role.
   * @returns The created role.
   */
  createRole(
    data: CreateRoleRequest,
    creatorId: string,
  ): Promise<RoleInterface>;

  /**
   * Update an existing role.
   * @param roleId - The role UUID.
   * @param data - Update data.
   * @param updaterId - UUID of the user performing the update.
   * @returns The updated role.
   */
  updateRole(
    roleId: string,
    data: UpdateRoleRequest,
    updaterId: string,
  ): Promise<RoleInterface>;

  /**
   * Delete a role (only custom roles can be deleted).
   * @param roleId - The role UUID.
   * @param deleterId - UUID of the user deleting the role.
   */
  deleteRole(roleId: string, deleterId: string): Promise<void>;

  /**
   * Set role inheritance (a role can inherit permissions from another role).
   * @param roleId - The child role UUID.
   * @param inheritsFromRoleId - Parent role UUID, or null to remove inheritance.
   * @param updaterId - UUID of the user making the change.
   */
  setRoleInheritance(
    roleId: string,
    inheritsFromRoleId: string | null,
    updaterId: string,
  ): Promise<void>;

  /**
   * Get inheritance information for a role.
   * @param roleId - The role UUID.
   * @returns Role inheritance object.
   */
  getRoleInheritance(roleId: string): Promise<RoleInheritance>;

  /**
   * Assign a role to a user within a specific program.
   * @param userId - The user's UUID.
   * @param roleId - The role UUID.
   * @param programId - The program UUID.
   * @param assignorId - UUID of the user making the assignment.
   * @param options - Additional options (expiry, reason).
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
   * @param userId - The user's UUID.
   * @param roleId - The role UUID.
   * @param programId - The program UUID.
   * @param revokerId - UUID of the user revoking the role.
   */
  removeProgramRole(
    userId: string,
    roleId: string,
    programId: string,
    revokerId: string,
  ): Promise<void>;

  /**
   * Get all users that have a specific role in a given program.
   * @param roleId - The role UUID.
   * @param programId - The program UUID.
   * @returns Array of user UUIDs.
   */
  getUsersWithProgramRole(roleId: string, programId: string): Promise<string[]>;

  /**
   * Get all roles assigned to a user in a specific program.
   * @param userId - The user's UUID.
   * @param programId - The program UUID.
   * @returns Array of user role assignments.
   */
  getUserProgramRoles(
    userId: string,
    programId: string,
  ): Promise<UserRoleAssignment[]>;

  /**
   * Check if a user has a specific permission in a program context.
   * @param userId - The user's UUID.
   * @param permission - Permission code.
   * @param programId - The program UUID.
   * @returns True if the user has the permission.
   */
  checkProgramPermission(
    userId: string,
    permission: string,
    programId: string,
  ): Promise<boolean>;

  /**
   * Get all permissions a user has within a program.
   * @param userId - The user's UUID.
   * @param programId - The program UUID.
   * @returns Array of permission codes.
   */
  getUserProgramPermissions(
    userId: string,
    programId: string,
  ): Promise<string[]>;

  /**
   * Check if a role is designed for program‑level scoping.
   * @param roleId - The role UUID.
   * @returns True if the role can be assigned at program level.
   */
  isProgramRole(roleId: string): Promise<boolean>;

  /**
   * Get all roles that are applicable at the program level.
   * @returns Array of role interfaces.
   */
  getProgramRoles(): Promise<RoleInterface[]>;

  /**
   * Check if a user can manage a program (e.g., edit settings, manage members).
   * @param userId - The user's UUID.
   * @param programId - The program UUID.
   * @returns True if the user has manage permissions.
   */
  canManageProgram(userId: string, programId: string): Promise<boolean>;

  /**
   * Check if a user can review reports for a program.
   * @param userId - The user's UUID.
   * @param programId - The program UUID.
   * @returns True if the user can review reports.
   */
  canReviewProgramReports(userId: string, programId: string): Promise<boolean>;

  /**
   * Check if a user can triage reports for a program.
   * @param userId - The user's UUID.
   * @param programId - The program UUID.
   * @returns True if the user can triage reports.
   */
  canTriageProgramReports(userId: string, programId: string): Promise<boolean>;

  /**
   * Check if a user can view reports for a program.
   * @param userId - The user's UUID.
   * @param programId - The program UUID.
   * @returns True if the user can view reports.
   */
  canViewProgramReports(userId: string, programId: string): Promise<boolean>;

  /**
   * Check if a user can manage access to a program (grant/revoke access).
   * @param userId - The user's UUID.
   * @param programId - The program UUID.
   * @returns True if the user can manage program access.
   */
  canManageProgramAccess(userId: string, programId: string): Promise<boolean>;
}

// ============================================================================
// AUTHENTICATION SERVICE INTERFACE
// ============================================================================

/**
 * Service handling user authentication, registration, MFA, and session management.
 */
export interface IAuthService {
  /**
   * Register a new user.
   * @param data - Registration data (username, email, password, etc.).
   * @param ip - Client IP address (for audit).
   * @param userAgent - Client user agent (for audit).
   * @returns Auth response with tokens and user profile, or MFA required flag.
   * @throws {BadRequestException} If username/email already exists.
   * @throws {UnprocessableEntityException} If validation fails.
   */
  register(
    data: RegisterRequest,
    ip?: string,
    userAgent?: string,
  ): Promise<ApiResponse<AuthResponse>>;

  /**
   * Authenticate a user and issue tokens.
   * @param data - Login credentials (identifier, password).
   * @returns Auth response with tokens and user profile, or MFA required flag.
   * @throws {UnauthorizedException} If credentials are invalid.
   * @throws {TooManyRequestsException} If too many failed attempts.
   */
  login(data: LoginRequest): Promise<ApiResponse<AuthResponse>>;

  /**
   * Refresh an access token using a refresh token.
   * @param data - Refresh token.
   * @returns New access and refresh tokens.
   * @throws {UnauthorizedException} If refresh token is invalid or expired.
   */
  refreshToken(
    data: RefreshTokenRequest,
  ): Promise<ApiResponse<{ token: string; refreshToken: string }>>;

  /**
   * Logout the current user (invalidate the session).
   * @returns Void on success.
   */
  logout(): Promise<ApiResponse<void>>;

  /**
   * Change the password for the authenticated user.
   * @param data - Current and new passwords.
   * @returns Void on success.
   * @throws {UnauthorizedException} If current password is incorrect.
   * @throws {BadRequestException} If new password does not meet policy.
   */
  changePassword(data: ChangePasswordRequest): Promise<ApiResponse<void>>;

  /**
   * Initiate password reset (send email with token).
   * @param data - Email address.
   * @returns Void on success (always returns success to prevent email enumeration).
   */
  forgotPassword(data: ForgotPasswordRequest): Promise<ApiResponse<void>>;

  /**
   * Reset password using a token received via email.
   * @param data - Token and new password.
   * @returns Void on success.
   * @throws {UnauthorizedException} If token is invalid or expired.
   */
  resetPassword(data: ResetPasswordRequest): Promise<ApiResponse<void>>;

  /**
   * Verify email address using a token.
   * @param data - Verification token.
   * @returns Void on success.
   * @throws {UnauthorizedException} If token is invalid.
   */
  verifyEmail(data: VerifyEmailRequest): Promise<ApiResponse<void>>;

  /**
   * Resend email verification link.
   * @param data - Email address.
   * @returns Void on success.
   */
  resendVerification(
    data: ResendVerificationRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * Set up multi‑factor authentication for the current user.
   * @param data - Desired MFA method (totp, sms, email).
   * @returns MFA setup details (secret, QR code, backup codes).
   * @throws {BadRequestException} If method is unsupported.
   */
  setupMfa(data: SetupMfaRequest): Promise<ApiResponse<MfaSetupResponse>>;

  /**
   * Verify and enable MFA using a code.
   * @param data - Verification code and method.
   * @returns Void on success.
   * @throws {UnauthorizedException} If code is invalid.
   */
  verifyMfa(data: VerifyMfaRequest): Promise<ApiResponse<void>>;

  /**
   * Disable MFA for the current user.
   * @param data - Password confirmation.
   * @returns Void on success.
   * @throws {UnauthorizedException} If password is incorrect.
   */
  disableMfa(data: DisableMfaRequest): Promise<ApiResponse<void>>;

  /**
   * Generate new backup codes for MFA recovery.
   * @param data - Password confirmation.
   * @returns Array of new backup codes.
   * @throws {UnauthorizedException} If password is incorrect.
   */
  generateBackupCodes(
    data: GenerateBackupCodesRequest,
  ): Promise<ApiResponse<{ codes: string[] }>>;

  /**
   * Get all active sessions for the current user.
   * @returns List of active sessions.
   */
  getActiveSessions(): Promise<ApiResponse<ActiveSession[]>>;

  /**
   * Terminate a specific session (logout from that device).
   * @param sessionId - The session UUID.
   * @returns Void on success.
   */
  terminateSession(sessionId: string): Promise<ApiResponse<void>>;

  /**
   * Terminate all sessions except the current one.
   * @returns Void on success.
   */
  terminateOtherSessions(): Promise<ApiResponse<void>>;
}

// ============================================================================
// USER SERVICE INTERFACE
// ============================================================================

/**
 * Service for managing user profiles, settings, and personal data.
 */
export interface IUserService {
  /**
   * Get the profile of the currently authenticated user.
   * @returns Detailed user information.
   */
  getCurrentUser(): Promise<ApiResponse<UserDetail>>;

  /**
   * Update the profile of the current user.
   * @param data - Profile fields to update.
   * @returns Updated user profile.
   */
  updateProfile(data: UpdateProfileRequest): Promise<ApiResponse<UserProfile>>;

  /**
   * Upload a new avatar image.
   * @param file - Image file (multipart).
   * @returns URL of the uploaded avatar.
   */
  uploadAvatar(file: File): Promise<ApiResponse<{ avatarUrl: string }>>;

  /**
   * Delete the current user's avatar.
   * @returns Void on success.
   */
  deleteAvatar(): Promise<ApiResponse<void>>;

  /**
   * Get a public profile of another user.
   * @param userId - UUID of the user to fetch.
   * @returns Public user profile.
   * @throws {NotFoundException} If user does not exist.
   */
  getUserProfile(userId: string): Promise<ApiResponse<UserProfile>>;

  /**
   * List users with optional filters (admin only).
   * @param params - Pagination and filter parameters.
   * @returns Paginated list of user profiles.
   */
  listUsers(
    params: ListUsersParams,
  ): Promise<ApiResponse<{ users: UserProfile[]; total: number }>>;

  /**
   * Get notifications for the current user.
   * @param params - Pagination and optional unreadOnly filter.
   * @returns Paginated list of user notifications and total unread count.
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
   * @param notificationId - UUID of the notification.
   * @returns Void on success.
   */
  markNotificationRead(notificationId: string): Promise<ApiResponse<void>>;

  /**
   * Mark all notifications as read for the current user.
   * @returns Void on success.
   */
  markAllNotificationsRead(): Promise<ApiResponse<void>>;

  /**
   * Get notification settings for the current user.
   * @returns Current notification preferences.
   */
  getNotificationSettings(): Promise<ApiResponse<NotificationSettings>>;

  /**
   * Update notification settings.
   * @param settings - New settings.
   * @returns Updated settings.
   */
  updateNotificationSettings(
    settings: UpdateNotificationSettingsRequest,
  ): Promise<ApiResponse<NotificationSettings>>;

  /**
   * Get saved payment methods for the current user.
   * @returns List of payment methods.
   */
  getPaymentMethods(): Promise<ApiResponse<PaymentMethod[]>>;

  /**
   * Add a new payment method.
   * @param data - Payment method details.
   * @returns The added payment method.
   */
  addPaymentMethod(
    data: AddPaymentMethodRequest,
  ): Promise<ApiResponse<PaymentMethod>>;

  /**
   * Set a payment method as default.
   * @param methodId - UUID of the payment method.
   * @returns Void on success.
   */
  setDefaultPaymentMethod(methodId: string): Promise<ApiResponse<void>>;

  /**
   * Delete a payment method.
   * @param methodId - UUID of the payment method.
   * @returns Void on success.
   */
  deletePaymentMethod(methodId: string): Promise<ApiResponse<void>>;

  /**
   * Get statistics for the current user (reports, bounties, reputation).
   * @returns User statistics.
   */
  getUserStats(): Promise<ApiResponse<UserStats>>;

  /**
   * Get activity log for the current user.
   * @param params - Pagination and optional type filters.
   * @returns List of activity items.
   */
  getActivityLog(
    params: PaginationParams & { types?: string[] },
  ): Promise<ApiResponse<ActivityItem[]>>;

  /**
   * Request verification of a phone number.
   * @param data - Phone number to verify.
   * @returns Void on success (sends verification code).
   */
  requestPhoneVerification(
    data: RequestPhoneVerificationRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * Confirm phone verification with a code.
   * @param data - Verification code.
   * @returns Void on success.
   * @throws {UnauthorizedException} If code is invalid.
   */
  confirmPhoneVerification(
    data: ConfirmPhoneVerificationRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * Get Yemeni compliance status for the current user.
   * @returns Compliance details (academic, banking, etc.).
   */
  getYemeniComplianceStatus(): Promise<ApiResponse<YemeniComplianceStatus>>;
}

// ============================================================================
// INSTITUTION SERVICE INTERFACE
// ============================================================================

/**
 * Service for managing institutions (organisations running bounty programs).
 */
export interface IInstitutionService {
  /**
   * Create a new institution.
   * @param data - Institution creation data.
   * @returns The created institution details.
   */
  createInstitution(
    data: CreateInstitutionRequest,
  ): Promise<ApiResponse<InstitutionDetail>>;

  /**
   * List institutions with filters.
   * @param params - Pagination and filter parameters.
   * @returns Paginated list of institution profiles.
   */
  listInstitutions(
    params: ListInstitutionsParams,
  ): Promise<
    ApiResponse<{ institutions: InstitutionProfile[]; total: number }>
  >;

  /**
   * Get a public institution profile.
   * @param id - Institution UUID.
   * @returns Public profile.
   * @throws {NotFoundException} If institution does not exist.
   */
  getInstitution(id: string): Promise<ApiResponse<InstitutionProfile>>;

  /**
   * Get detailed institution information (requires membership or admin).
   * @param id - Institution UUID.
   * @returns Detailed institution data.
   */
  getInstitutionDetail(id: string): Promise<ApiResponse<InstitutionDetail>>;

  /**
   * Update institution details.
   * @param id - Institution UUID.
   * @param data - Fields to update.
   * @returns Updated institution details.
   */
  updateInstitution(
    id: string,
    data: UpdateInstitutionRequest,
  ): Promise<ApiResponse<InstitutionDetail>>;

  /**
   * Upload a logo for the institution.
   * @param id - Institution UUID.
   * @param file - Logo image file.
   * @returns URL of the uploaded logo.
   */
  uploadLogo(id: string, file: File): Promise<ApiResponse<{ logoUrl: string }>>;

  /**
   * Delete the institution logo.
   * @param id - Institution UUID.
   * @returns Void on success.
   */
  deleteLogo(id: string): Promise<ApiResponse<void>>;

  /**
   * Get members of an institution.
   * @param id - Institution UUID.
   * @param params - Pagination parameters.
   * @returns Paginated list of institution members.
   */
  getMembers(
    id: string,
    params: PaginationParams,
  ): Promise<ApiResponse<{ members: InstitutionMember[]; total: number }>>;

  /**
   * Add a member to the institution (invite or direct add).
   * @param id - Institution UUID.
   * @param data - Member details and permissions.
   * @returns The added member.
   */
  addMember(
    id: string,
    data: AddMemberRequest,
  ): Promise<ApiResponse<InstitutionMember>>;

  /**
   * Update a member's role or permissions.
   * @param id - Institution UUID.
   * @param userId - UUID of the member to update.
   * @param data - New membership data.
   * @returns Updated member.
   */
  updateMember(
    id: string,
    userId: string,
    data: UpdateMemberRequest,
  ): Promise<ApiResponse<InstitutionMember>>;

  /**
   * Remove a member from the institution.
   * @param id - Institution UUID.
   * @param userId - UUID of the member to remove.
   * @returns Void on success.
   */
  removeMember(id: string, userId: string): Promise<ApiResponse<void>>;

  /**
   * Get programs belonging to the institution.
   * @param id - Institution UUID.
   * @param params - Pagination and filter parameters.
   * @returns Paginated list of bounty program summaries.
   */
  getPrograms(
    id: string,
    params: ListProgramsParams,
  ): Promise<ApiResponse<{ programs: BountyProgramSummary[]; total: number }>>;

  /**
   * Submit a verification request for the institution.
   * @param id - Institution UUID.
   * @param data - Verification documents.
   * @returns Void on success.
   */
  requestVerification(
    id: string,
    data: VerificationRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * Get compliance status of the institution (Yemeni regulations).
   * @param id - Institution UUID.
   * @returns Compliance details.
   */
  getComplianceStatus(id: string): Promise<ApiResponse<InstitutionCompliance>>;

  /**
   * Get statistics for the institution.
   * @param id - Institution UUID.
   * @param period - Time period (week, month, year).
   * @returns Institution statistics.
   */
  getStats(
    id: string,
    period?: 'week' | 'month' | 'year',
  ): Promise<ApiResponse<InstitutionStats>>;

  /**
   * Get reports submitted to the institution.
   * @param id - Institution UUID.
   * @param params - Pagination and filter parameters.
   * @returns Paginated list of report summaries.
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
 */
export interface IProgramService {
  /**
   * Create a new bounty program.
   * @param data - Program creation data.
   * @returns The created program details.
   */
  createProgram(
    data: CreateProgramRequest,
  ): Promise<ApiResponse<BountyProgramDetail>>;

  /**
   * List programs with filters.
   * @param params - Pagination and filter parameters.
   * @returns Paginated list of program summaries.
   */
  listPrograms(
    params: ListProgramsParams,
  ): Promise<ApiResponse<{ programs: BountyProgramSummary[]; total: number }>>;

  /**
   * Get detailed program information.
   * @param id - Program UUID.
   * @returns Program details.
   * @throws {NotFoundException} If program does not exist.
   */
  getProgram(id: string): Promise<ApiResponse<BountyProgramDetail>>;

  /**
   * Update an existing program.
   * @param id - Program UUID.
   * @param data - Fields to update.
   * @returns Updated program details.
   */
  updateProgram(
    id: string,
    data: UpdateProgramRequest,
  ): Promise<ApiResponse<BountyProgramDetail>>;

  /**
   * Delete a program (soft delete).
   * @param id - Program UUID.
   * @returns Void on success.
   */
  deleteProgram(id: string): Promise<ApiResponse<void>>;

  /**
   * Publish a draft program (make it active).
   * @param id - Program UUID.
   * @returns Updated program.
   */
  publishProgram(id: string): Promise<ApiResponse<BountyProgramDetail>>;

  /**
   * Pause an active program.
   * @param id - Program UUID.
   * @returns Updated program.
   */
  pauseProgram(id: string): Promise<ApiResponse<BountyProgramDetail>>;

  /**
   * Close a program (permanently).
   * @param id - Program UUID.
   * @returns Updated program.
   */
  closeProgram(id: string): Promise<ApiResponse<BountyProgramDetail>>;

  /**
   * Get reports submitted to this program.
   * @param id - Program UUID.
   * @param params - Pagination and filter parameters.
   * @returns Paginated list of report summaries.
   */
  getProgramReports(
    id: string,
    params: ListReportsParams,
  ): Promise<ApiResponse<{ reports: ReportSummary[]; total: number }>>;

  /**
   * Get statistics for the program.
   * @param id - Program UUID.
   * @returns Program statistics.
   */
  getProgramStats(id: string): Promise<ApiResponse<ProgramStats>>;

  /**
   * Get list of users who have explicit access to this program (for private/invite‑only programs).
   * @param id - Program UUID.
   * @returns List of access grants.
   */
  getAccessList(id: string): Promise<ApiResponse<ProgramAccess[]>>;

  /**
   * Grant a user access to a private program.
   * @param id - Program UUID.
   * @param data - User ID and optional expiry.
   * @returns Void on success.
   */
  grantAccess(id: string, data: GrantAccessRequest): Promise<ApiResponse<void>>;

  /**
   * Revoke a user's access to a program.
   * @param id - Program UUID.
   * @param userId - UUID of the user to revoke.
   * @returns Void on success.
   */
  revokeAccess(id: string, userId: string): Promise<ApiResponse<void>>;

  /**
   * Check if the current user is eligible to submit reports to this program.
   * @param id - Program UUID.
   * @returns Eligibility status and reasons if not eligible.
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
 */
export interface IReportService {
  /**
   * Submit a new vulnerability report.
   * @param data - Report submission data.
   * @returns The created report details.
   * @throws {UnauthorizedException} If user lacks permission to submit to the target.
   */
  submitReport(data: SubmitReportRequest): Promise<ApiResponse<ReportDetail>>;

  /**
   * List reports with filters.
   * @param params - Pagination and filter parameters.
   * @returns Paginated list of report summaries.
   */
  listReports(
    params: ListReportsParams,
  ): Promise<ApiResponse<{ reports: ReportSummary[]; total: number }>>;

  /**
   * Get detailed report information.
   * @param id - Report UUID.
   * @returns Report details.
   * @throws {NotFoundException} If report does not exist.
   */
  getReport(id: string): Promise<ApiResponse<ReportDetail>>;

  /**
   * Update a report (only allowed for reporter before triage, or admins).
   * @param id - Report UUID.
   * @param data - Fields to update.
   * @returns Updated report details.
   */
  updateReport(
    id: string,
    data: UpdateReportRequest,
  ): Promise<ApiResponse<ReportDetail>>;

  /**
   * Triage a report (change status, assign, add internal notes).
   * @param id - Report UUID.
   * @param data - Triage decision and notes.
   * @returns Updated report.
   */
  triageReport(
    id: string,
    data: TriageReportRequest,
  ): Promise<ApiResponse<ReportDetail>>;

  /**
   * Accept a report and optionally set a bounty amount.
   * @param id - Report UUID.
   * @param data - Bounty amount and notes.
   * @returns Updated report and created bounty.
   */
  acceptReport(
    id: string,
    data: AcceptReportRequest,
  ): Promise<ApiResponse<{ report: ReportDetail; bounty: BountyDetail }>>;

  /**
   * Reject a report.
   * @param id - Report UUID.
   * @param data - Rejection reason and details.
   * @returns Updated report.
   */
  rejectReport(
    id: string,
    data: RejectReportRequest,
  ): Promise<ApiResponse<ReportDetail>>;

  /**
   * Mark a report as duplicate of another.
   * @param id - Report UUID.
   * @param data - Original report ID and reason.
   * @returns Updated report.
   */
  markDuplicate(
    id: string,
    data: MarkDuplicateRequest,
  ): Promise<ApiResponse<ReportDetail>>;

  /**
   * Resolve a report (after fix is verified).
   * @param id - Report UUID.
   * @param data - Resolution notes.
   * @returns Updated report.
   */
  resolveReport(
    id: string,
    data: ResolveReportRequest,
  ): Promise<ApiResponse<ReportDetail>>;

  /**
   * Close a report (final state).
   * @param id - Report UUID.
   * @param data - Close reason and notes.
   * @returns Updated report.
   */
  closeReport(
    id: string,
    data: CloseReportRequest,
  ): Promise<ApiResponse<ReportDetail>>;

  /**
   * Add a comment to a report.
   * @param id - Report UUID.
   * @param data - Comment content and type.
   * @returns The created comment.
   */
  addComment(
    id: string,
    data: AddCommentRequest,
  ): Promise<ApiResponse<ReportComment>>;

  /**
   * Edit an existing comment.
   * @param reportId - Report UUID.
   * @param commentId - Comment UUID.
   * @param data - New content.
   * @returns Updated comment.
   */
  editComment(
    reportId: string,
    commentId: string,
    data: EditCommentRequest,
  ): Promise<ApiResponse<ReportComment>>;

  /**
   * Delete a comment.
   * @param reportId - Report UUID.
   * @param commentId - Comment UUID.
   * @returns Void on success.
   */
  deleteComment(
    reportId: string,
    commentId: string,
  ): Promise<ApiResponse<void>>;

  /**
   * Upload an attachment to a report.
   * @param id - Report UUID.
   * @param file - File to upload.
   * @param description - Optional description.
   * @returns Uploaded attachment metadata.
   */
  uploadAttachment(
    id: string,
    file: File,
    description?: string,
  ): Promise<ApiResponse<ReportAttachment>>;

  /**
   * Delete an attachment.
   * @param reportId - Report UUID.
   * @param attachmentId - Attachment UUID.
   * @returns Void on success.
   */
  deleteAttachment(
    reportId: string,
    attachmentId: string,
  ): Promise<ApiResponse<void>>;

  /**
   * Assign a report to a user.
   * @param id - Report UUID.
   * @param data - User ID to assign.
   * @returns Updated report.
   */
  assignReport(
    id: string,
    data: AssignReportRequest,
  ): Promise<ApiResponse<ReportDetail>>;

  /**
   * Get activity timeline for a report.
   * @param id - Report UUID.
   * @returns List of activity items.
   */
  getReportActivity(id: string): Promise<ApiResponse<ReportActivityItem[]>>;

  /**
   * Flag that the report contains Yemeni‑regulated data.
   * @param id - Report UUID.
   * @param data - Types of Yemeni data present.
   * @returns Updated report.
   */
  flagYemeniData(
    id: string,
    data: FlagYemeniDataRequest,
  ): Promise<ApiResponse<ReportDetail>>;

  /**
   * Approve the Yemeni compliance of a report (for compliance officers).
   * @param id - Report UUID.
   * @param data - Optional notes.
   * @returns Updated report.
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
 */
export interface IBountyService {
  /**
   * List bounties with filters.
   * @param params - Pagination and filter parameters.
   * @returns Paginated list of bounty summaries.
   */
  listBounties(
    params: ListBountiesParams,
  ): Promise<ApiResponse<{ bounties: BountySummary[]; total: number }>>;

  /**
   * Get detailed bounty information.
   * @param id - Bounty UUID.
   * @returns Bounty details.
   */
  getBounty(id: string): Promise<ApiResponse<BountyDetail>>;

  /**
   * Approve a pending bounty (set amount, trigger compliance).
   * @param id - Bounty UUID.
   * @param data - Approved amount and notes.
   * @returns Updated bounty.
   */
  approveBounty(
    id: string,
    data: ApproveBountyRequest,
  ): Promise<ApiResponse<BountyDetail>>;

  /**
   * Reject a bounty.
   * @param id - Bounty UUID.
   * @param data - Rejection reason.
   * @returns Updated bounty.
   */
  rejectBounty(
    id: string,
    data: RejectBountyRequest,
  ): Promise<ApiResponse<BountyDetail>>;

  /**
   * Initiate a payment for a bounty.
   * @param id - Bounty UUID.
   * @param data - Payment method and details.
   * @returns Created payment transaction.
   */
  initiatePayment(
    id: string,
    data: InitiatePaymentRequest,
  ): Promise<ApiResponse<PaymentTransaction>>;

  /**
   * Get payment history for a bounty.
   * @param id - Bounty UUID.
   * @returns List of payment transactions.
   */
  getPaymentHistory(id: string): Promise<ApiResponse<PaymentTransaction[]>>;

  /**
   * Confirm a payment (after successful processing).
   * @param bountyId - Bounty UUID.
   * @param paymentId - Payment transaction UUID.
   * @param data - Confirmation reference.
   * @returns Updated bounty.
   */
  confirmPayment(
    bountyId: string,
    paymentId: string,
    data: ConfirmPaymentRequest,
  ): Promise<ApiResponse<BountyDetail>>;

  /**
   * Mark a payment as failed.
   * @param bountyId - Bounty UUID.
   * @param paymentId - Payment transaction UUID.
   * @param data - Failure reason.
   * @returns Updated payment transaction.
   */
  failPayment(
    bountyId: string,
    paymentId: string,
    data: { reason: string },
  ): Promise<ApiResponse<PaymentTransaction>>;

  /**
   * Get global bounty statistics.
   * @param params - Optional date range.
   * @returns Global stats.
   */
  getGlobalBountyStats(params?: {
    from?: string;
    to?: string;
  }): Promise<ApiResponse<GlobalBountyStats>>;

  /**
   * Get Yemeni compliance status for a bounty.
   * @param bountyId - Bounty UUID.
   * @returns Compliance details.
   */
  getYemeniCompliance(
    bountyId: string,
  ): Promise<ApiResponse<YemeniBountyCompliance>>;

  /**
   * Approve Yemeni compliance for a bounty (by compliance officer).
   * @param bountyId - Bounty UUID.
   * @param data - Optional notes.
   * @returns Updated bounty.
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
 */
export interface IYemeniComplianceService {
  /**
   * List researchers pending verification.
   * @param params - Pagination parameters.
   * @returns Paginated list of users pending verification.
   */
  listPendingResearchers(
    params: PaginationParams,
  ): Promise<ApiResponse<{ items: UserProfile[]; total: number }>>;

  /**
   * Get detailed compliance information for a researcher.
   * @param userId - User UUID.
   * @returns Compliance details (academic, banking, ID).
   */
  getResearcherCompliance(
    userId: string,
  ): Promise<ApiResponse<YemeniComplianceDetail>>;

  /**
   * Verify a user's academic affiliation.
   * @param userId - User UUID.
   * @param data - Academic verification data.
   * @returns Void on success.
   */
  verifyAcademic(
    userId: string,
    data: VerifyAcademicRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * Verify a user's banking details (Yemeni bank account).
   * @param userId - User UUID.
   * @param data - Banking verification data.
   * @returns Void on success.
   */
  verifyBanking(
    userId: string,
    data: VerifyBankingRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * Verify a user's national ID.
   * @param userId - User UUID.
   * @param data - National ID verification data.
   * @returns Void on success.
   */
  verifyNationalId(
    userId: string,
    data: VerifyNationalIdRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * Approve a researcher after all verifications are complete.
   * @param userId - User UUID.
   * @param data - Approval level and notes.
   * @returns Void on success.
   */
  approveResearcher(
    userId: string,
    data: ApproveResearcherRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * List bounties pending Yemeni compliance approval.
   * @param params - Pagination parameters.
   * @returns Paginated list of bounty summaries.
   */
  listPendingBounties(
    params: PaginationParams,
  ): Promise<ApiResponse<{ items: BountySummary[]; total: number }>>;

  /**
   * Approve a bounty's compliance with Yemeni regulations.
   * @param bountyId - Bounty UUID.
   * @param data - Optional notes.
   * @returns Void on success.
   */
  approveBountyCompliance(
    bountyId: string,
    data: ApproveBountyComplianceRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * Reject a bounty's compliance.
   * @param bountyId - Bounty UUID.
   * @param data - Rejection reason and notes.
   * @returns Void on success.
   */
  rejectBountyCompliance(
    bountyId: string,
    data: RejectBountyComplianceRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * List reports flagged as containing Yemeni data.
   * @param params - Pagination parameters.
   * @returns Paginated list of report summaries.
   */
  listFlaggedReports(
    params: PaginationParams,
  ): Promise<ApiResponse<{ items: ReportSummary[]; total: number }>>;

  /**
   * Review a flagged report and decide on compliance action.
   * @param reportId - Report UUID.
   * @param data - Review decision.
   * @returns Void on success.
   */
  reviewReport(
    reportId: string,
    data: ReviewReportRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * Generate a regulatory report for Yemeni authorities.
   * @param data - Report type, period, and format.
   * @returns Job information and download URL.
   */
  generateRegulatoryReport(
    data: GenerateRegulatoryReportRequest,
  ): Promise<ApiResponse<{ reportId: string; downloadUrl: string }>>;

  /**
   * List previously generated regulatory reports.
   * @param params - Pagination and optional filters.
   * @returns Paginated list of report summaries.
   */
  listRegulatoryReports(
    params: PaginationParams & { type?: string; year?: number },
  ): Promise<ApiResponse<{ items: RegulatoryReportSummary[]; total: number }>>;

  /**
   * Download a regulatory report.
   * @param id - Report UUID.
   * @returns Temporary download URL.
   */
  downloadRegulatoryReport(id: string): Promise<ApiResponse<{ url: string }>>;

  /**
   * Get Yemeni holidays for a given year.
   * @param year - Optional year (defaults to current year).
   * @returns List of Yemeni holidays.
   */
  getHolidays(year?: number): Promise<ApiResponse<YemeniHoliday[]>>;

  /**
   * Add a new Yemeni holiday (admin only).
   * @param data - Holiday details.
   * @returns The created holiday.
   */
  addHoliday(data: AddHolidayRequest): Promise<ApiResponse<YemeniHoliday>>;

  /**
   * Get list of Yemeni banks.
   * @returns List of banks.
   */
  getBanks(): Promise<ApiResponse<YemeniBank[]>>;

  /**
   * Get list of Yemeni universities.
   * @param params - Optional filters (governorate, type).
   * @returns List of universities.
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
 */
export interface IAdminService {
  /**
   * List all users (including deleted, with optional filters).
   * @param params - Extended pagination and filter parameters.
   * @returns Paginated list of detailed user records.
   */
  listAllUsers(
    params: ListUsersParams & { includeDeleted?: boolean },
  ): Promise<ApiResponse<{ users: UserDetail[]; total: number }>>;

  /**
   * Get detailed user information (admin view).
   * @param id - User UUID.
   * @returns User details including sensitive fields.
   */
  getUser(id: string): Promise<ApiResponse<UserDetail>>;

  /**
   * Update a user's account status, roles, or security settings.
   * @param id - User UUID.
   * @param data - Update data.
   * @returns Updated user details.
   */
  updateUser(
    id: string,
    data: AdminUpdateUserRequest,
  ): Promise<ApiResponse<UserDetail>>;

  /**
   * Suspend a user account.
   * @param id - User UUID.
   * @param data - Reason and optional duration.
   * @returns Void on success.
   */
  suspendUser(id: string, data: SuspendUserRequest): Promise<ApiResponse<void>>;

  /**
   * Reactivate a suspended user.
   * @param id - User UUID.
   * @param data - Optional reason.
   * @returns Void on success.
   */
  reactivateUser(
    id: string,
    data: ReactivateUserRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * Soft‑delete a user account.
   * @param id - User UUID.
   * @param data - Reason.
   * @returns Void on success.
   */
  deleteUser(id: string, data: DeleteUserRequest): Promise<ApiResponse<void>>;

  /**
   * List all institutions (including pending verification).
   * @param params - Extended pagination and filter parameters.
   * @returns Paginated list of detailed institution records.
   */
  listAllInstitutions(
    params: ListInstitutionsParams & { includePending?: boolean },
  ): Promise<ApiResponse<{ institutions: InstitutionDetail[]; total: number }>>;

  /**
   * Verify or reject an institution.
   * @param id - Institution UUID.
   * @param data - Verification status and notes.
   * @returns Updated institution details.
   */
  verifyInstitution(
    id: string,
    data: VerifyInstitutionRequest,
  ): Promise<ApiResponse<InstitutionDetail>>;

  /**
   * List all reports (admin view).
   * @param params - Pagination and filter parameters.
   * @returns Paginated list of detailed report records.
   */
  listAllReports(
    params: ListReportsParams,
  ): Promise<ApiResponse<{ reports: ReportDetail[]; total: number }>>;

  /**
   * Get system‑wide statistics.
   * @param period - Time period for aggregation.
   * @returns System stats.
   */
  getSystemStats(
    period?: 'day' | 'week' | 'month' | 'year',
  ): Promise<ApiResponse<SystemStats>>;

  /**
   * Get audit logs with filters.
   * @param params - Filter and pagination parameters.
   * @returns Paginated list of audit log entries.
   */
  getAuditLogs(
    params: ListAuditLogsParams,
  ): Promise<ApiResponse<{ logs: AuditLogEntry[]; total: number }>>;

  /**
   * Update a system configuration value.
   * @param data - Configuration key and new value.
   * @returns Void on success.
   */
  updateConfig(data: UpdateConfigRequest): Promise<ApiResponse<void>>;

  /**
   * Get all system configurations.
   * @returns System configuration object.
   */
  getConfig(): Promise<ApiResponse<SystemConfig>>;

  getConfigByGroup(group: string): Promise<ApiResponse<Record<string, any>>>;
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
 */
export interface IMessagingService {
  /**
   * Send a direct message to another user.
   * @param data - Message content and recipient.
   * @returns The sent message.
   */
  sendMessage(data: SendMessageRequest): Promise<ApiResponse<Message>>;

  /**
   * List conversations for the current user.
   * @param params - Pagination parameters.
   * @returns Paginated list of conversations.
   */
  listConversations(
    params: PaginationParams,
  ): Promise<ApiResponse<{ conversations: Conversation[]; total: number }>>;

  /**
   * Get the message history with a specific user.
   * @param otherUserId - UUID of the other user.
   * @param params - Pagination parameters.
   * @returns Paginated list of messages and the other user's profile.
   */
  getConversation(
    otherUserId: string,
    params: PaginationParams,
  ): Promise<
    ApiResponse<{ messages: Message[]; otherUser: UserProfile; total: number }>
  >;

  /**
   * Mark a specific message as read.
   * @param messageId - Message UUID.
   * @returns Void on success.
   */
  markAsRead(messageId: string): Promise<ApiResponse<void>>;

  /**
   * Mark all messages in a conversation as read.
   * @param otherUserId - UUID of the other user.
   * @returns Void on success.
   */
  markConversationAsRead(otherUserId: string): Promise<ApiResponse<void>>;

  /**
   * Delete a message (soft delete).
   * @param messageId - Message UUID.
   * @returns Void on success.
   */
  deleteMessage(messageId: string): Promise<ApiResponse<void>>;

  /**
   * Get unread message count.
   * @returns Total unread count and per‑user counts.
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
 */
export interface IDisputeService {
  /**
   * Create a new dispute.
   * @param data - Dispute details.
   * @returns The created dispute.
   */
  createDispute(data: CreateDisputeRequest): Promise<ApiResponse<Dispute>>;

  /**
   * List disputes with filters.
   * @param params - Pagination and filter parameters.
   * @returns Paginated list of disputes.
   */
  listDisputes(
    params: ListDisputesParams,
  ): Promise<ApiResponse<{ disputes: Dispute[]; total: number }>>;

  /**
   * Get detailed dispute information.
   * @param id - Dispute UUID.
   * @returns Dispute details including messages and evidence.
   */
  getDispute(id: string): Promise<ApiResponse<DisputeDetail>>;

  /**
   * Respond to a dispute with a message.
   * @param id - Dispute UUID.
   * @param data - Message content.
   * @returns Updated dispute.
   */
  respondToDispute(
    id: string,
    data: RespondToDisputeRequest,
  ): Promise<ApiResponse<Dispute>>;

  /**
   * Escalate a dispute to higher authority.
   * @param id - Dispute UUID.
   * @param data - Reason for escalation.
   * @returns Updated dispute.
   */
  escalateDispute(
    id: string,
    data: EscalateDisputeRequest,
  ): Promise<ApiResponse<Dispute>>;

  /**
   * Resolve a dispute (admin only).
   * @param id - Dispute UUID.
   * @param data - Resolution outcome and notes.
   * @returns Updated dispute.
   */
  resolveDispute(
    id: string,
    data: ResolveDisputeRequest,
  ): Promise<ApiResponse<Dispute>>;

  /**
   * Get timeline events for a dispute.
   * @param id - Dispute UUID.
   * @returns List of events.
   */
  getDisputeTimeline(id: string): Promise<ApiResponse<DisputeEvent[]>>;

  /**
   * Upload evidence for a dispute.
   * @param id - Dispute UUID.
   * @param file - File to upload.
   * @param description - Optional description.
   * @returns Uploaded evidence metadata.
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
 */
export interface ICollaborationService {
  /**
   * Invite another user to collaborate on a report.
   * @param reportId - Report UUID.
   * @param data - User ID and role.
   * @returns Void on success.
   */
  inviteCollaborator(
    reportId: string,
    data: InviteCollaboratorRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * Accept a collaboration invitation.
   * @param reportId - Report UUID.
   * @param invitationId - Invitation UUID.
   * @returns Void on success.
   */
  acceptInvitation(
    reportId: string,
    invitationId: string,
  ): Promise<ApiResponse<void>>;

  /**
   * Decline a collaboration invitation.
   * @param reportId - Report UUID.
   * @param invitationId - Invitation UUID.
   * @returns Void on success.
   */
  declineInvitation(
    reportId: string,
    invitationId: string,
  ): Promise<ApiResponse<void>>;

  /**
   * List collaborators on a report.
   * @param reportId - Report UUID.
   * @returns List of collaborators.
   */
  listCollaborators(reportId: string): Promise<ApiResponse<Collaborator[]>>;

  /**
   * Update a collaborator's role.
   * @param reportId - Report UUID.
   * @param userId - UUID of the collaborator.
   * @param data - New role.
   * @returns Void on success.
   */
  updateCollaboratorRole(
    reportId: string,
    userId: string,
    data: UpdateCollaboratorRoleRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * Remove a collaborator from a report.
   * @param reportId - Report UUID.
   * @param userId - UUID of the collaborator.
   * @returns Void on success.
   */
  removeCollaborator(
    reportId: string,
    userId: string,
  ): Promise<ApiResponse<void>>;

  /**
   * List all reports a user is collaborating on.
   * @param userId - User UUID.
   * @param params - Pagination parameters.
   * @returns Paginated list of report summaries.
   */
  listCollaborations(
    userId: string,
    params: PaginationParams,
  ): Promise<ApiResponse<{ reports: ReportSummary[]; total: number }>>;

  /**
   * Leave a collaborative report (remove self).
   * @param reportId - Report UUID.
   * @returns Void on success.
   */
  leaveReport(reportId: string): Promise<ApiResponse<void>>;
}

// ============================================================================
// GAMIFICATION SERVICE INTERFACE
// ============================================================================

/**
 * Service for leaderboards, badges, achievements, and reputation.
 */
export interface IGamificationService {
  /**
   * Get the global researcher leaderboard.
   * @param params - Period, category, pagination.
   * @returns List of leaderboard entries.
   */
  getLeaderboard(
    params: LeaderboardParams,
  ): Promise<ApiResponse<LeaderboardEntry[]>>;

  /**
   * Get the Yemeni‑only researcher leaderboard.
   * @param params - Period, category, pagination.
   * @returns List of Yemeni researcher leaderboard entries.
   */
  getYemeniLeaderboard(
    params: LeaderboardParams,
  ): Promise<ApiResponse<LeaderboardEntry[]>>;

  /**
   * Get the institution leaderboard.
   * @param params - Period, pagination.
   * @returns List of institution leaderboard entries.
   */
  getInstitutionLeaderboard(
    params: LeaderboardParams,
  ): Promise<ApiResponse<InstitutionLeaderboardEntry[]>>;

  /**
   * Get badges earned by the current user.
   * @returns List of user badges.
   */
  getMyBadges(): Promise<ApiResponse<UserBadge[]>>;

  /**
   * Get badges earned by another user.
   * @param userId - User UUID.
   * @returns List of user badges.
   */
  getUserBadges(userId: string): Promise<ApiResponse<UserBadge[]>>;

  /**
   * List all available badge definitions.
   * @returns List of badge definitions.
   */
  listBadges(): Promise<ApiResponse<BadgeDefinition[]>>;

  /**
   * Get achievement progress for the current user.
   * @returns List of achievements with progress.
   */
  getAchievementProgress(): Promise<ApiResponse<AchievementProgress[]>>;

  /**
   * Get level information for the current user.
   * @returns Level details (current level, XP, next level).
   */
  getLevelInfo(): Promise<ApiResponse<LevelInfo>>;

  /**
   * Get reputation history over time.
   * @param period - Aggregation period (week, month, year).
   * @returns List of historical points.
   */
  getReputationHistory(
    period?: 'week' | 'month' | 'year',
  ): Promise<ApiResponse<ReputationHistoryPoint[]>>;

  /**
   * Get streak information for the current user.
   * @returns Submission and comment streaks.
   */
  getStreaks(): Promise<ApiResponse<StreakInfo>>;
}

// ============================================================================
// INTEGRATION SERVICE INTERFACE
// ============================================================================

/**
 * Service for managing webhooks, API keys, and OAuth clients.
 */
export interface IIntegrationService {
  /**
   * Create a new webhook.
   * @param data - Webhook configuration.
   * @returns The created webhook.
   */
  createWebhook(data: CreateWebhookRequest): Promise<ApiResponse<Webhook>>;

  /**
   * List webhooks owned by the institution/user.
   * @param params - Pagination parameters.
   * @returns Paginated list of webhooks.
   */
  listWebhooks(
    params: PaginationParams,
  ): Promise<ApiResponse<{ webhooks: Webhook[]; total: number }>>;

  /**
   * Get detailed webhook information.
   * @param id - Webhook UUID.
   * @returns Webhook details including secret and delivery history.
   */
  getWebhook(id: string): Promise<ApiResponse<WebhookDetail>>;

  /**
   * Update a webhook.
   * @param id - Webhook UUID.
   * @param data - Updated fields.
   * @returns Updated webhook.
   */
  updateWebhook(
    id: string,
    data: UpdateWebhookRequest,
  ): Promise<ApiResponse<Webhook>>;

  /**
   * Delete a webhook.
   * @param id - Webhook UUID.
   * @returns Void on success.
   */
  deleteWebhook(id: string): Promise<ApiResponse<void>>;

  /**
   * Test a webhook by sending a sample payload.
   * @param id - Webhook UUID.
   * @returns Test result.
   */
  testWebhook(
    id: string,
  ): Promise<ApiResponse<{ success: boolean; response?: any }>>;

  /**
   * List delivery attempts for a webhook.
   * @param id - Webhook UUID.
   * @param params - Pagination parameters.
   * @returns Paginated list of deliveries.
   */
  listWebhookDeliveries(
    id: string,
    params: PaginationParams,
  ): Promise<ApiResponse<{ deliveries: WebhookDelivery[]; total: number }>>;

  /**
   * Create a new API key.
   * @param data - API key configuration.
   * @returns The created API key (including the plain key – must be shown once).
   */
  createApiKey(data: CreateApiKeyRequest): Promise<ApiResponse<ApiKey>>;

  /**
   * List all API keys for the authenticated entity.
   * @returns List of API keys (without secret).
   */
  listApiKeys(): Promise<ApiResponse<ApiKey[]>>;

  /**
   * Revoke an API key.
   * @param id - API key UUID.
   * @returns Void on success.
   */
  revokeApiKey(id: string): Promise<ApiResponse<void>>;

  /**
   * Register a new OAuth client.
   * @param data - Client details.
   * @returns The created client (including client secret).
   */
  registerOAuthClient(
    data: RegisterOAuthClientRequest,
  ): Promise<ApiResponse<OAuthClient>>;

  /**
   * List OAuth clients.
   * @returns List of clients.
   */
  listOAuthClients(): Promise<ApiResponse<OAuthClient[]>>;

  /**
   * Update an OAuth client.
   * @param id - Client UUID.
   * @param data - Updated fields.
   * @returns Updated client.
   */
  updateOAuthClient(
    id: string,
    data: UpdateOAuthClientRequest,
  ): Promise<ApiResponse<OAuthClient>>;

  /**
   * Delete an OAuth client.
   * @param id - Client UUID.
   * @returns Void on success.
   */
  deleteOAuthClient(id: string): Promise<ApiResponse<void>>;

  /**
   * Get available webhook event types.
   * @returns List of event type definitions.
   */
  getEventTypes(): Promise<ApiResponse<EventTypeDefinition[]>>;
}

// ============================================================================
// SUPPORT SERVICE INTERFACE
// ============================================================================

/**
 * Service for customer support tickets and FAQ.
 */
export interface ISupportService {
  /**
   * Create a new support ticket.
   * @param data - Ticket details.
   * @returns The created ticket.
   */
  createTicket(data: CreateTicketRequest): Promise<ApiResponse<Ticket>>;

  /**
   * List tickets (for user or admin).
   * @param params - Pagination and optional status filters.
   * @returns Paginated list of tickets.
   */
  listTickets(
    params: PaginationParams & { status?: string[] },
  ): Promise<ApiResponse<{ tickets: Ticket[]; total: number }>>;

  /**
   * Get detailed ticket information.
   * @param id - Ticket UUID.
   * @returns Ticket details including messages.
   */
  getTicket(id: string): Promise<ApiResponse<TicketDetail>>;

  /**
   * Reply to a ticket.
   * @param id - Ticket UUID.
   * @param data - Reply content.
   * @returns The created message.
   */
  replyToTicket(
    id: string,
    data: ReplyToTicketRequest,
  ): Promise<ApiResponse<TicketMessage>>;

  /**
   * Update the status of a ticket.
   * @param id - Ticket UUID.
   * @param data - New status and optional reason.
   * @returns Updated ticket.
   */
  updateTicketStatus(
    id: string,
    data: UpdateTicketStatusRequest,
  ): Promise<ApiResponse<Ticket>>;

  /**
   * Assign a ticket to a support agent.
   * @param id - Ticket UUID.
   * @param data - Agent user ID.
   * @returns Updated ticket.
   */
  assignTicket(
    id: string,
    data: AssignTicketRequest,
  ): Promise<ApiResponse<Ticket>>;

  /**
   * Get FAQ items.
   * @param category - Optional category filter.
   * @returns List of FAQ items.
   */
  getFaq(category?: string): Promise<ApiResponse<FaqItem[]>>;

  /**
   * Submit feedback (general platform feedback).
   * @param data - Feedback content.
   * @returns Void on success.
   */
  submitFeedback(data: SubmitFeedbackRequest): Promise<ApiResponse<void>>;
}

// ============================================================================
// EXPORT SERVICE INTERFACE
// ============================================================================

/**
 * Service for exporting data (reports, bounties, etc.) as files.
 */
export interface IExportService {
  /**
   * Request an export of reports based on filters.
   * @param data - Export configuration.
   * @returns The created export job.
   */
  requestReportsExport(
    data: ExportReportsRequest,
  ): Promise<ApiResponse<ExportJob>>;

  /**
   * Request an export of bounties based on filters.
   * @param data - Export configuration.
   * @returns The created export job.
   */
  requestBountiesExport(
    data: ExportBountiesRequest,
  ): Promise<ApiResponse<ExportJob>>;

  /**
   * Request an export of an institution's data.
   * @param institutionId - Institution UUID.
   * @param data - Export configuration.
   * @returns The created export job.
   */
  requestInstitutionExport(
    institutionId: string,
    data: ExportInstitutionRequest,
  ): Promise<ApiResponse<ExportJob>>;

  /**
   * List export jobs for the current user.
   * @param params - Pagination parameters.
   * @returns Paginated list of export jobs.
   */
  listExportJobs(
    params: PaginationParams,
  ): Promise<ApiResponse<{ jobs: ExportJob[]; total: number }>>;

  /**
   * Get detailed information about an export job.
   * @param id - Export job UUID.
   * @returns Job details including download URL if completed.
   */
  getExportJob(id: string): Promise<ApiResponse<ExportJobDetail>>;

  /**
   * Delete an export job and its associated file.
   * @param id - Export job UUID.
   * @returns Void on success.
   */
  deleteExportJob(id: string): Promise<ApiResponse<void>>;

  /**
   * Cancel a pending or in‑progress export job.
   * @param id - Export job UUID.
   * @returns Void on success.
   */
  cancelExportJob(id: string): Promise<ApiResponse<void>>;
}

// ============================================================================
// BULK OPERATION SERVICE INTERFACE
// ============================================================================

/**
 * Service for performing bulk operations on reports, bounties, etc.
 */
export interface IBulkOperationService {
  /**
   * Bulk update the status of multiple reports.
   * @param data - Report IDs and new status.
   * @returns The created bulk operation job.
   */
  bulkUpdateReportStatus(
    data: BulkUpdateReportStatusRequest,
  ): Promise<ApiResponse<BulkOperationJob>>;

  /**
   * Bulk assign reports to a user.
   * @param data - Report IDs and assignee.
   * @returns The created bulk operation job.
   */
  bulkAssignReports(
    data: BulkAssignReportsRequest,
  ): Promise<ApiResponse<BulkOperationJob>>;

  /**
   * Bulk approve bounties.
   * @param data - Bounty IDs and optional custom amounts.
   * @returns The created bulk operation job.
   */
  bulkApproveBounties(
    data: BulkApproveBountiesRequest,
  ): Promise<ApiResponse<BulkOperationJob>>;

  /**
   * Bulk initiate payments for bounties.
   * @param data - Bounty IDs and payment method.
   * @returns The created bulk operation job.
   */
  bulkPayBounties(
    data: BulkPayBountiesRequest,
  ): Promise<ApiResponse<BulkOperationJob>>;

  /**
   * Bulk verify Yemeni users (set verification level).
   * @param data - User IDs and verification level.
   * @returns The created bulk operation job.
   */
  bulkVerifyYemeniUsers(
    data: BulkVerifyYemeniRequest,
  ): Promise<ApiResponse<BulkOperationJob>>;

  /**
   * List bulk operation jobs.
   * @param params - Pagination parameters.
   * @returns Paginated list of jobs.
   */
  listBulkJobs(
    params: PaginationParams,
  ): Promise<ApiResponse<{ jobs: BulkOperationJob[]; total: number }>>;

  /**
   * Get detailed information about a bulk operation job.
   * @param id - Job UUID.
   * @returns Job details including per‑item results.
   */
  getBulkJob(id: string): Promise<ApiResponse<BulkOperationJobDetail>>;

  /**
   * Cancel a bulk operation job.
   * @param id - Job UUID.
   * @returns Void on success.
   */
  cancelBulkJob(id: string): Promise<ApiResponse<void>>;
}

// ============================================================================
// REPORT DRAFT SERVICE INTERFACE
// ============================================================================

/**
 * Service for managing draft reports (before submission).
 */
export interface IReportDraftService {
  /**
   * Create a new draft report.
   * @param data - Draft fields.
   * @returns The created draft.
   */
  createDraft(data: CreateDraftRequest): Promise<ApiResponse<ReportDraft>>;

  /**
   * List drafts for the current user.
   * @param params - Pagination parameters.
   * @returns Paginated list of drafts.
   */
  listDrafts(
    params: PaginationParams,
  ): Promise<ApiResponse<{ drafts: ReportDraft[]; total: number }>>;

  /**
   * Get a specific draft.
   * @param id - Draft UUID.
   * @returns Draft details.
   */
  getDraft(id: string): Promise<ApiResponse<ReportDraft>>;

  /**
   * Update a draft.
   * @param id - Draft UUID.
   * @param data - Fields to update.
   * @returns Updated draft.
   */
  updateDraft(
    id: string,
    data: UpdateDraftRequest,
  ): Promise<ApiResponse<ReportDraft>>;

  /**
   * Delete a draft.
   * @param id - Draft UUID.
   * @returns Void on success.
   */
  deleteDraft(id: string): Promise<ApiResponse<void>>;

  /**
   * Submit a draft as a final report.
   * @param id - Draft UUID.
   * @returns The created report.
   */
  submitDraft(id: string): Promise<ApiResponse<ReportDetail>>;

  /**
   * Duplicate an existing draft.
   * @param id - Draft UUID.
   * @returns The new draft copy.
   */
  duplicateDraft(id: string): Promise<ApiResponse<ReportDraft>>;
}

// ============================================================================
// ANALYTICS SERVICE INTERFACE
// ============================================================================

/**
 * Service for platform analytics and custom queries.
 */
export interface IAnalyticsService {
  /**
   * Get trend data for reports over time.
   * @param params - Time range and interval.
   * @returns Time‑series data.
   */
  getReportTrends(
    params: AnalyticsTimeParams,
  ): Promise<ApiResponse<TimeSeriesData[]>>;

  /**
   * Get trend data for bounties over time.
   * @param params - Time range and interval.
   * @returns Time‑series data.
   */
  getBountyTrends(
    params: AnalyticsTimeParams,
  ): Promise<ApiResponse<TimeSeriesData[]>>;

  /**
   * Get report counts by severity.
   * @param params - Filters (institution, program, date range).
   * @returns List of category counts.
   */
  getReportsBySeverity(
    params: AnalyticsFilterParams,
  ): Promise<ApiResponse<CategoryCount[]>>;

  /**
   * Get report counts by vulnerability type.
   * @param params - Filters.
   * @returns List of category counts.
   */
  getReportsByType(
    params: AnalyticsFilterParams,
  ): Promise<ApiResponse<CategoryCount[]>>;

  /**
   * Get bounty statistics grouped by institution.
   * @param params - Filters.
   * @returns List of institution bounty stats.
   */
  getBountiesByInstitution(
    params: AnalyticsFilterParams,
  ): Promise<ApiResponse<InstitutionBountyStats[]>>;

  /**
   * Get active user counts over time.
   * @param params - Time range and interval.
   * @returns Time‑series data.
   */
  getActiveUsers(
    params: AnalyticsTimeParams,
  ): Promise<ApiResponse<TimeSeriesData[]>>;

  /**
   * Get Yemeni compliance statistics.
   * @returns Compliance stats.
   */
  getYemeniComplianceStats(): Promise<ApiResponse<YemeniComplianceStats>>;

  /**
   * Get performance metrics for a specific institution.
   * @param institutionId - Institution UUID.
   * @param period - Time period (e.g., '2024-Q1').
   * @returns Performance metrics.
   */
  getInstitutionPerformance(
    institutionId: string,
    period?: string,
  ): Promise<ApiResponse<InstitutionPerformance>>;

  /**
   * Get performance metrics for a specific researcher.
   * @param userId - User UUID.
   * @param period - Time period.
   * @returns Performance metrics.
   */
  getResearcherPerformance(
    userId: string,
    period?: string,
  ): Promise<ApiResponse<ResearcherPerformance>>;

  /**
   * Run a custom SQL query (admin only).
   * @param data - SQL and parameters.
   * @returns Query results.
   */
  runCustomQuery(data: CustomQueryRequest): Promise<ApiResponse<any>>;
}

// ============================================================================
// TRUST & SAFETY SERVICE INTERFACE
// ============================================================================

/**
 * Service for handling abuse reports, moderation, and content policy.
 */
export interface ITrustSafetyService {
  /**
   * Report an abusive entity (user, report, comment, etc.).
   * @param data - Report details.
   * @returns Void on success.
   */
  reportAbuse(data: ReportAbuseRequest): Promise<ApiResponse<void>>;

  /**
   * Get the moderation queue (reported items pending review).
   * @param params - Pagination and optional type filters.
   * @returns Paginated list of moderation items.
   */
  getModerationQueue(
    params: PaginationParams & { type?: string[] },
  ): Promise<ApiResponse<{ items: ModerationItem[]; total: number }>>;

  /**
   * Review a reported item and take action.
   * @param id - Moderation item UUID.
   * @param data - Review decision.
   * @returns Void on success.
   */
  reviewReportedItem(
    id: string,
    data: ReviewModerationRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * Take a moderation action (warn, suspend, ban) on a user.
   * @param id - User UUID.
   * @param data - Action details.
   * @returns Void on success.
   */
  takeModerationAction(
    id: string,
    data: ModerationActionRequest,
  ): Promise<ApiResponse<void>>;

  /**
   * Get list of users blocked by the current user.
   * @returns List of blocked user profiles.
   */
  getBlockedUsers(): Promise<ApiResponse<UserProfile[]>>;

  /**
   * Block another user.
   * @param userId - UUID of user to block.
   * @returns Void on success.
   */
  blockUser(userId: string): Promise<ApiResponse<void>>;

  /**
   * Unblock a previously blocked user.
   * @param userId - UUID of user to unblock.
   * @returns Void on success.
   */
  unblockUser(userId: string): Promise<ApiResponse<void>>;

  /**
   * Get the platform's content policy.
   * @returns Content policy document.
   */
  getContentPolicy(): Promise<ApiResponse<ContentPolicy>>;
}

// ============================================================================
// UTILITY SERVICE INTERFACE
// ============================================================================

/**
 * Service for miscellaneous utility endpoints (health, versions, reference data).
 */
export interface IUtilityService {
  /**
   * Health check endpoint.
   * @returns Status and timestamp.
   */
  healthCheck(): Promise<ApiResponse<{ status: string; timestamp: string }>>;

  /**
   * Get API and schema versions.
   * @returns Version information.
   */
  getVersions(): Promise<ApiResponse<{ api: string; schema: string }>>;

  /**
   * Get list of countries.
   * @returns List of country objects.
   */
  getCountries(): Promise<ApiResponse<Country[]>>;

  /**
   * Get list of Yemeni governorates.
   * @returns List of governorates with cities.
   */
  getGovernorates(): Promise<ApiResponse<Governorate[]>>;

  /**
   * Get list of supported currencies.
   * @returns List of currency objects.
   */
  getCurrencies(): Promise<ApiResponse<Currency[]>>;

  /**
   * Get CWE (Common Weakness Enumeration) list.
   * @param search - Optional search term.
   * @returns List of CWE items.
   */
  getCweList(search?: string): Promise<ApiResponse<CweItem[]>>;

  /**
   * Calculate CVSS score and severity from a vector string.
   * @param vector - CVSS vector.
   * @returns Score and severity.
   */
  calculateCvss(
    vector: string,
  ): Promise<ApiResponse<{ score: number; severity: string }>>;

  getDatabaseStatus(): Promise<
    ApiResponse<{
      connections: number;
      uptime: string;
      replicationLag?: number;
      activeQueries?: number;
    }>
  >;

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
 */
export interface IBackupService {
  /**
   * Create a new backup schedule.
   * @param data - Schedule configuration.
   * @param userId - UUID of the user creating the schedule.
   * @returns The created schedule.
   */
  createSchedule(
    data: CreateBackupScheduleRequest,
    userId: string,
  ): Promise<ApiResponse<BackupSchedule>>;

  /**
   * Update an existing backup schedule.
   * @param scheduleId - Schedule UUID.
   * @param data - Updated fields.
   * @param userId - UUID of the user updating.
   * @returns Updated schedule.
   */
  updateSchedule(
    scheduleId: string,
    data: UpdateBackupScheduleRequest,
    userId: string,
  ): Promise<ApiResponse<BackupSchedule>>;

  /**
   * Delete a backup schedule.
   * @param scheduleId - Schedule UUID.
   * @returns Void on success.
   */
  deleteSchedule(scheduleId: string): Promise<ApiResponse<void>>;

  /**
   * Get a specific backup schedule.
   * @param scheduleId - Schedule UUID.
   * @returns Schedule details.
   */
  getSchedule(scheduleId: string): Promise<ApiResponse<BackupSchedule>>;

  /**
   * List backup schedules with optional filters.
   * @param params - Pagination and filters.
   * @returns Paginated list of schedules.
   */
  listSchedules(
    params: ListBackupSchedulesParams,
  ): Promise<ApiResponse<{ schedules: BackupSchedule[]; total: number }>>;

  /**
   * Activate or deactivate a backup schedule.
   * @param scheduleId - Schedule UUID.
   * @param isActive - Desired active state.
   * @returns Updated schedule.
   */
  toggleSchedule(
    scheduleId: string,
    isActive: boolean,
  ): Promise<ApiResponse<BackupSchedule>>;

  /**
   * Trigger an immediate backup (on‑demand).
   * @param data - Backup options (schedule ID or type).
   * @param userId - UUID of the user triggering the backup.
   * @returns The created backup record.
   */
  triggerBackup(
    data: TriggerBackupRequest,
    userId: string,
  ): Promise<ApiResponse<BackupRecord>>;

  /**
   * List backup records with filters.
   * @param params - Pagination and filters.
   * @returns Paginated list of backup records.
   */
  listBackups(
    params: ListBackupRecordsParams,
  ): Promise<ApiResponse<{ backups: BackupRecord[]; total: number }>>;

  /**
   * Get a specific backup record.
   * @param backupId - Backup UUID.
   * @returns Backup record details.
   */
  getBackup(backupId: string): Promise<ApiResponse<BackupRecord>>;

  /**
   * Delete a backup record (and its stored file).
   * @param backupId - Backup UUID.
   * @returns Void on success.
   */
  deleteBackup(backupId: string): Promise<ApiResponse<void>>;

  /**
   * Verify the integrity of a backup.
   * @param backupId - Backup UUID.
   * @returns Verification result.
   */
  verifyBackup(
    backupId: string,
  ): Promise<ApiResponse<BackupVerificationResult>>;

  /**
   * Restore a backup.
   * @param data - Restore options (tables, dry run).
   * @param userId - UUID of the user performing the restore.
   * @returns Background job ID.
   */
  restoreBackup(
    data: RestoreBackupRequest,
    userId: string,
  ): Promise<ApiResponse<{ jobId: string }>>;

  /**
   * Get a temporary download URL for a backup file.
   * @param backupId - Backup UUID.
   * @returns Download URL with expiration.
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
 */
export interface ISecurityMonitoringService {
  /**
   * Create a new anomaly detection rule.
   * @param data - Rule configuration.
   * @param userId - UUID of the user creating the rule.
   * @returns The created rule.
   */
  createAnomalyRule(
    data: CreateAnomalyRuleRequest,
    userId: string,
  ): Promise<ApiResponse<AnomalyRule>>;

  /**
   * Update an existing anomaly rule.
   * @param ruleId - Rule UUID.
   * @param data - Updated fields.
   * @param userId - UUID of the user updating.
   * @returns Updated rule.
   */
  updateAnomalyRule(
    ruleId: string,
    data: UpdateAnomalyRuleRequest,
    userId: string,
  ): Promise<ApiResponse<AnomalyRule>>;

  /**
   * Delete an anomaly rule.
   * @param ruleId - Rule UUID.
   * @returns Void on success.
   */
  deleteAnomalyRule(ruleId: string): Promise<ApiResponse<void>>;

  /**
   * Get a specific anomaly rule.
   * @param ruleId - Rule UUID.
   * @returns Rule details.
   */
  getAnomalyRule(ruleId: string): Promise<ApiResponse<AnomalyRule>>;

  /**
   * List anomaly rules with optional filters.
   * @param params - Pagination and filters.
   * @returns Paginated list of rules.
   */
  listAnomalyRules(
    params: ListAnomalyRulesParams,
  ): Promise<ApiResponse<{ rules: AnomalyRule[]; total: number }>>;

  /**
   * Activate or deactivate an anomaly rule.
   * @param ruleId - Rule UUID.
   * @param isActive - Desired active state.
   * @returns Updated rule.
   */
  toggleAnomalyRule(
    ruleId: string,
    isActive: boolean,
  ): Promise<ApiResponse<AnomalyRule>>;

  /**
   * Trigger an immediate evaluation of anomaly rules.
   * @param data - Optional rule IDs to evaluate (all active if empty).
   * @returns Background job ID.
   */
  triggerAnomalyEvaluation(
    data: TriggerAnomalyEvaluationRequest,
  ): Promise<ApiResponse<{ jobId: string }>>;

  /**
   * List security events with filters.
   * @param params - Pagination and filters.
   * @returns Paginated list of security events.
   */
  listSecurityEvents(
    params: ListSecurityEventsParams,
  ): Promise<ApiResponse<{ events: SecurityEvent[]; total: number }>>;

  /**
   * Get a specific security event.
   * @param eventId - Event UUID.
   * @returns Event details.
   */
  getSecurityEvent(eventId: string): Promise<ApiResponse<SecurityEvent>>;

  /**
   * Update a security event (e.g., change status, add notes).
   * @param eventId - Event UUID.
   * @param data - Updated fields.
   * @param userId - UUID of the user updating.
   * @returns Updated event.
   */
  updateSecurityEvent(
    eventId: string,
    data: UpdateSecurityEventRequest,
    userId: string,
  ): Promise<ApiResponse<SecurityEvent>>;

  /**
   * Acknowledge a security event (mark as being investigated).
   * @param eventId - Event UUID.
   * @param data - Optional note.
   * @param userId - UUID of the user acknowledging.
   * @returns Updated event.
   */
  acknowledgeSecurityEvent(
    eventId: string,
    data: AcknowledgeSecurityEventRequest,
    userId: string,
  ): Promise<ApiResponse<SecurityEvent>>;

  /**
   * Resolve a security event.
   * @param eventId - Event UUID.
   * @param data - Resolution notes.
   * @param userId - UUID of the user resolving.
   * @returns Updated event.
   */
  resolveSecurityEvent(
    eventId: string,
    data: { resolutionNotes: string },
    userId: string,
  ): Promise<ApiResponse<SecurityEvent>>;

  /**
   * Mark a security event as false positive.
   * @param eventId - Event UUID.
   * @param reason - Reason for false positive.
   * @returns Updated event.
   */
  markAsFalsePositive(
    eventId: string,
    reason: string,
  ): Promise<ApiResponse<SecurityEvent>>;

  /**
   * Get security dashboard statistics.
   * @param period - Time period (day, week, month).
   * @returns Dashboard stats.
   */
  getSecurityDashboardStats(
    period?: 'day' | 'week' | 'month',
  ): Promise<ApiResponse<any>>;

  /**
   * Export security events to a file.
   * @param data - Export configuration.
   * @returns Export job.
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
 */
export interface IComplianceManagementService {
  /**
   * Create a new compliance record (e.g., GDPR request, audit trail).
   * @param data - Record details.
   * @param userId - UUID of the user creating the record.
   * @returns The created compliance record.
   */
  createComplianceRecord(
    data: CreateComplianceRecordRequest,
    userId: string,
  ): Promise<ApiResponse<ComplianceRecord>>;

  /**
   * Update an existing compliance record.
   * @param recordId - Record UUID.
   * @param data - Updated fields.
   * @param userId - UUID of the user updating.
   * @returns Updated record.
   */
  updateComplianceRecord(
    recordId: string,
    data: UpdateComplianceRecordRequest,
    userId: string,
  ): Promise<ApiResponse<ComplianceRecord>>;

  /**
   * Get a specific compliance record.
   * @param recordId - Record UUID.
   * @returns Record details.
   */
  getComplianceRecord(recordId: string): Promise<ApiResponse<ComplianceRecord>>;

  /**
   * List compliance records with filters.
   * @param params - Pagination and filters.
   * @returns Paginated list of records.
   */
  listComplianceRecords(
    params: ListComplianceRecordsParams,
  ): Promise<ApiResponse<{ records: ComplianceRecord[]; total: number }>>;

  /**
   * Delete a compliance record.
   * @param recordId - Record UUID.
   * @returns Void on success.
   */
  deleteComplianceRecord(recordId: string): Promise<ApiResponse<void>>;

  /**
   * Mark a compliance record as completed.
   * @param recordId - Record UUID.
   * @param data - Optional response data and notes.
   * @param userId - UUID of the user completing.
   * @returns Updated record.
   */
  completeComplianceRecord(
    recordId: string,
    data: { responseData?: any; notes?: string },
    userId: string,
  ): Promise<ApiResponse<ComplianceRecord>>;

  /**
   * Create a new data retention policy.
   * @param data - Policy configuration.
   * @param userId - UUID of the user creating.
   * @returns The created policy.
   */
  createRetentionPolicy(
    data: CreateDataRetentionPolicyRequest,
    userId: string,
  ): Promise<ApiResponse<DataRetentionPolicy>>;

  /**
   * Update a data retention policy.
   * @param policyId - Policy UUID.
   * @param data - Updated fields.
   * @param userId - UUID of the user updating.
   * @returns Updated policy.
   */
  updateRetentionPolicy(
    policyId: string,
    data: UpdateDataRetentionPolicyRequest,
    userId: string,
  ): Promise<ApiResponse<DataRetentionPolicy>>;

  /**
   * Delete a data retention policy.
   * @param policyId - Policy UUID.
   * @returns Void on success.
   */
  deleteRetentionPolicy(policyId: string): Promise<ApiResponse<void>>;

  /**
   * Get a specific data retention policy.
   * @param policyId - Policy UUID.
   * @returns Policy details.
   */
  getRetentionPolicy(
    policyId: string,
  ): Promise<ApiResponse<DataRetentionPolicy>>;

  /**
   * List data retention policies with filters.
   * @param params - Pagination and filters.
   * @returns Paginated list of policies.
   */
  listRetentionPolicies(
    params: ListDataRetentionPoliciesParams,
  ): Promise<ApiResponse<{ policies: DataRetentionPolicy[]; total: number }>>;

  /**
   * Activate or deactivate a retention policy.
   * @param policyId - Policy UUID.
   * @param isActive - Desired active state.
   * @returns Updated policy.
   */
  toggleRetentionPolicy(
    policyId: string,
    isActive: boolean,
  ): Promise<ApiResponse<DataRetentionPolicy>>;

  /**
   * Execute a retention policy immediately.
   * @param data - Execution options (dry run, batch size).
   * @param userId - UUID of the user executing.
   * @returns Background job ID and number of records affected.
   */
  executeRetentionPolicy(
    data: ExecuteRetentionPolicyRequest,
    userId: string,
  ): Promise<ApiResponse<{ jobId: string; recordsAffected: number }>>;

  /**
   * Get execution history for a retention policy.
   * @param policyId - Policy UUID.
   * @param params - Pagination parameters.
   * @returns Paginated list of executions.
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
 */
export interface IFileUploadService {
  /**
   * Initiate a file upload (get a presigned URL for direct upload).
   * @param data - File metadata.
   * @param userId - UUID of the user initiating.
   * @returns Upload session details (URL, uploadId).
   */
  initiateUpload(
    data: InitiateUploadRequest,
    userId: string,
  ): Promise<ApiResponse<InitiateUploadResponse>>;

  /**
   * Complete an upload after the file has been stored.
   * @param data - Upload completion data.
   * @param userId - UUID of the user completing.
   * @returns File metadata.
   */
  completeUpload(
    data: CompleteUploadRequest,
    userId: string,
  ): Promise<ApiResponse<FileInfo>>;

  /**
   * Get file metadata and a temporary download URL.
   * @param fileId - File UUID.
   * @param userId - UUID of the user requesting.
   * @returns File info with download URL.
   */
  getFile(fileId: string, userId: string): Promise<ApiResponse<FileInfo>>;

  /**
   * Delete a file (soft delete).
   * @param fileId - File UUID.
   * @param userId - UUID of the user deleting.
   * @returns Void on success.
   */
  deleteFile(fileId: string, userId: string): Promise<ApiResponse<void>>;

  /**
   * List files with optional filters.
   * @param params - Pagination and filters.
   * @param userId - UUID of the user listing.
   * @returns Paginated list of files.
   */
  listFiles(
    params: ListFilesParams,
    userId: string,
  ): Promise<ApiResponse<{ files: FileInfo[]; total: number }>>;

  /**
   * Trigger a virus scan on a file (or get current scan status).
   * @param fileId - File UUID.
   * @returns Scan status.
   */
  scanFile(
    fileId: string,
  ): Promise<ApiResponse<{ scanStatus: FileScanStatus }>>;

  /**
   * Get file metadata without generating a download URL.
   * @param fileId - File UUID.
   * @returns File metadata.
   */
  getFileMetadata(fileId: string): Promise<ApiResponse<FileInfo>>;
}

// ============================================================================
// NOTIFICATION SERVICE INTERFACE
// ============================================================================

/**
 * Service for sending and managing notifications across channels.
 */
export interface INotificationService {
  /**
   * Send an email notification.
   * @param data - Email details.
   * @returns The created notification message record.
   */
  sendEmail(data: SendEmailRequest): Promise<ApiResponse<NotificationMessage>>;

  /**
   * Send an SMS notification.
   * @param data - SMS details.
   * @returns The created notification message record.
   */
  sendSms(data: SendSmsRequest): Promise<ApiResponse<NotificationMessage>>;

  /**
   * Send a push notification.
   * @param data - Push notification details.
   * @returns The created notification message record.
   */
  sendPush(data: SendPushRequest): Promise<ApiResponse<NotificationMessage>>;

  /**
   * Send an in‑app notification.
   * @param data - In‑app notification details.
   * @returns The created notification message record.
   */
  sendInApp(data: SendInAppRequest): Promise<ApiResponse<NotificationMessage>>;

  /**
   * List notification messages (admin or user).
   * @param params - Pagination and filters.
   * @returns Paginated list of notification messages.
   */
  listNotifications(
    params: ListNotificationsParams,
  ): Promise<
    ApiResponse<{ notifications: NotificationMessage[]; total: number }>
  >;

  /**
   * Get a specific notification message.
   * @param id - Notification message UUID.
   * @returns Notification message details.
   */
  getNotification(id: string): Promise<ApiResponse<NotificationMessage>>;

  /**
   * Retry a failed notification.
   * @param id - Notification message UUID.
   * @returns The updated notification message.
   */
  retryNotification(id: string): Promise<ApiResponse<NotificationMessage>>;

  /**
   * Delete a notification message.
   * @param id - Notification message UUID.
   * @returns Void on success.
   */
  deleteNotification(id: string): Promise<ApiResponse<void>>;

  /**
   * List available notification templates.
   * @returns List of template names and supported channels.
   */
  listTemplates(): Promise<
    ApiResponse<Array<{ name: string; channels: NotificationChannel[] }>>
  >;

  createTemplate(
    data: CreateNotificationTemplateRequest,
  ): Promise<ApiResponse<NotificationTemplate>>;
  updateTemplate(
    templateKey: string,
    data: UpdateNotificationTemplateRequest,
  ): Promise<ApiResponse<NotificationTemplate>>;
  deleteTemplate(templateKey: string): Promise<ApiResponse<void>>;
  getTemplate(templateKey: string): Promise<ApiResponse<NotificationTemplate>>;
}

// ============================================================================
// PAYMENT GATEWAY SERVICE INTERFACE
// ============================================================================

/**
 * Service for processing payments and managing transactions.
 */
export interface IPaymentGatewayService {
  /**
   * Create a payment intent/transaction.
   * @param data - Payment details.
   * @returns Payment intent response (transaction ID, redirect URL, etc.).
   */
  createPayment(
    data: CreatePaymentRequest,
  ): Promise<ApiResponse<PaymentIntentResponse>>;

  /**
   * Confirm a payment (manual confirmation or webhook handling).
   * @param data - Confirmation details.
   * @returns The updated payment transaction.
   */
  confirmPayment(
    data: ConfirmPaymentRequest,
  ): Promise<ApiResponse<PaymentTransactionDetail>>;

  /**
   * Get details of a payment transaction.
   * @param transactionId - Transaction UUID.
   * @returns Payment transaction details.
   */
  getPayment(
    transactionId: string,
  ): Promise<ApiResponse<PaymentTransactionDetail>>;

  /**
   * Refund a payment (full or partial).
   * @param transactionId - Transaction UUID.
   * @param data - Refund amount and reason.
   * @returns Updated transaction.
   */
  refundPayment(
    transactionId: string,
    data: RefundPaymentRequest,
  ): Promise<ApiResponse<PaymentTransactionDetail>>;

  /**
   * List payment transactions with filters.
   * @param params - Pagination and filters.
   * @returns Paginated list of transactions.
   */
  listPayments(
    params: ListPaymentsParams,
  ): Promise<
    ApiResponse<{ payments: PaymentTransactionDetail[]; total: number }>
  >;

  /**
   * Handle a webhook from a payment provider.
   * @param provider - Payment provider (e.g., BANK_YEMEN).
   * @param payload - Raw webhook payload.
   * @param headers - HTTP headers.
   * @returns Void on success.
   */
  handleWebhook(
    provider: PaymentGatewayProvider,
    payload: any,
    headers: any,
  ): Promise<ApiResponse<void>>;

  /**
   * Get saved payment methods for a user.
   * @param userId - User UUID.
   * @returns List of payment methods.
   */
  getSavedPaymentMethods(userId: string): Promise<ApiResponse<PaymentMethod[]>>;

  /**
   * Delete a saved payment method.
   * @param methodId - Payment method UUID.
   * @returns Void on success.
   */
  deleteSavedPaymentMethod(methodId: string): Promise<ApiResponse<void>>;
}

// ============================================================================
// BACKGROUND JOB SERVICE INTERFACE
// ============================================================================

/**
 * Service for managing background jobs (exports, bulk operations, etc.).
 */
export interface IBackgroundJobService {
  /**
   * Enqueue a new background job.
   * @param data - Job details.
   * @returns The created job info.
   */
  enqueueJob(data: EnqueueJobRequest): Promise<ApiResponse<JobInfo>>;

  /**
   * Get job details and status.
   * @param jobId - Job UUID.
   * @returns Job information.
   */
  getJob(jobId: string): Promise<ApiResponse<JobInfo>>;

  /**
   * List jobs with filters.
   * @param params - Pagination and filters.
   * @returns Paginated list of jobs.
   */
  listJobs(
    params: ListJobsParams,
  ): Promise<ApiResponse<{ jobs: JobInfo[]; total: number }>>;

  /**
   * Cancel a pending or running job.
   * @param jobId - Job UUID.
   * @param data - Optional reason.
   * @returns Updated job info.
   */
  cancelJob(
    jobId: string,
    data: CancelJobRequest,
  ): Promise<ApiResponse<JobInfo>>;

  /**
   * Retry a failed job.
   * @param jobId - Job UUID.
   * @returns Updated job info.
   */
  retryJob(jobId: string): Promise<ApiResponse<JobInfo>>;

  /**
   * Delete a job (only if completed/failed/cancelled).
   * @param jobId - Job UUID.
   * @returns Void on success.
   */
  deleteJob(jobId: string): Promise<ApiResponse<void>>;

  /**
   * Get job statistics (counts by status, average duration, etc.).
   * @param params - Optional date range.
   * @returns Statistics object.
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
 */
export interface ISearchService {
  /**
   * Perform a full‑text search across entities.
   * @param data - Search query and options.
   * @returns Search results with aggregations.
   */
  search(data: SearchRequest): Promise<ApiResponse<SearchResponse>>;

  /**
   * Get search suggestions (autocomplete).
   * @param data - Query and filters.
   * @returns List of suggestions.
   */
  suggest(data: SuggestRequest): Promise<ApiResponse<Suggestion[]>>;

  /**
   * Index or update a specific entity in the search index.
   * @param entityType - Type of entity.
   * @param entityId - Entity UUID.
   * @returns Void on success.
   */
  indexEntity(
    entityType: SearchEntityType,
    entityId: string,
  ): Promise<ApiResponse<void>>;

  /**
   * Remove an entity from the search index.
   * @param entityType - Type of entity.
   * @param entityId - Entity UUID.
   * @returns Void on success.
   */
  removeFromIndex(
    entityType: SearchEntityType,
    entityId: string,
  ): Promise<ApiResponse<void>>;

  /**
   * Trigger a full reindex of all entities (admin only).
   * @param entities - Optional list of entity types to reindex (all if omitted).
   * @returns Background job ID.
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
 */
export interface IAuditService {
  /**
   * Log an audit event. This method is for internal use only (not exposed via API).
   * It automatically computes the hash of the entry, links it to the previous entry,
   * and stores it with an incrementing block number.
   * @param entry - Audit log entry (without id, timestamp, hash, blockNumber).
   */
  log(
    entry: Omit<
      AuditLogEntry,
      'id' | 'timestamp' | 'log_hash' | 'previous_log_hash' | 'block_number'
    >,
  ): Promise<void>;

  /**
   * List audit logs with filters (admin only).
   * @param params - Pagination and filters.
   * @returns Paginated list of audit log entries.
   */
  listLogs(
    params: ListAuditLogsParams,
  ): Promise<ApiResponse<{ logs: AuditLogEntry[]; total: number }>>;

  /**
   * Get a specific audit log entry by its ID.
   * @param id - Audit log UUID.
   * @returns Audit log entry.
   */
  getLog(id: string): Promise<ApiResponse<AuditLogEntry>>;

  /**
   * Export audit logs to a file (admin only).
   * @param data - Export configuration.
   * @returns Export job.
   */
  exportLogs(data: ExportAuditLogsRequest): Promise<ApiResponse<ExportJob>>;

  /**
   * Get audit statistics (activity summary).
   * @param params - Date range and interval.
   * @returns Statistics object.
   */
  getStats(params?: {
    fromDate?: string;
    toDate?: string;
    interval?: 'hour' | 'day' | 'week' | 'month';
  }): Promise<ApiResponse<any>>;

  /**
   * Get audit history for a specific entity.
   * @param entityType - Type of entity (e.g., 'USER').
   * @param entityId - Entity UUID.
   * @param params - Pagination parameters.
   * @returns Paginated list of audit logs for that entity.
   */
  getEntityHistory(
    entityType: AuditEntityType,
    entityId: string,
    params: PaginationParams,
  ): Promise<ApiResponse<{ logs: AuditLogEntry[]; total: number }>>;

  /**
   * Verify the integrity of the audit log hash chain over a range of blocks.
   * @param fromBlock - Starting block number (optional, defaults to 1).
   * @param toBlock - Ending block number (optional, defaults to latest).
   * @returns Verification result.
   */
  verifyChain(
    fromBlock?: number,
    toBlock?: number,
  ): Promise<ApiResponse<AuditChainVerificationResult>>;

  /**
   * Get the latest block (tip) of the audit log chain.
   * @returns Tip information: block number, hash, and timestamp.
   */
  getLatestBlock(): Promise<ApiResponse<AuditChainTip>>;

  /**
   * Retrieve a contiguous segment of the audit log chain.
   * @param fromBlock - Starting block number (inclusive).
   * @param toBlock - Ending block number (inclusive).
   * @returns Array of audit log entries in block order.
   */
  getChainSegment(
    fromBlock: number,
    toBlock: number,
  ): Promise<ApiResponse<AuditLogEntry[]>>;

  /**
   * Recompute and re‑index the hash chain (admin only). Useful if hashes were corrupted
   * or after a manual database repair. This is a heavyweight operation and should run as a background job.
   * @param startBlock - Optional block number to start reindexing from (defaults to 1).
   * @returns Background job ID.
   */
  reindexChain(startBlock?: number): Promise<ApiResponse<{ jobId: string }>>;
}

export interface IEncryptionKeyService {
  listKeys(
    params?: PaginationParams & { state?: string },
  ): Promise<ApiResponse<{ keys: EncryptionKeyReference[]; total: number }>>;
  getKey(keyId: string): Promise<ApiResponse<EncryptionKeyReference>>;
  createKeyReference(
    data: CreateKeyReferenceRequest,
  ): Promise<ApiResponse<EncryptionKeyReference>>;
  updateKeyReference(
    keyId: string,
    data: UpdateKeyReferenceRequest,
  ): Promise<ApiResponse<EncryptionKeyReference>>;
  rotateKey(
    keyId: string,
    data: { reason?: string },
  ): Promise<ApiResponse<EncryptionKeyReference>>;
  activateKey(keyId: string): Promise<ApiResponse<EncryptionKeyReference>>;
  deactivateKey(keyId: string): Promise<ApiResponse<EncryptionKeyReference>>;
  getKeyUsageStats(
    keyId: string,
  ): Promise<ApiResponse<{ encryptedTables: string[]; lastUsedAt?: string }>>;
}

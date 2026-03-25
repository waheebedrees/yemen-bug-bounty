export enum PermissionCode {
  // ========== Authentication & User Management ==========
  USER_CREATE = 'user:create',
  USER_READ = 'user:read',
  USER_UPDATE = 'user:update',
  USER_DELETE = 'user:delete',
  USER_LIST = 'user:list',
  USER_SUSPEND = 'user:suspend',
  USER_VERIFY_YEMENI = 'user:verify-yemeni',
  USER_VIEW_SENSITIVE = 'user:view-sensitive',

  // User profile & settings
  USER_PROFILE_UPDATE = 'user-profile:update',
  USER_PROFILE_VIEW = 'user-profile:view',
  USER_PAYMENT_METHOD_MANAGE = 'user-payment:manage',
  USER_PAYMENT_METHOD_VIEW = 'user-payment:view',
  USER_NOTIFICATION_SETTINGS_MANAGE = 'user-notification:manage',

  // ========== Authentication & MFA ==========
  AUTH_LOGIN = 'auth:login',
  AUTH_LOGOUT = 'auth:logout',
  AUTH_REFRESH = 'auth:refresh',
  AUTH_CHANGE_PASSWORD = 'auth:change-password',
  AUTH_RESET_PASSWORD = 'auth:reset-password',
  AUTH_VERIFY_EMAIL = 'auth:verify-email',
  AUTH_MFA_SETUP = 'auth:mfa:setup',
  AUTH_MFA_VERIFY = 'auth:mfa:verify',
  AUTH_MFA_DISABLE = 'auth:mfa:disable',
  AUTH_MFA_BACKUP_CODES = 'auth:mfa:backup-codes',
  AUTH_SESSIONS_VIEW = 'auth:sessions:view',
  AUTH_SESSIONS_TERMINATE = 'auth:sessions:terminate',

  // ========== Session Management ==========
  SESSION_VIEW = 'session:view',
  SESSION_VIEW_ALL = 'session:view-all',
  SESSION_TERMINATE = 'session:terminate',
  SESSION_TERMINATE_ALL = 'session:terminate-all',
  SESSION_ACTIVITY_VIEW = 'session:activity:view',

  // ========== Role Management ==========
  ROLE_CREATE = 'role:create',
  ROLE_VIEW = 'role:view',
  ROLE_UPDATE = 'role:update',
  ROLE_DELETE = 'role:delete',
  ROLE_RESTORE = 'role:restore',
  ROLE_ASSIGN = 'role:assign',
  ROLE_ASSIGN_ANY = 'role:assign-any',

  // ========== Permission Management ==========
  PERMISSION_CREATE = 'permission:create',
  PERMISSION_VIEW = 'permission:view',
  PERMISSION_UPDATE = 'permission:update',
  PERMISSION_DELETE = 'permission:delete',
  PERMISSION_RESTORE = 'permission:restore',
  PERMISSION_GRANT = 'permission:grant',
  PERMISSION_GRANT_ANY = 'permission:grant-any',

  // ========== Role-Permission Assignments ==========
  ROLE_PERMISSION_GRANT = 'role-permission:grant',
  ROLE_PERMISSION_REVOKE = 'role-permission:revoke',
  ROLE_PERMISSION_VIEW = 'role-permission:view',
  ROLE_PERMISSION_UPDATE = 'role-permission:update',

  // ========== User Role Assignments ==========
  USER_ROLE_ASSIGN = 'user-role:assign',
  USER_ROLE_APPROVE = 'user-role:approve',
  USER_ROLE_YEMENI_APPROVE = 'user-role:yemeni-approve',
  USER_ROLE_REVOKE = 'user-role:revoke',
  USER_ROLE_VIEW = 'user-role:view',

  // ========== Direct User Permissions ==========
  USER_PERMISSION_GRANT = 'user-permission:grant',
  USER_PERMISSION_REVOKE = 'user-permission:revoke',
  USER_PERMISSION_UPDATE = 'user-permission:update',
  USER_PERMISSION_VIEW = 'user-permission:view',

  // ========== Institution Management ==========
  INSTITUTION_CREATE = 'institution:create',
  INSTITUTION_VIEW = 'institution:view',
  INSTITUTION_VIEW_DETAIL = 'institution:view-detail',
  INSTITUTION_UPDATE = 'institution:update',
  INSTITUTION_DELETE = 'institution:delete',
  INSTITUTION_MANAGE = 'institution:manage',
  INSTITUTION_VERIFY = 'institution:verify',
  INSTITUTION_REQUEST_VERIFICATION = 'institution:request-verification',
  INSTITUTION_COMPLIANCE_VIEW = 'institution:compliance:view',
  INSTITUTION_STATS_VIEW = 'institution:stats:view',

  // Institution members
  INSTITUTION_MEMBERS_VIEW = 'institution:members:view',
  INSTITUTION_MEMBERS_MANAGE = 'institution:members:manage',
  INSTITUTION_MEMBERS_ADD = 'institution:members:add',
  INSTITUTION_MEMBERS_REMOVE = 'institution:members:remove',
  INSTITUTION_MEMBERS_UPDATE = 'institution:members:update',

  // ========== Program Management ==========
  PROGRAM_CREATE = 'program:create',
  PROGRAM_VIEW = 'program:view',
  PROGRAM_VIEW_DETAIL = 'program:view-detail',
  PROGRAM_UPDATE = 'program:update',
  PROGRAM_DELETE = 'program:delete',
  PROGRAM_MANAGE = 'program:manage',
  PROGRAM_PUBLISH = 'program:publish',
  PROGRAM_PAUSE = 'program:pause',
  PROGRAM_CLOSE = 'program:close',
  PROGRAM_SUBMIT = 'program:submit',
  PROGRAM_REVIEW = 'program:review',
  PROGRAM_STATS_VIEW = 'program:stats:view',
  PROGRAM_ACCESS_VIEW = 'program:access:view',
  PROGRAM_ACCESS_MANAGE = 'program:access:manage',
  PROGRAM_ELIGIBILITY_CHECK = 'program:eligibility:check',

  // ========== Report Management ==========
  REPORT_CREATE = 'report:create',
  REPORT_READ = 'report:read',
  REPORT_READ_ANY = 'report:read-any',
  REPORT_READ_OWN = 'report:read-own',
  REPORT_UPDATE = 'report:update',
  REPORT_UPDATE_ANY = 'report:update-any',
  REPORT_UPDATE_OWN = 'report:update-own',
  REPORT_DELETE = 'report:delete',
  REPORT_SUBMIT = 'report:submit',
  REPORT_TRIAGE = 'report:triage',
  REPORT_ACCEPT = 'report:accept',
  REPORT_REJECT = 'report:reject',
  REPORT_RESOLVE = 'report:resolve',
  REPORT_CLOSE = 'report:close',
  REPORT_ASSIGN = 'report:assign',
  REPORT_ASSIGN_ANY = 'report:assign-any',
  REPORT_DUPLICATE = 'report:duplicate',
  REPORT_VIEW_SENSITIVE = 'report:view-sensitive',
  REPORT_VIEW_INTERNAL = 'report:view-internal',

  // Report comments
  REPORT_COMMENT_ADD = 'report:comment:add',
  REPORT_COMMENT_EDIT = 'report:comment:edit',
  REPORT_COMMENT_DELETE = 'report:comment:delete',
  REPORT_COMMENT_MODERATE = 'report:comment:moderate',
  REPORT_COMMENT_INTERNAL = 'report:comment:internal',

  // Report attachments
  REPORT_ATTACHMENT_UPLOAD = 'report:attachment:upload',
  REPORT_ATTACHMENT_DELETE = 'report:attachment:delete',
  REPORT_ATTACHMENT_VIEW = 'report:attachment:view',

  // Yemeni data flags
  REPORT_FLAG_YEMENI_DATA = 'report:flag:yemeni-data',
  REPORT_APPROVE_YEMENI_COMPLIANCE = 'report:approve:yemeni-compliance',

  // ========== Bounty Management ==========
  BOUNTY_CREATE = 'bounty:create',
  BOUNTY_VIEW = 'bounty:view',
  BOUNTY_VIEW_ANY = 'bounty:view-any',
  BOUNTY_VIEW_OWN = 'bounty:view-own',
  BOUNTY_UPDATE = 'bounty:update',
  BOUNTY_DELETE = 'bounty:delete',
  BOUNTY_APPROVE = 'bounty:approve',
  BOUNTY_REJECT = 'bounty:reject',
  BOUNTY_PAY = 'bounty:pay',
  BOUNTY_PAY_ANY = 'bounty:pay-any',
  BOUNTY_PAYMENT_HISTORY = 'bounty:payment-history',
  BOUNTY_YEMENI_COMPLIANCE = 'bounty:yemeni-compliance',

  // ========== Payment Management ==========
  PAYMENT_CREATE = 'payment:create',
  PAYMENT_VIEW = 'payment:view',
  PAYMENT_VIEW_ANY = 'payment:view-any',
  PAYMENT_VIEW_OWN = 'payment:view-own',
  PAYMENT_CONFIRM = 'payment:confirm',
  PAYMENT_REFUND = 'payment:refund',
  PAYMENT_LIST = 'payment:list',
  PAYMENT_METHODS_VIEW = 'payment:methods:view',
  PAYMENT_METHODS_MANAGE = 'payment:methods:manage',

  // ========== Yemeni Compliance ==========
  YEMENI_VIEW_COMPLIANCE = 'yemeni:view-compliance',
  YEMENI_MANAGE_COMPLIANCE = 'yemeni:manage-compliance',
  YEMENI_APPROVE_RESEARCHER = 'yemeni:approve-researcher',
  YEMENI_VIEW_BANKING = 'yemeni:view-banking',
  YEMENI_GENERATE_REPORTS = 'yemeni:generate-reports',
  YEMENI_VERIFY_ACADEMIC = 'yemeni:verify-academic',
  YEMENI_VERIFY_BANKING = 'yemeni:verify-banking',
  YEMENI_VERIFY_NATIONAL_ID = 'yemeni:verify-national-id',
  YEMENI_LIST_PENDING = 'yemeni:list-pending',
  YEMENI_LIST_PENDING_BOUNTIES = 'yemeni:list-pending-bounties',
  YEMENI_LIST_FLAGGED_REPORTS = 'yemeni:list-flagged-reports',
  YEMENI_REVIEW_REPORT = 'yemeni:review-report',
  YEMENI_MANAGE_HOLIDAYS = 'yemeni:manage-holidays',

  // ========== File Management ==========
  FILE_UPLOAD = 'file:upload',
  FILE_READ = 'file:read',
  FILE_READ_ANY = 'file:read-any',
  FILE_READ_OWN = 'file:read-own',
  FILE_DELETE = 'file:delete',
  FILE_DELETE_ANY = 'file:delete-any',
  FILE_DELETE_OWN = 'file:delete-own',
  FILE_LIST = 'file:list',
  FILE_SCAN = 'file:scan',
  FILE_DOWNLOAD = 'file:download',

  // ========== Notification Management ==========
  NOTIFICATION_SEND = 'notification:send',
  NOTIFICATION_SEND_EMAIL = 'notification:send:email',
  NOTIFICATION_SEND_SMS = 'notification:send:sms',
  NOTIFICATION_SEND_PUSH = 'notification:send:push',
  NOTIFICATION_SEND_IN_APP = 'notification:send:in-app',
  NOTIFICATION_SEND_WEBHOOK = 'notification:send:webhook',
  NOTIFICATION_LIST = 'notification:list',
  NOTIFICATION_READ = 'notification:read',
  NOTIFICATION_RETRY = 'notification:retry',
  NOTIFICATION_DELETE = 'notification:delete',

  // Notification templates
  NOTIFICATION_TEMPLATE_LIST = 'notification:template:list',
  NOTIFICATION_TEMPLATE_READ = 'notification:template:read',
  NOTIFICATION_TEMPLATE_CREATE = 'notification:template:create',
  NOTIFICATION_TEMPLATE_UPDATE = 'notification:template:update',
  NOTIFICATION_TEMPLATE_DELETE = 'notification:template:delete',

  // ========== Audit Management ==========
  AUDIT_VIEW = 'audit:view',
  AUDIT_EXPORT = 'audit:export',
  AUDIT_VERIFY_CHAIN = 'audit:verify-chain',
  AUDIT_REINDEX = 'audit:reindex',
  AUDIT_STATS = 'audit:stats',

  // ========== Job Management ==========
  JOB_CREATE = 'job:create',
  JOB_VIEW = 'job:view',
  JOB_VIEW_ANY = 'job:view-any',
  JOB_LIST = 'job:list',
  JOB_CANCEL = 'job:cancel',
  JOB_RETRY = 'job:retry',
  JOB_DELETE = 'job:delete',
  JOB_STATS = 'job:stats',

  // ========== Sanctions Screening ==========
  SANCTIONS_SCREEN = 'sanctions:screen',
  SANCTIONS_SCREEN_USER = 'sanctions:screen:user',
  SANCTIONS_SCREEN_INSTITUTION = 'sanctions:screen:institution',
  SANCTIONS_VIEW = 'sanctions:view',
  SANCTIONS_VIEW_HISTORY = 'sanctions:view-history',
  SANCTIONS_OVERRIDE = 'sanctions:override',
  SANCTIONS_STATS = 'sanctions:stats',

  // ========== Gamification ==========
  GAMIFICATION_VIEW_LEADERBOARD = 'gamification:view-leaderboard',
  GAMIFICATION_VIEW_BADGES = 'gamification:view-badges',
  GAMIFICATION_VIEW_ACHIEVEMENTS = 'gamification:view-achievements',
  GAMIFICATION_MANAGE_BADGES = 'gamification:manage-badges',
  GAMIFICATION_MANAGE_LEVELS = 'gamification:manage-levels',

  // ========== Analytics ==========
  ANALYTICS_VIEW_REPORTS = 'analytics:view-reports',
  ANALYTICS_VIEW_BOUNTIES = 'analytics:view-bounties',
  ANALYTICS_VIEW_USERS = 'analytics:view-users',
  ANALYTICS_VIEW_SYSTEM = 'analytics:view-system',
  ANALYTICS_VIEW_INSTITUTION = 'analytics:view-institution',
  ANALYTICS_VIEW_RESEARCHER = 'analytics:view-researcher',
  ANALYTICS_VIEW_YEMENI = 'analytics:view-yemeni',
  ANALYTICS_EXPORT = 'analytics:export',

  // ========== Anomaly Detection ==========
  ANOMALY_RULES_CREATE = 'anomaly:rules:create',
  ANOMALY_RULES_VIEW = 'anomaly:rules:view',
  ANOMALY_RULES_UPDATE = 'anomaly:rules:update',
  ANOMALY_RULES_DELETE = 'anomaly:rules:delete',
  ANOMALY_RULES_TOGGLE = 'anomaly:rules:toggle',
  ANOMALY_EVENTS_VIEW = 'anomaly:events:view',
  ANOMALY_EVENTS_UPDATE = 'anomaly:events:update',
  ANOMALY_EVENTS_ACKNOWLEDGE = 'anomaly:events:acknowledge',
  ANOMALY_EVENTS_RESOLVE = 'anomaly:events:resolve',
  ANOMALY_DASHBOARD = 'anomaly:dashboard',

  // ========== Schema Management ==========
  SCHEMA_MIGRATIONS_VIEW = 'schema:migrations:view',
  SCHEMA_MIGRATIONS_RUN = 'schema:migrations:run',
  SCHEMA_MIGRATIONS_ROLLBACK = 'schema:migrations:rollback',
  SCHEMA_VERSION_VIEW = 'schema:version:view',

  // ========== Collaboration ==========
  COLLABORATION_INVITE = 'collaboration:invite',
  COLLABORATION_ACCEPT = 'collaboration:accept',
  COLLABORATION_DECLINE = 'collaboration:decline',
  COLLABORATION_VIEW = 'collaboration:view',
  COLLABORATION_UPDATE_ROLE = 'collaboration:update-role',
  COLLABORATION_REMOVE = 'collaboration:remove',
  COLLABORATION_LEAVE = 'collaboration:leave',
  COLLABORATION_LIST = 'collaboration:list',

  // ========== Messaging ==========
  MESSAGE_SEND = 'message:send',
  MESSAGE_READ = 'message:read',
  MESSAGE_READ_CONVERSATION = 'message:read-conversation',
  MESSAGE_DELETE = 'message:delete',
  MESSAGE_DELETE_OWN = 'message:delete-own',
  MESSAGE_LIST_CONVERSATIONS = 'message:list-conversations',
  MESSAGE_MARK_READ = 'message:mark-read',

  // ========== Integration ==========
  // Webhooks
  WEBHOOK_CREATE = 'webhook:create',
  WEBHOOK_LIST = 'webhook:list',
  WEBHOOK_READ = 'webhook:read',
  WEBHOOK_UPDATE = 'webhook:update',
  WEBHOOK_DELETE = 'webhook:delete',
  WEBHOOK_TEST = 'webhook:test',
  WEBHOOK_DELIVERIES_VIEW = 'webhook:deliveries:view',

  // API Keys
  API_KEY_CREATE = 'api-key:create',
  API_KEY_LIST = 'api-key:list',
  API_KEY_REVOKE = 'api-key:revoke',

  // OAuth Clients
  OAUTH_CLIENT_CREATE = 'oauth-client:create',
  OAUTH_CLIENT_LIST = 'oauth-client:list',
  OAUTH_CLIENT_UPDATE = 'oauth-client:update',
  OAUTH_CLIENT_DELETE = 'oauth-client:delete',

  // ========== Support ==========
  // Tickets
  TICKET_CREATE = 'ticket:create',
  TICKET_LIST = 'ticket:list',
  TICKET_READ = 'ticket:read',
  TICKET_REPLY = 'ticket:reply',
  TICKET_UPDATE_STATUS = 'ticket:update-status',
  TICKET_ASSIGN = 'ticket:assign',
  TICKET_VIEW_ALL = 'ticket:view-all',
  TICKET_MANAGE = 'ticket:manage',

  // FAQ
  FAQ_VIEW = 'faq:view',
  FAQ_MANAGE = 'faq:manage',

  // Feedback
  FEEDBACK_SUBMIT = 'feedback:submit',
  FEEDBACK_VIEW = 'feedback:view',

  // ========== Admin System ==========
  ADMIN_ACCESS = 'admin:access',
  ADMIN_MANAGE_USERS = 'admin:manage-users',
  ADMIN_MANAGE_INSTITUTIONS = 'admin:manage-institutions',
  ADMIN_MANAGE_REPORTS = 'admin:manage-reports',
  ADMIN_MANAGE_BOUNTIES = 'admin:manage-bounties',
  ADMIN_MANAGE_CONFIG = 'admin:manage-config',
  ADMIN_VIEW_STATS = 'admin:view-stats',
  ADMIN_VIEW_AUDIT = 'admin:view-audit',
  ADMIN_MANAGE_MIGRATIONS = 'admin:manage-migrations',
  ADMIN_MANAGE_SESSIONS = 'admin:manage-sessions',
  ADMIN_MANAGE_JOBS = 'admin:manage-jobs',
  ADMIN_MANAGE_BACKUPS = 'admin:manage-backups',

  // ========== Backup Management ==========
  BACKUP_SCHEDULE_CREATE = 'backup:schedule:create',
  BACKUP_SCHEDULE_VIEW = 'backup:schedule:view',
  BACKUP_SCHEDULE_UPDATE = 'backup:schedule:update',
  BACKUP_SCHEDULE_DELETE = 'backup:schedule:delete',
  BACKUP_SCHEDULE_TOGGLE = 'backup:schedule:toggle',
  BACKUP_TRIGGER = 'backup:trigger',
  BACKUP_LIST = 'backup:list',
  BACKUP_VIEW = 'backup:view',
  BACKUP_DELETE = 'backup:delete',
  BACKUP_VERIFY = 'backup:verify',
  BACKUP_RESTORE = 'backup:restore',
  BACKUP_DOWNLOAD = 'backup:download',

  // ========== Data Retention ==========
  RETENTION_POLICY_CREATE = 'retention:policy:create',
  RETENTION_POLICY_VIEW = 'retention:policy:view',
  RETENTION_POLICY_UPDATE = 'retention:policy:update',
  RETENTION_POLICY_DELETE = 'retention:policy:delete',
  RETENTION_POLICY_EXECUTE = 'retention:policy:execute',
  RETENTION_POLICY_TOGGLE = 'retention:policy:toggle',

  // ========== Compliance Records ==========
  COMPLIANCE_RECORD_CREATE = 'compliance:record:create',
  COMPLIANCE_RECORD_VIEW = 'compliance:record:view',
  COMPLIANCE_RECORD_UPDATE = 'compliance:record:update',
  COMPLIANCE_RECORD_DELETE = 'compliance:record:delete',
  COMPLIANCE_RECORD_COMPLETE = 'compliance:record:complete',

  // ========== System Configuration ==========
  CONFIG_VIEW = 'config:view',
  CONFIG_UPDATE = 'config:update',
  CONFIG_HISTORY_VIEW = 'config:history:view',

  // ========== Encryption Keys ==========
  ENCRYPTION_KEY_CREATE = 'encryption:key:create',
  ENCRYPTION_KEY_VIEW = 'encryption:key:view',
  ENCRYPTION_KEY_UPDATE = 'encryption:key:update',
  ENCRYPTION_KEY_ROTATE = 'encryption:key:rotate',
  ENCRYPTION_KEY_ACTIVATE = 'encryption:key:activate',
  ENCRYPTION_KEY_DEACTIVATE = 'encryption:key:deactivate',

  // ========== Data Localization ==========
  LOCALIZATION_OPERATION_VALIDATE = 'localization:operation:validate',
  LOCALIZATION_DATA_MARK = 'localization:data:mark',
  LOCALIZATION_BLOCKED_VIEW = 'localization:blocked:view',
}

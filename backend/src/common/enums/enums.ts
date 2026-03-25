// // ============================================================================
// // ENUMS
// // ============================================================================
// // All enums used across the schema, with JSDoc descriptions.

// /** Account lifecycle status. */
// export enum AccountStatus {
//   PENDING_VERIFICATION = 'PENDING_VERIFICATION',
//   ACTIVE = 'ACTIVE',
//   SUSPENDED = 'SUSPENDED',
//   LOCKED = 'LOCKED',
//   DEACTIVATED = 'DEACTIVATED',
//   UNDER_REVIEW = 'UNDER_REVIEW',
//   BANNED = 'BANNED',
// }

// /** Level of Yemeni identity verification. */
// export enum YemeniVerificationLevel {
//   NONE = 'NONE',
//   BASIC = 'BASIC',
//   ACADEMIC = 'ACADEMIC',
//   FULL = 'FULL',
//   GOVERNMENT = 'GOVERNMENT',
// }

// /** Lifecycle status of a bounty program. */
// export enum ProgramStatus {
//   DRAFT = 'DRAFT',
//   ACTIVE = 'ACTIVE',
//   PAUSED = 'PAUSED',
//   CLOSED = 'CLOSED',
//   ARCHIVED = 'ARCHIVED',
// }

// /** Who can see/participate in a bounty program. */
// export enum ProgramVisibility {
//   PUBLIC = 'PUBLIC',
//   PRIVATE = 'PRIVATE',
//   YEMENI_ONLY = 'YEMENI_ONLY',
//   ACADEMIC_ONLY = 'ACADEMIC_ONLY',
//   INVITE_ONLY = 'INVITE_ONLY',
// }

// /** Workflow status of a vulnerability report. */
// export enum ReportStatus {
//   NEW = 'NEW',
//   TRIAGED = 'TRIAGED',
//   ACCEPTED = 'ACCEPTED',
//   IN_PROGRESS = 'IN_PROGRESS',
//   RESOLVED = 'RESOLVED',
//   CLOSED = 'CLOSED',
//   DUPLICATE = 'DUPLICATE',
//   NOT_APPLICABLE = 'NOT_APPLICABLE',
//   INFORMATIVE = 'INFORMATIVE',
//   OUT_OF_SCOPE = 'OUT_OF_SCOPE',
//   DISPUTED = 'DISPUTED',
//   RETRACTED = 'RETRACTED',
//   REJECTED = 'REJECTED',
// }

// /** Severity levels for vulnerabilities (CVSS or custom). */
// export enum Severity {
//   CRITICAL = 'CRITICAL',
//   HIGH = 'HIGH',
//   MEDIUM = 'MEDIUM',
//   LOW = 'LOW',
//   INFORMATIONAL = 'INFORMATIONAL',
//   NONE = 'NONE',
// }

// /** Status of a bounty reward. */
// export enum BountyStatus {
//   PENDING = 'PENDING',
//   APPROVED = 'APPROVED',
//   REJECTED = 'REJECTED',
//   PAID = 'PAID',
//   CANCELLED = 'CANCELLED',
//   DISPUTED = 'DISPUTED',
//   ON_HOLD = 'ON_HOLD',
//   ESCALATED = 'ESCALATED',
// }

// /** Supported payment methods (Yemeni specific). */
// export enum PaymentMethodType {
//   BANK_TRANSFER_YEMEN = 'BANK_TRANSFER_YEMEN',
//   WESTERN_UNION = 'WESTERN_UNION',
//   CRYPTO = 'CRYPTO',
//   YEMENI_MOBILE_WALLET = 'YEMENI_MOBILE_WALLET',
//   BANK_TRANSFER_INTERNATIONAL = 'BANK_TRANSFER_INTERNATIONAL',
// }

// /** Detailed status of a payment transaction. */
// export enum PaymentTransactionStatus {
//   DRAFT = 'DRAFT',
//   PENDING_APPROVAL = 'PENDING_APPROVAL',
//   YEMENI_COMPLIANCE_CHECK = 'YEMENI_COMPLIANCE_CHECK',
//   APPROVED = 'APPROVED',
//   PROCESSING = 'PROCESSING',
//   WAITING_YEMENI_BANK = 'WAITING_YEMENI_BANK',
//   COMPLETED = 'COMPLETED',
//   FAILED = 'FAILED',
//   REFUNDED = 'REFUNDED',
//   CANCELLED = 'CANCELLED',
//   UNDER_INVESTIGATION = 'UNDER_INVESTIGATION',
// }

// /** Support ticket status. */
// export enum SupportTicketStatus {
//   OPEN = 'OPEN',
//   IN_PROGRESS = 'IN_PROGRESS',
//   WAITING_ON_USER = 'WAITING_ON_USER',
//   RESOLVED = 'RESOLVED',
//   CLOSED = 'CLOSED',
// }

// /** Categories for support tickets. */
// export enum SupportTicketCategory {
//   ACCOUNT = 'ACCOUNT',
//   REPORT = 'REPORT',
//   BOUNTY = 'BOUNTY',
//   PAYMENT = 'PAYMENT',
//   TECHNICAL = 'TECHNICAL',
//   OTHER = 'OTHER',
// }

// /** Dispute resolution status. */
// export enum DisputeStatus {
//   OPEN = 'OPEN',
//   IN_REVIEW = 'IN_REVIEW',
//   ESCALATED = 'ESCALATED',
//   RESOLVED = 'RESOLVED',
//   CLOSED = 'CLOSED',
// }

// /** Priority levels for disputes. */
// export enum DisputePriority {
//   LOW = 'LOW',
//   MEDIUM = 'MEDIUM',
//   HIGH = 'HIGH',
// }

// /** Status of a background job. */
// export enum JobStatus {
//   PENDING = 'PENDING',
//   QUEUED = 'QUEUED',
//   RUNNING = 'RUNNING',
//   COMPLETED = 'COMPLETED',
//   FAILED = 'FAILED',
//   CANCELLED = 'CANCELLED',
//   RETRYING = 'RETRYING',
// }

// /** Types of background jobs. */
// export enum JobType {
//   EXPORT_REPORTS = 'EXPORT_REPORTS',
//   EXPORT_BOUNTIES = 'EXPORT_BOUNTIES',
//   GENERATE_REGULATORY_REPORT = 'GENERATE_REGULATORY_REPORT',
//   BULK_UPDATE_REPORTS = 'BULK_UPDATE_REPORTS',
//   BULK_APPROVE_BOUNTIES = 'BULK_APPROVE_BOUNTIES',
//   BULK_PAY_BOUNTIES = 'BULK_PAY_BOUNTIES',
//   VERIFY_DOCUMENTS = 'VERIFY_DOCUMENTS',
//   COMPLIANCE_CHECK = 'COMPLIANCE_CHECK',
//   NOTIFICATION_DISPATCH = 'NOTIFICATION_DISPATCH',
//   WEBHOOK_DELIVERY = 'WEBHOOK_DELIVERY',
//   CLEANUP_FILES = 'CLEANUP_FILES',
//   OTHER = 'OTHER',
//   SCAN_FILE = 'SCAN_FILE',
//   REINDEX_AUDIT = 'REINDEX_AUDIT',
//   RESCREEN_USER = 'RESCREEN_USER',
//   RESCREEN_INSTITUTION = 'RESCREEN_INSTITUTION',
//   EVALUATE_ANOMALY_RULES = 'EVALUATE_ANOMALY_RULES',
//   EXPORT_AUDIT_LOGS = 'EXPORT_AUDIT_LOGS',
//   EXPORT_SECURITY_EVENTS = 'EXPORT_SECURITY_EVENTS',
//   RUN_MIGRATION = 'RUN_MIGRATION',
//   ROLLBACK_MIGRATION = 'ROLLBACK_MIGRATION',
// }

// /** Categories for file uploads. */
// export enum FileCategory {
//   AVATAR = 'AVATAR',
//   INSTITUTION_LOGO = 'INSTITUTION_LOGO',
//   REPORT_ATTACHMENT = 'REPORT_ATTACHMENT',
//   COMMENT_ATTACHMENT = 'COMMENT_ATTACHMENT',
//   DISPUTE_EVIDENCE = 'DISPUTE_EVIDENCE',
//   TICKET_ATTACHMENT = 'TICKET_ATTACHMENT',
//   VERIFICATION_DOCUMENT = 'VERIFICATION_DOCUMENT',
//   PAYMENT_PROOF = 'PAYMENT_PROOF',
//   EXPORT_FILE = 'EXPORT_FILE',
//   OTHER = 'OTHER',
// }

// /** Malware scan status for uploaded files. */
// export enum FileScanStatus {
//   PENDING = 'PENDING',
//   SCANNING = 'SCANNING',
//   CLEAN = 'CLEAN',
//   INFECTED = 'INFECTED',
//   FAILED = 'FAILED',
// }

// /** Types of actions recorded in audit logs. */
// export enum AuditAction {
//   CREATE = 'CREATE',
//   UPDATE = 'UPDATE',
//   DELETE = 'DELETE',
//   VIEW = 'VIEW',
//   LOGIN = 'LOGIN',
//   LOGOUT = 'LOGOUT',
//   ASSIGN = 'ASSIGN',
//   REVOKE = 'REVOKE',
//   APPROVE = 'APPROVE',
//   REJECT = 'REJECT',
//   SUBMIT = 'SUBMIT',
//   PAY = 'PAY',
//   EXPORT = 'EXPORT',
//   DOWNLOAD = 'DOWNLOAD',
//   OTHER = 'OTHER',
// }

// /** Entity types that can be audited. */
// export enum AuditEntityType {
//   USER = 'USER',
//   INSTITUTION = 'INSTITUTION',
//   PROGRAM = 'PROGRAM',
//   REPORT = 'REPORT',
//   BOUNTY = 'BOUNTY',
//   PAYMENT = 'PAYMENT',
//   ROLE = 'ROLE',
//   PERMISSION = 'PERMISSION',
//   DISPUTE = 'DISPUTE',
//   TICKET = 'TICKET',
//   WEBHOOK = 'WEBHOOK',
//   API_KEY = 'API_KEY',
//   OAUTH_CLIENT = 'OAUTH_CLIENT',
//   CONFIG = 'CONFIG',
//   OTHER = 'OTHER',
// }

// /** Categories for security events. */
// export enum SecurityEventCategory {
//   AUTHENTICATION = 'AUTHENTICATION',
//   AUTHORIZATION = 'AUTHORIZATION',
//   DATA_ACCESS = 'DATA_ACCESS',
//   DATA_MODIFICATION = 'DATA_MODIFICATION',
//   SYSTEM = 'SYSTEM',
//   NETWORK = 'NETWORK',
//   COMPLIANCE = 'COMPLIANCE',
// }

// /** Severity levels for security events. */
// export enum SecurityEventSeverity {
//   CRITICAL = 'CRITICAL',
//   HIGH = 'HIGH',
//   MEDIUM = 'MEDIUM',
//   LOW = 'LOW',
//   INFO = 'INFO',
// }

// /** Status of a security event investigation. */
// export enum SecurityEventStatus {
//   OPEN = 'OPEN',
//   INVESTIGATING = 'INVESTIGATING',
//   CONTAINED = 'CONTAINED',
//   RESOLVED = 'RESOLVED',
//   FALSE_POSITIVE = 'FALSE_POSITIVE',
// }

// /** Frequency of automated backups. */
// export enum BackupFrequency {
//   HOURLY = 'HOURLY',
//   DAILY = 'DAILY',
//   WEEKLY = 'WEEKLY',
//   MONTHLY = 'MONTHLY',
//   CUSTOM = 'CUSTOM',
// }

// /** Type of database backup. */
// export enum BackupType {
//   FULL = 'FULL',
//   INCREMENTAL = 'INCREMENTAL',
//   DIFFERENTIAL = 'DIFFERENTIAL',
// }

// /** Status of a backup job. */
// export enum BackupStatus {
//   IN_PROGRESS = 'IN_PROGRESS',
//   COMPLETED = 'COMPLETED',
//   FAILED = 'FAILED',
//   VERIFYING = 'VERIFYING',
//   RESTORING = 'RESTORING',
//   VERIFIED = 'VERIFIED',
//   RESTORED = 'RESTORED',
// }

// /** Actions taken by data retention policies. */
// export enum DataRetentionAction {
//   ARCHIVE = 'ARCHIVE',
//   DELETE = 'DELETE',
//   ANONYMIZE = 'ANONYMIZE',
//   ENCRYPT = 'ENCRYPT',
//   REVIEW = 'REVIEW',
// }

// /** Status of a compliance record (e.g., GDPR request). */
// export enum ComplianceRecordStatus {
//   PENDING = 'PENDING',
//   PROCESSING = 'PROCESSING',
//   COMPLETED = 'COMPLETED',
//   FAILED = 'FAILED',
//   CANCELLED = 'CANCELLED',
// }

// /** Types of compliance records. */
// export enum ComplianceRecordType {
//   GDPR_REQUEST = 'GDPR_REQUEST',
//   DATA_RETENTION = 'DATA_RETENTION',
//   AUDIT_TRAIL = 'AUDIT_TRAIL',
//   INCIDENT_REPORT = 'INCIDENT_REPORT',
//   POLICY_ACKNOWLEDGMENT = 'POLICY_ACKNOWLEDGMENT',
//   YEMENI_REGULATORY = 'YEMENI_REGULATORY',
// }

// /** Risk level associated with a permission. */
// export enum PermissionRiskLevel {
//   CRITICAL = 'CRITICAL',
//   HIGH = 'HIGH',
//   MEDIUM = 'MEDIUM',
//   LOW = 'LOW',
//   INFO = 'INFO',
// }

// /** Scope of a role or permission assignment. */
// export enum ScopeType {
//   GLOBAL = 'GLOBAL',
//   INSTITUTION = 'INSTITUTION',
//   PROGRAM = 'PROGRAM',
// }

// /** Entity types that can be searched. */
// export enum SearchEntityType {
//   REPORT = 'REPORT',
//   USER = 'USER',
//   INSTITUTION = 'INSTITUTION',
//   PROGRAM = 'PROGRAM',
//   BOUNTY = 'BOUNTY',
//   DISPUTE = 'DISPUTE',
//   TICKET = 'TICKET',
// }

// /** Export file formats. */
// export enum ExportFormat {
//   CSV = 'CSV',
//   JSON = 'JSON',
//   EXCEL = 'EXCEL',
//   PDF = 'PDF',
// }

// /** Status of a bulk operation. */
// export enum BulkOperationStatus {
//   PENDING = 'PENDING',
//   PROCESSING = 'PROCESSING',
//   COMPLETED = 'COMPLETED',
//   FAILED = 'FAILED',
//   CANCELLED = 'CANCELLED',
// }

// /** Channels for sending notifications. */
// export enum NotificationChannel {
//   EMAIL = 'EMAIL',
//   SMS = 'SMS',
//   PUSH = 'PUSH',
//   IN_APP = 'IN_APP',
//   TELEGRAM = 'TELEGRAM',
//   WEBHOOK = 'WEBHOOK',
// }

// /** Predefined notification template keys. */
// export enum NotificationTemplateKey {
//   WELCOME_EMAIL = 'WELCOME_EMAIL',
//   EMAIL_VERIFICATION = 'EMAIL_VERIFICATION',
//   PASSWORD_RESET = 'PASSWORD_RESET',
//   REPORT_SUBMITTED = 'REPORT_SUBMITTED',
//   REPORT_STATUS_CHANGED = 'REPORT_STATUS_CHANGED',
//   COMMENT_ADDED = 'COMMENT_ADDED',
//   BOUNTY_AWARDED = 'BOUNTY_AWARDED',
//   PAYMENT_RECEIVED = 'PAYMENT_RECEIVED',
//   DISPUTE_UPDATE = 'DISPUTE_UPDATE',
//   INSTITUTION_INVITE = 'INSTITUTION_INVITE',
//   PROGRAM_INVITE = 'PROGRAM_INVITE',
//   YEMENI_COMPLIANCE_UPDATE = 'YEMENI_COMPLIANCE_UPDATE',
//   SYSTEM_ALERT = 'SYSTEM_ALERT',
// }

// /** Payment gateway providers. */
// export enum PaymentGatewayProvider {
//   BANK_YEMEN = 'BANK_YEMEN',
//   WESTERN_UNION = 'WESTERN_UNION',
//   CRYPTO = 'CRYPTO',
//   MOBILE_WALLET = 'MOBILE_WALLET',
//   STRIPE = 'STRIPE',
//   PAYPAL = 'PAYPAL',
// }

// /** Types of institutions. */
// export enum InstitutionType {
//   GOVERNMENT = 'GOVERNMENT',
//   MILITARY = 'MILITARY',
//   EDUCATION = 'EDUCATION',
//   HEALTHCARE = 'HEALTHCARE',
//   FINANCIAL = 'FINANCIAL',
//   TELECOM = 'TELECOM',
//   ENERGY = 'ENERGY',
//   TRANSPORTATION = 'TRANSPORTATION',
//   CRITICAL_INFRASTRUCTURE = 'CRITICAL_INFRASTRUCTURE',
//   PRIVATE_CORPORATION = 'PRIVATE_CORPORATION',
//   NGO = 'NGO',
//   OTHER = 'OTHER',
// }

// /** Types of assets in a bug bounty program. */
// export enum AssetType {
//   WEB = 'WEB',
//   MOBILE = 'MOBILE',
//   API = 'API',
//   NETWORK = 'NETWORK',
//   HARDWARE = 'HARDWARE',
//   SOCIAL = 'SOCIAL',
//   CLOUD = 'CLOUD',
//   IOT = 'IOT',
//   PHYSICAL = 'PHYSICAL',
//   OTHER = 'OTHER',
// }

// /** Methods used to verify Yemeni academic status. */
// export enum VerificationMethod {
//   EMAIL_DOMAIN = 'EMAIL_DOMAIN',
//   STUDENT_PORTAL = 'STUDENT_PORTAL',
//   MANUAL = 'MANUAL',
//   MINISTRY_DATABASE = 'MINISTRY_DATABASE',
//   UNIVERSITY_SEAL = 'UNIVERSITY_SEAL',
// }

// /** Types of anomaly detection rules. */
// export enum AnomalyRuleType {
//   THRESHOLD = 'THRESHOLD',
//   PATTERN = 'PATTERN',
//   MACHINE_LEARNING = 'MACHINE_LEARNING',
//   COMPOSITE = 'COMPOSITE',
//   YEMENI_COMPLIANCE = 'YEMENI_COMPLIANCE',
// }

// /** States of an encryption key. */
// export enum KeyState {
//   CREATING = 'CREATING',
//   ACTIVE = 'ACTIVE',
//   ROTATING = 'ROTATING',
//   INACTIVE = 'INACTIVE',
//   DELETED = 'DELETED',
// }

// /** Verification status of an institution. */
// export enum InstitutionVerificationStatus {
//   PENDING = 'PENDING',
//   VERIFIED = 'VERIFIED',
//   REJECTED = 'REJECTED',
//   SUSPENDED = 'SUSPENDED',
//   BANNED = 'BANNED',
// }

// /** Roles of members within an institution. */
// export enum InstitutionMembershipType {
//   OWNER = 'OWNER',
//   ADMIN = 'ADMIN',
//   SECURITY_TEAM = 'SECURITY_TEAM',
//   REVIEWER = 'REVIEWER',
//   MEMBER = 'MEMBER',
//   VIEWER = 'VIEWER',
// }

// /** Disclosure status of a vulnerability report. */
// export enum DisclosureStatus {
//   PRIVATE = 'PRIVATE',
//   DISCLOSED = 'DISCLOSED',
//   PLANNED_DISCLOSURE = 'PLANNED_DISCLOSURE',
//   NEVER_DISCLOSE = 'NEVER_DISCLOSE',
//   COORDINATED = 'COORDINATED',
// }

// /** Sensitivity levels for reports or data. */
// export enum SensitivityLevel {
//   NORMAL = 'NORMAL',
//   CONFIDENTIAL = 'CONFIDENTIAL',
//   SECRET = 'SECRET',
//   TOP_SECRET = 'TOP_SECRET',
// }

// /** Types of bank accounts. */
// export enum BankAccountType {
//   SAVINGS = 'SAVINGS',
//   CHECKING = 'CHECKING',
//   CURRENT = 'CURRENT',
//   SALARY = 'SALARY',
// }

// /** Types of national IDs. */
// export enum NationalIdType {
//   YEMENI_NATIONAL_ID = 'YEMENI_NATIONAL_ID',
//   PASSPORT = 'PASSPORT',
//   RESIDENCE_PERMIT = 'RESIDENCE_PERMIT',
// }

// /** Levels of Know Your Customer verification. */
// export enum KycLevel {
//   BASIC = 'BASIC',
//   ENHANCED = 'ENHANCED',
//   FULL = 'FULL',
// }

// /** Status of academic verification. */
// export enum AcademicVerificationStatus {
//   PENDING = 'PENDING',
//   VERIFIED = 'VERIFIED',
//   REJECTED = 'REJECTED',
//   EXPIRED = 'EXPIRED',
//   REVOKED = 'REVOKED',
// }

// /** Types of regulatory reports. */
// export enum RegulatoryReportType {
//   MONTHLY_TRANSACTIONS = 'MONTHLY_TRANSACTIONS',
//   QUARTERLY_COMPLIANCE = 'QUARTERLY_COMPLIANCE',
//   ANNUAL_AUDIT = 'ANNUAL_AUDIT',
//   SUSPICIOUS_ACTIVITY = 'SUSPICIOUS_ACTIVITY',
//   DATA_BREACH = 'DATA_BREACH',
//   PAYMENT_DISCREPANCY = 'PAYMENT_DISCREPANCY',
//   UPON_REQUEST = 'UPON_REQUEST',
// }

// /** Status of a regulatory report submission. */
// export enum RegulatoryReportStatus {
//   DRAFT = 'DRAFT',
//   READY = 'READY',
//   SUBMITTED = 'SUBMITTED',
//   ACKNOWLEDGED = 'ACKNOWLEDGED',
//   REJECTED = 'REJECTED',
// }

// /** Security clearance levels for users. */
// export enum SecurityLevel {
//   STANDARD = 'STANDARD',
//   ELEVATED = 'ELEVATED',
//   HIGH = 'HIGH',
//   CRITICAL = 'CRITICAL',
// }

// /** Source of a vulnerability report submission. */
// export enum ReportSource {
//   WEB = 'WEB',
//   API = 'API',
//   EMAIL = 'EMAIL',
//   IMPORT = 'IMPORT',
//   MOBILE = 'MOBILE',
// }

// /** Visibility of a report comment. */
// export enum CommentType {
//   PUBLIC = 'PUBLIC',
//   INTERNAL = 'INTERNAL',
//   ADMIN_ONLY = 'ADMIN_ONLY',
//   SYSTEM = 'SYSTEM',
// }

// /** Moderation status of a comment. */
// export enum ModerationStatus {
//   PENDING = 'PENDING',
//   APPROVED = 'APPROVED',
//   REJECTED = 'REJECTED',
//   EDITED = 'EDITED',
// }

// /** Access level of a file attachment. */
// export enum AttachmentAccessLevel {
//   PRIVATE = 'PRIVATE',
//   INTERNAL = 'INTERNAL',
//   PUBLIC = 'PUBLIC',
// }

// /** Roles in report collaboration. */
// export enum CollaborationRole {
//   OWNER = 'OWNER',
//   CO_AUTHOR = 'CO_AUTHOR',
//   REVIEWER = 'REVIEWER',
// }

// /** Status of a collaboration invitation. */
// export enum CollaborationStatus {
//   PENDING = 'PENDING',
//   ACTIVE = 'ACTIVE',
//   DECLINED = 'DECLINED',
//   REMOVED = 'REMOVED',
// }

// /** Types of messages in conversations. */
// export enum MessageType {
//   TEXT = 'TEXT',
//   ATTACHMENT = 'ATTACHMENT',
// }

// // ============================================================================
// // ENUMS - Updated to match database schema
// // ============================================================================

// export enum AccountStatus {
//   PENDING_VERIFICATION = 'PENDING_VERIFICATION',
//   ACTIVE = 'ACTIVE',
//   SUSPENDED = 'SUSPENDED',
//   LOCKED = 'LOCKED',
//   DEACTIVATED = 'DEACTIVATED',
//   UNDER_REVIEW = 'UNDER_REVIEW',
//   BANNED = 'BANNED',
// }

// export enum YemeniVerificationLevel {
//   NONE = 'NONE',
//   BASIC = 'BASIC',
//   ACADEMIC = 'ACADEMIC',
//   FULL = 'FULL',
//   GOVERNMENT = 'GOVERNMENT',
// }

// export enum ProgramStatus {
//   DRAFT = 'DRAFT',
//   ACTIVE = 'ACTIVE',
//   PAUSED = 'PAUSED',
//   CLOSED = 'CLOSED',
//   ARCHIVED = 'ARCHIVED',
// }

// export enum ProgramVisibility {
//   PUBLIC = 'PUBLIC',
//   PRIVATE = 'PRIVATE',
//   YEMENI_ONLY = 'YEMENI_ONLY',
//   ACADEMIC_ONLY = 'ACADEMIC_ONLY',
//   INVITE_ONLY = 'INVITE_ONLY',
// }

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

// export enum Severity {
//   CRITICAL = 'CRITICAL',
//   HIGH = 'HIGH',
//   MEDIUM = 'MEDIUM',
//   LOW = 'LOW',
//   INFORMATIONAL = 'INFORMATIONAL',
//   NONE = 'NONE',
// }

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

// export enum PaymentMethodType {
//   BANK_TRANSFER_YEMEN = 'BANK_TRANSFER_YEMEN',
//   WESTERN_UNION = 'WESTERN_UNION',
//   CRYPTO = 'CRYPTO',
//   YEMENI_MOBILE_WALLET = 'YEMENI_MOBILE_WALLET',
//   BANK_TRANSFER_INTERNATIONAL = 'BANK_TRANSFER_INTERNATIONAL',
//   // Aliases for backward compatibility
//   BANK_YEMEN = 'BANK_TRANSFER_YEMEN',
//   MOBILE_WALLET = 'YEMENI_MOBILE_WALLET',
// }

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

// export enum SupportTicketStatus {
//   OPEN = 'OPEN',
//   IN_PROGRESS = 'IN_PROGRESS',
//   WAITING_ON_USER = 'WAITING_ON_USER',
//   RESOLVED = 'RESOLVED',
//   CLOSED = 'CLOSED',
// }

// export enum SupportTicketCategory {
//   ACCOUNT = 'ACCOUNT',
//   REPORT = 'REPORT',
//   BOUNTY = 'BOUNTY',
//   PAYMENT = 'PAYMENT',
//   TECHNICAL = 'TECHNICAL',
//   OTHER = 'OTHER',
// }

// export enum DisputeStatus {
//   OPEN = 'OPEN',
//   IN_REVIEW = 'IN_REVIEW',
//   ESCALATED = 'ESCALATED',
//   RESOLVED = 'RESOLVED',
//   CLOSED = 'CLOSED',
// }

// export enum DisputePriority {
//   LOW = 'LOW',
//   MEDIUM = 'MEDIUM',
//   HIGH = 'HIGH',
// }

// export enum JobStatus {
//   PENDING = 'PENDING',
//   QUEUED = 'QUEUED',
//   RUNNING = 'RUNNING',
//   COMPLETED = 'COMPLETED',
//   FAILED = 'FAILED',
//   CANCELLED = 'CANCELLED',
//   RETRYING = 'RETRYING',
// }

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
//   REINDEX_AUDIT = 'REINDEX_AUDIT',
//   SCAN_FILE = 'SCAN_FILE',
// }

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

// export enum FileScanStatus {
//   PENDING = 'PENDING',
//   SCANNING = 'SCANNING',
//   CLEAN = 'CLEAN',
//   INFECTED = 'INFECTED',
//   FAILED = 'FAILED',
// }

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

// export enum SecurityEventCategory {
//   AUTHENTICATION = 'AUTHENTICATION',
//   AUTHORIZATION = 'AUTHORIZATION',
//   DATA_ACCESS = 'DATA_ACCESS',
//   DATA_MODIFICATION = 'DATA_MODIFICATION',
//   SYSTEM = 'SYSTEM',
//   NETWORK = 'NETWORK',
//   COMPLIANCE = 'COMPLIANCE',
// }

// export enum SecurityEventSeverity {
//   CRITICAL = 'CRITICAL',
//   HIGH = 'HIGH',
//   MEDIUM = 'MEDIUM',
//   LOW = 'LOW',
//   INFO = 'INFO',
// }

// export enum SecurityEventStatus {
//   OPEN = 'OPEN',
//   INVESTIGATING = 'INVESTIGATING',
//   CONTAINED = 'CONTAINED',
//   RESOLVED = 'RESOLVED',
//   FALSE_POSITIVE = 'FALSE_POSITIVE',
// }

// export enum BackupFrequency {
//   HOURLY = 'HOURLY',
//   DAILY = 'DAILY',
//   WEEKLY = 'WEEKLY',
//   MONTHLY = 'MONTHLY',
//   CUSTOM = 'CUSTOM',
// }

// export enum BackupType {
//   FULL = 'FULL',
//   INCREMENTAL = 'INCREMENTAL',
//   DIFFERENTIAL = 'DIFFERENTIAL',
// }

// export enum BackupStatus {
//   IN_PROGRESS = 'IN_PROGRESS',
//   COMPLETED = 'COMPLETED',
//   FAILED = 'FAILED',
//   VERIFYING = 'VERIFYING',
//   RESTORING = 'RESTORING',
//   VERIFIED = 'VERIFIED',
//   RESTORED = 'RESTORED',
// }

// export enum DataRetentionAction {
//   ARCHIVE = 'ARCHIVE',
//   DELETE = 'DELETE',
//   ANONYMIZE = 'ANONYMIZE',
//   ENCRYPT = 'ENCRYPT',
//   REVIEW = 'REVIEW',
// }

// export enum ComplianceRecordStatus {
//   PENDING = 'PENDING',
//   PROCESSING = 'PROCESSING',
//   COMPLETED = 'COMPLETED',
//   FAILED = 'FAILED',
//   CANCELLED = 'CANCELLED',
// }

// export enum ComplianceRecordType {
//   GDPR_REQUEST = 'GDPR_REQUEST',
//   DATA_RETENTION = 'DATA_RETENTION',
//   AUDIT_TRAIL = 'AUDIT_TRAIL',
//   INCIDENT_REPORT = 'INCIDENT_REPORT',
//   POLICY_ACKNOWLEDGMENT = 'POLICY_ACKNOWLEDGMENT',
//   YEMENI_REGULATORY = 'YEMENI_REGULATORY',
// }

// export enum PermissionRiskLevel {
//   CRITICAL = 'CRITICAL',
//   HIGH = 'HIGH',
//   MEDIUM = 'MEDIUM',
//   LOW = 'LOW',
//   INFO = 'INFO',
// }

// export enum ScopeType {
//   GLOBAL = 'GLOBAL',
//   INSTITUTION = 'INSTITUTION',
//   PROGRAM = 'PROGRAM',
// }

// export enum SearchEntityType {
//   REPORT = 'REPORT',
//   USER = 'USER',
//   INSTITUTION = 'INSTITUTION',
//   PROGRAM = 'PROGRAM',
//   BOUNTY = 'BOUNTY',
//   DISPUTE = 'DISPUTE',
//   TICKET = 'TICKET',
// }

// export enum ExportFormat {
//   CSV = 'CSV',
//   JSON = 'JSON',
//   EXCEL = 'EXCEL',
//   PDF = 'PDF',
// }

// export enum BulkOperationStatus {
//   PENDING = 'PENDING',
//   PROCESSING = 'PROCESSING',
//   COMPLETED = 'COMPLETED',
//   FAILED = 'FAILED',
//   CANCELLED = 'CANCELLED',
// }

// export enum NotificationChannel {
//   EMAIL = 'EMAIL',
//   SMS = 'SMS',
//   PUSH = 'PUSH',
//   IN_APP = 'IN_APP',
//   TELEGRAM = 'TELEGRAM',
//   WEBHOOK = 'WEBHOOK',
// }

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

// export enum PaymentGatewayProvider {
//   BANK_YEMEN = 'BANK_YEMEN',
//   WESTERN_UNION = 'WESTERN_UNION',
//   CRYPTO = 'CRYPTO',
//   MOBILE_WALLET = 'MOBILE_WALLET',
//   STRIPE = 'STRIPE',
//   PAYPAL = 'PAYPAL',
// }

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

// export enum VerificationMethod {
//   EMAIL_DOMAIN = 'EMAIL_DOMAIN',
//   STUDENT_PORTAL = 'STUDENT_PORTAL',
//   MANUAL = 'MANUAL',
//   MINISTRY_DATABASE = 'MINISTRY_DATABASE',
//   UNIVERSITY_SEAL = 'UNIVERSITY_SEAL',
// }

// export enum AnomalyRuleType {
//   THRESHOLD = 'THRESHOLD',
//   PATTERN = 'PATTERN',
//   MACHINE_LEARNING = 'MACHINE_LEARNING',
//   COMPOSITE = 'COMPOSITE',
//   YEMENI_COMPLIANCE = 'YEMENI_COMPLIANCE',
// }

// export enum KeyState {
//   CREATING = 'CREATING',
//   ACTIVE = 'ACTIVE',
//   ROTATING = 'ROTATING',
//   INACTIVE = 'INACTIVE',
//   DELETED = 'DELETED',
// }

// // ============================================================================
// // ADDITIONAL ENUMS FROM DATABASE SCHEMA
// // ============================================================================

// export enum InstitutionVerificationStatus {
//   PENDING = 'PENDING',
//   VERIFIED = 'VERIFIED',
//   REJECTED = 'REJECTED',
//   SUSPENDED = 'SUSPENDED',
//   BANNED = 'BANNED',
// }

// export enum InstitutionMembershipType {
//   OWNER = 'OWNER',
//   ADMIN = 'ADMIN',
//   SECURITY_TEAM = 'SECURITY_TEAM',
//   REVIEWER = 'REVIEWER',
//   MEMBER = 'MEMBER',
//   VIEWER = 'VIEWER',
// }

// export enum DisclosureStatus {
//   PRIVATE = 'PRIVATE',
//   DISCLOSED = 'DISCLOSED',
//   PLANNED_DISCLOSURE = 'PLANNED_DISCLOSURE',
//   NEVER_DISCLOSE = 'NEVER_DISCLOSE',
//   COORDINATED = 'COORDINATED',
// }

// export enum SensitivityLevel {
//   NORMAL = 'NORMAL',
//   CONFIDENTIAL = 'CONFIDENTIAL',
//   SECRET = 'SECRET',
//   TOP_SECRET = 'TOP_SECRET',
// }

// export enum BankAccountType {
//   SAVINGS = 'SAVINGS',
//   CHECKING = 'CHECKING',
//   CURRENT = 'CURRENT',
//   SALARY = 'SALARY',
// }

// export enum NationalIdType {
//   YEMENI_NATIONAL_ID = 'YEMENI_NATIONAL_ID',
//   PASSPORT = 'PASSPORT',
//   RESIDENCE_PERMIT = 'RESIDENCE_PERMIT',
// }

// export enum KycLevel {
//   BASIC = 'BASIC',
//   ENHANCED = 'ENHANCED',
//   FULL = 'FULL',
// }

// export enum AcademicVerificationStatus {
//   PENDING = 'PENDING',
//   VERIFIED = 'VERIFIED',
//   REJECTED = 'REJECTED',
//   EXPIRED = 'EXPIRED',
//   REVOKED = 'REVOKED',
// }

// export enum RegulatoryReportType {
//   MONTHLY_TRANSACTIONS = 'MONTHLY_TRANSACTIONS',
//   QUARTERLY_COMPLIANCE = 'QUARTERLY_COMPLIANCE',
//   ANNUAL_AUDIT = 'ANNUAL_AUDIT',
//   SUSPICIOUS_ACTIVITY = 'SUSPICIOUS_ACTIVITY',
//   DATA_BREACH = 'DATA_BREACH',
//   PAYMENT_DISCREPANCY = 'PAYMENT_DISCREPANCY',
//   UPON_REQUEST = 'UPON_REQUEST',
// }

// export enum RegulatoryReportStatus {
//   DRAFT = 'DRAFT',
//   READY = 'READY',
//   SUBMITTED = 'SUBMITTED',
//   ACKNOWLEDGED = 'ACKNOWLEDGED',
//   REJECTED = 'REJECTED',
// }

// export enum SecurityLevel {
//   STANDARD = 'STANDARD',
//   ELEVATED = 'ELEVATED',
//   HIGH = 'HIGH',
//   CRITICAL = 'CRITICAL',
// }

// export enum ReportSource {
//   WEB = 'WEB',
//   API = 'API',
//   EMAIL = 'EMAIL',
//   IMPORT = 'IMPORT',
//   MOBILE = 'MOBILE',
// }

// export enum CommentType {
//   PUBLIC = 'PUBLIC',
//   INTERNAL = 'INTERNAL',
//   ADMIN_ONLY = 'ADMIN_ONLY',
//   SYSTEM = 'SYSTEM',
// }

// export enum ModerationStatus {
//   PENDING = 'PENDING',
//   APPROVED = 'APPROVED',
//   REJECTED = 'REJECTED',
//   EDITED = 'EDITED',
// }

// export enum AttachmentAccessLevel {
//   PRIVATE = 'PRIVATE',
//   INTERNAL = 'INTERNAL',
//   PUBLIC = 'PUBLIC',
// }

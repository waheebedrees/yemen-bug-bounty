import { DataSource, DataSourceOptions } from 'typeorm';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';

import * as dotenv from 'dotenv';

import * as entities from '../entities'; // adjust path to your entities index
import { entityClasses } from '../entities';
dotenv.config();
import {
  ScopeType,
  PermissionRiskLevel,
  NotificationChannel,
  AccountStatus,
  SecurityLevel,
} from 'src/common/enums';

import * as bcrypt from 'bcrypt';

/**
 * Define roles with their properties.
 * - code: unique identifier used in the application
 * - name: display name
 * - nameAr: Arabic display name (optional)
 * - description: role description
 * - isSystemRole: true for built-in roles
 * - isDefault: if true, new users may be assigned this role by default
 * - precedence: lower number = higher priority (used for authorization checks)
 */
export const ROLES_DATA: Partial<entities.SystemRole>[] = [
  {
    roleCode: 'PLATFORM_ADMIN',
    roleName: 'Platform Administrator',
    roleNameArabic: 'مدير المنصة',
    description: 'Full system access and management',
    isSystemRole: true,
    isDefaultRole: false,
    precedenceLevel: 10,
    requiresYemeniVerification: false,
    verificationLevelRequired: 'NONE',
    isActive: true,
  },
  {
    roleCode: 'SECURITY_ANALYST',
    roleName: 'Security Analyst',
    roleNameArabic: 'محلل أمني',
    description: 'Review and triage vulnerability reports',
    isSystemRole: true,
    isDefaultRole: false,
    precedenceLevel: 20,
    requiresYemeniVerification: false,
    verificationLevelRequired: 'NONE',
    isActive: true,
  },
  {
    roleCode: 'COMPLIANCE_OFFICER',
    roleName: 'Compliance Officer',
    roleNameArabic: 'مسؤول الامتثال',
    description: 'Monitor compliance with Yemeni regulations',
    isSystemRole: true,
    isDefaultRole: false,
    precedenceLevel: 30,
    requiresYemeniVerification: true,
    verificationLevelRequired: 'FULL',
    isActive: true,
  },
  {
    roleCode: 'YEMENI_AUDITOR',
    roleName: 'Yemeni Regulatory Auditor',
    roleNameArabic: 'مدقق يمني',
    description: 'Access Yemeni compliance data and reports',
    isSystemRole: true,
    isDefaultRole: false,
    precedenceLevel: 40,
    requiresYemeniVerification: true,
    verificationLevelRequired: 'FULL',
    isActive: true,
  },
  {
    roleCode: 'INSTITUTION_OWNER',
    roleName: 'Institution Owner',
    roleNameArabic: 'مالك المؤسسة',
    description: 'Full control over institution and programs',
    isSystemRole: true,
    isDefaultRole: false,
    precedenceLevel: 50,
    requiresYemeniVerification: false,
    verificationLevelRequired: 'NONE',
    isActive: true,
  },
  {
    roleCode: 'INSTITUTION_ADMIN',
    roleName: 'Institution Administrator',
    roleNameArabic: 'مدير المؤسسة',
    description: 'Manage institution settings and members',
    isSystemRole: true,
    isDefaultRole: false,
    precedenceLevel: 60,
    requiresYemeniVerification: false,
    verificationLevelRequired: 'NONE',
    isActive: true,
  },
  {
    roleCode: 'INSTITUTION_SECURITY',
    roleName: 'Security Team Member',
    roleNameArabic: 'عضو فريق الأمن',
    description: 'Triage and respond to vulnerability reports',
    isSystemRole: true,
    isDefaultRole: false,
    precedenceLevel: 70,
    requiresYemeniVerification: false,
    verificationLevelRequired: 'NONE',
    isActive: true,
  },
  {
    roleCode: 'INSTITUTION_VIEWER',
    roleName: 'Institution Viewer',
    roleNameArabic: 'مشاهد المؤسسة',
    description: 'View-only access to institution data',
    isSystemRole: true,
    isDefaultRole: false,
    precedenceLevel: 80,
    requiresYemeniVerification: false,
    verificationLevelRequired: 'NONE',
    isActive: true,
  },
  {
    roleCode: 'YEMENI_RESEARCHER',
    roleName: 'Yemeni Security Researcher',
    roleNameArabic: 'باحث أمني يمني',
    description: 'Submit vulnerability reports to Yemeni institutions',
    isSystemRole: true,
    isDefaultRole: true,
    precedenceLevel: 100,
    requiresYemeniVerification: true,
    verificationLevelRequired: 'BASIC',
    isActive: true,
  },
  {
    roleCode: 'ACADEMIC_RESEARCHER',
    roleName: 'Academic Researcher',
    roleNameArabic: 'باحث أكاديمي',
    description: 'Yemeni academic security researcher',
    isSystemRole: true,
    isDefaultRole: false,
    precedenceLevel: 90,
    requiresYemeniVerification: true,
    verificationLevelRequired: 'ACADEMIC',
    isActive: true,
  },
  {
    roleCode: 'YEMENI_COMPLIANCE_MANAGER',
    roleName: 'Yemeni Compliance Manager',
    roleNameArabic: 'مدير الامتثال اليمني',
    description: 'Manage Yemeni regulatory compliance',
    isSystemRole: true,
    isDefaultRole: false,
    precedenceLevel: 25,
    requiresYemeniVerification: true,
    verificationLevelRequired: 'FULL',
    isActive: true,
  },
  {
    roleCode: 'YEMENI_BANKING_OFFICER',
    roleName: 'Yemeni Banking Officer',
    roleNameArabic: 'مسؤول البنوك اليمنية',
    description: 'Handle Yemeni banking compliance',
    isSystemRole: true,
    isDefaultRole: false,
    precedenceLevel: 35,
    requiresYemeniVerification: true,
    // verificationLevelRequired: 'FULL',
    isActive: true,
  },
];

/**
 * Define permissions with their properties.
 * - code: unique permission identifier (e.g., 'user:create')
 * - name: display name
 * - category: one of the predefined categories
 * - riskLevel: critical/high/medium/low/info
 * - requiresYemenClearance: whether this permission needs Yemen clearance
 * - minimumClearanceLevel: required clearance level
 */

export const PERMISSIONS_DATA: Partial<entities.Permission>[] = [
  // Yemeni Compliance
  {
    permissionCode: 'yemeni:view_compliance',
    permissionName: 'View Yemeni Compliance Data',
    permissionCategory: 'YEMENI_COMPLIANCE',
    riskLevel: PermissionRiskLevel.HIGH,
    description: 'Access Yemeni regulatory compliance information',
    isActive: true,
  },
  {
    permissionCode: 'yemeni:manage_compliance',
    permissionName: 'Manage Yemeni Compliance',
    permissionCategory: 'YEMENI_COMPLIANCE',
    riskLevel: PermissionRiskLevel.CRITICAL,
    description: 'Manage Yemeni regulatory compliance settings',
    isActive: true,
  },
  {
    permissionCode: 'yemeni:approve_researcher',
    permissionName: 'Approve Yemeni Researcher',
    permissionCategory: 'YEMENI_COMPLIANCE',
    riskLevel: PermissionRiskLevel.HIGH,
    description: 'Approve Yemeni researcher verification',
    isActive: true,
  },
  {
    permissionCode: 'yemeni:view_banking',
    permissionName: 'View Yemeni Banking Details',
    permissionCategory: 'YEMENI_COMPLIANCE',
    riskLevel: PermissionRiskLevel.CRITICAL,
    description: 'Access Yemeni banking compliance information',
    isActive: true,
  },
  {
    permissionCode: 'yemeni:generate_reports',
    permissionName: 'Generate Yemeni Reports',
    permissionCategory: 'YEMENI_COMPLIANCE',
    riskLevel: PermissionRiskLevel.MEDIUM,
    description: 'Generate regulatory reports for Yemeni authorities',
    isActive: true,
  },
  // User Management
  {
    permissionCode: 'user:create',
    permissionName: 'Create User',
    permissionCategory: 'USER_MANAGEMENT',
    riskLevel: PermissionRiskLevel.MEDIUM,
    description: 'Create new user accounts',
    isActive: true,
  },
  {
    permissionCode: 'user:read',
    permissionName: 'View Users',
    permissionCategory: 'USER_MANAGEMENT',
    riskLevel: PermissionRiskLevel.LOW,
    description: 'View user profiles and information',
    isActive: true,
  },
  {
    permissionCode: 'user:update',
    permissionName: 'Update Users',
    permissionCategory: 'USER_MANAGEMENT',
    riskLevel: PermissionRiskLevel.MEDIUM,
    description: 'Modify user account information',
    isActive: true,
  },
  {
    permissionCode: 'user:delete',
    permissionName: 'Delete Users',
    permissionCategory: 'USER_MANAGEMENT',
    riskLevel: PermissionRiskLevel.HIGH,
    description: 'Permanently delete user accounts',
    isActive: true,
  },
  {
    permissionCode: 'user:suspend',
    permissionName: 'Suspend Users',
    permissionCategory: 'USER_MANAGEMENT',
    riskLevel: PermissionRiskLevel.HIGH,
    description: 'Temporarily suspend user accounts',
    isActive: true,
  },
  {
    permissionCode: 'user:verify_yemeni',
    permissionName: 'Verify Yemeni Users',
    permissionCategory: 'USER_MANAGEMENT',
    riskLevel: PermissionRiskLevel.HIGH,
    description: 'Verify Yemeni researcher status',
    isActive: true,
  },
  // Report Management
  {
    permissionCode: 'report:create',
    permissionName: 'Submit Report',
    permissionCategory: 'REPORT_MANAGEMENT',
    riskLevel: PermissionRiskLevel.LOW,
    description: 'Submit vulnerability reports',
    isActive: true,
  },
  {
    permissionCode: 'report:read',
    permissionName: 'View Reports',
    permissionCategory: 'REPORT_MANAGEMENT',
    riskLevel: PermissionRiskLevel.MEDIUM,
    description: 'View vulnerability reports',
    isActive: true,
  },
  {
    permissionCode: 'report:update',
    permissionName: 'Update Reports',
    permissionCategory: 'REPORT_MANAGEMENT',
    riskLevel: PermissionRiskLevel.MEDIUM,
    description: 'Modify report information',
    isActive: true,
  },
  {
    permissionCode: 'report:triage',
    permissionName: 'Triage Reports',
    permissionCategory: 'REPORT_MANAGEMENT',
    riskLevel: PermissionRiskLevel.MEDIUM,
    description: 'Change report status and priority',
    isActive: true,
  },
  {
    permissionCode: 'report:assign',
    permissionName: 'Assign Reports',
    permissionCategory: 'REPORT_MANAGEMENT',
    riskLevel: PermissionRiskLevel.LOW,
    description: 'Assign reports to team members',
    isActive: true,
  },
  // Institution Management
  {
    permissionCode: 'institution:create',
    permissionName: 'Create Institution',
    permissionCategory: 'INSTITUTION_MANAGEMENT',
    riskLevel: PermissionRiskLevel.HIGH,
    description: 'Register new institutions',
    isActive: true,
  },
  {
    permissionCode: 'institution:read:any',
    permissionName: 'Create Institution',
    permissionCategory: 'INSTITUTION_MANAGEMENT',
    riskLevel: PermissionRiskLevel.HIGH,
    description: 'Register new institutions',
    isActive: true,
  },
  {
    permissionCode: 'institution:read:own',
    permissionName: 'own Institution',
    permissionCategory: 'INSTITUTION_MANAGEMENT',
    riskLevel: PermissionRiskLevel.HIGH,
    description: 'Register new institutions',
    isActive: true,
  },
  {
    permissionCode: 'institution:any',
    permissionName: 'Create Institution',
    permissionCategory: 'INSTITUTION_MANAGEMENT',
    riskLevel: PermissionRiskLevel.HIGH,
    description: 'Register new institutions',
    isActive: true,
  },
  {
    permissionCode: 'institution:read',
    permissionName: 'View Institutions',
    permissionCategory: 'INSTITUTION_MANAGEMENT',
    riskLevel: PermissionRiskLevel.LOW,
    description: 'View institution details',
    isActive: true,
  },
  {
    permissionCode: 'institution:update',
    permissionName: 'Update Institutions',
    permissionCategory: 'INSTITUTION_MANAGEMENT',
    riskLevel: PermissionRiskLevel.HIGH,
    description: 'Modify institution information',
    isActive: true,
  },
  {
    permissionCode: 'program:create',
    permissionName: 'Create Program',
    permissionCategory: 'INSTITUTION_MANAGEMENT',
    riskLevel: PermissionRiskLevel.HIGH,
    description: 'Create bounty programs',
    isActive: true,
  },
  {
    permissionCode: 'program:manage',
    permissionName: 'Manage Programs',
    permissionCategory: 'INSTITUTION_MANAGEMENT',
    riskLevel: PermissionRiskLevel.HIGH,
    description: 'Modify bounty programs',
    isActive: true,
  },
  // Bounty Management
  {
    permissionCode: 'bounty:create',
    permissionName: 'Create Bounty',
    permissionCategory: 'BOUNTY_MANAGEMENT',
    riskLevel: PermissionRiskLevel.HIGH,
    description: 'Create bounty offers',
    isActive: true,
  },
  {
    permissionCode: 'bounty:approve',
    permissionName: 'Approve Bounty',
    permissionCategory: 'BOUNTY_MANAGEMENT',
    riskLevel: PermissionRiskLevel.CRITICAL,
    description: 'Approve bounty payments',
    isActive: true,
  },
  {
    permissionCode: 'bounty:pay',
    permissionName: 'Process Payment',
    permissionCategory: 'BOUNTY_MANAGEMENT',
    riskLevel: PermissionRiskLevel.CRITICAL,
    description: 'Process bounty payments',
    isActive: true,
  },
  {
    permissionCode: 'bounty:view',
    permissionName: 'View Bounties',
    permissionCategory: 'BOUNTY_MANAGEMENT',
    riskLevel: PermissionRiskLevel.MEDIUM,
    description: 'View bounty information',
    isActive: true,
  },

  {
    permissionCode: 'notification:send',
    permissionName: 'Send Notifications',
    permissionCategory: 'NOTIFICATION',
    riskLevel: PermissionRiskLevel.MEDIUM,
  },
  {
    permissionCode: 'notification:send:email',
    permissionName: 'Send Email Notifications',
    permissionCategory: 'NOTIFICATION',
    riskLevel: PermissionRiskLevel.MEDIUM,
  },
  {
    permissionCode: 'notification:send:sms',
    permissionName: 'Send SMS Notifications',
    permissionCategory: 'NOTIFICATION',
    riskLevel: PermissionRiskLevel.MEDIUM,
  },
  {
    permissionCode: 'notification:send:push',
    permissionName: 'Send Push Notifications',
    permissionCategory: 'NOTIFICATION',
    riskLevel: PermissionRiskLevel.MEDIUM,
  },
  {
    permissionCode: 'notification:send:in-app',
    permissionName: 'Send In-App Notifications',
    permissionCategory: 'NOTIFICATION',
    riskLevel: PermissionRiskLevel.LOW,
  },
  {
    permissionCode: 'notification:send:webhook',
    permissionName: 'Send Webhook Notifications',
    permissionCategory: 'NOTIFICATION',
    riskLevel: PermissionRiskLevel.LOW,
  },
  {
    permissionCode: 'notification:list',
    permissionName: 'List Notifications',
    permissionCategory: 'NOTIFICATION',
    riskLevel: PermissionRiskLevel.LOW,
  },
  {
    permissionCode: 'notification:read',
    permissionName: 'Read Notifications',
    permissionCategory: 'NOTIFICATION',
    riskLevel: PermissionRiskLevel.LOW,
  },
  {
    permissionCode: 'notification:retry',
    permissionName: 'Retry Failed Notifications',
    permissionCategory: 'NOTIFICATION',
    riskLevel: PermissionRiskLevel.MEDIUM,
  },
  {
    permissionCode: 'notification:delete',
    permissionName: 'Delete Notifications',
    permissionCategory: 'NOTIFICATION',
    riskLevel: PermissionRiskLevel.MEDIUM,
  },
  // Template permissions
  {
    permissionCode: 'notification:template:list',
    permissionName: 'List Templates',
    permissionCategory: 'NOTIFICATION',
    riskLevel: PermissionRiskLevel.LOW,
  },
  {
    permissionCode: 'notification:template:read',
    permissionName: 'Read Templates',
    permissionCategory: 'NOTIFICATION',
    riskLevel: PermissionRiskLevel.LOW,
  },
  {
    permissionCode: 'notification:template:create',
    permissionName: 'Create Templates',
    permissionCategory: 'NOTIFICATION',
    riskLevel: PermissionRiskLevel.HIGH,
  },
  {
    permissionCode: 'notification:template:update',
    permissionName: 'Update Templates',
    permissionCategory: 'NOTIFICATION',
    riskLevel: PermissionRiskLevel.HIGH,
  },
  {
    permissionCode: 'notification:template:delete',
    permissionName: 'Delete Templates',
    permissionCategory: 'NOTIFICATION',
    riskLevel: PermissionRiskLevel.HIGH,
  },
];

/**
 * Define which permissions belong to which roles.
 * For each role, list permission codes that should be granted.
 * This is a simple mapping; we can expand it later via admin UI.
 */

export const ROLE_PERMISSIONS_MAP: Record<string, string[]> = {
  PLATFORM_ADMIN: [
    'yemeni:view_compliance',
    'yemeni:manage_compliance',
    'yemeni:approve_researcher',
    'yemeni:view_banking',
    'yemeni:generate_reports',
    'user:create',
    'user:read',
    'user:update',
    'user:delete',
    'user:suspend',
    'user:verify_yemeni',
    'report:create',
    'report:read',
    'report:update',
    'report:triage',
    'report:assign',
    
    'institution:any',
    'institution:read:any',
    'institution:read:own',
    'institution:create',
    'institution:read',
    'institution:update',
    'program:create',
    'program:manage',
    'bounty:create',
    'bounty:approve',
    'bounty:pay',
    'bounty:view',
    // Notification permissions
    'notification:send',
    'notification:send:email',
    'notification:send:sms',
    'notification:send:push',
    'notification:send:in-app',
    'notification:send:webhook',
    'notification:list',
    'notification:read',
    'notification:retry',
    'notification:delete',
    'notification:template:list',
    'notification:template:read',
    'notification:template:create',
    'notification:template:update',
    'notification:template:delete',
  ],

  COMPLIANCE_OFFICER: [
    'yemeni:view_compliance',
    'yemeni:manage_compliance',
    'yemeni:approve_researcher',
    'yemeni:view_banking',
    'yemeni:generate_reports',
    'user:read',
    'user:verify_yemeni',
    'report:read',
    'bounty:view',
    // Add notification permissions for compliance officers
    'notification:send',
    'notification:send:email',
    'notification:send:sms',
    'notification:list',
    'notification:read',
  ],

  YEMENI_AUDITOR: [
    'yemeni:view_compliance',
    'yemeni:generate_reports',
    'user:read',
    'report:read',
    // Add notification permissions for auditors
    'notification:list',
    'notification:read',
  ],

  INSTITUTION_OWNER: [
    'institution:read',
    'institution:update',
    'program:create',
    'program:manage',
    'report:read',
    'report:triage',
    'report:assign',
    'bounty:create',
    'bounty:approve',
    'bounty:pay',
    'bounty:view',
    'user:read',
    // Institution owners need to send notifications to their team
    'notification:send',
    'notification:send:email',
    'notification:send:in-app',
    'notification:list',
    'notification:read',
  ],

  INSTITUTION_ADMIN: [
    'institution:read',
    'institution:update',
    'program:create',
    'program:manage',
    'report:read',
    'report:triage',
    'report:assign',
    'bounty:create',
    'bounty:approve',
    'bounty:pay',
    'bounty:view',
    'user:read',
    // Institution admins also need notification permissions
    'notification:send',
    'notification:send:email',
    'notification:send:in-app',
    'notification:list',
    'notification:read',
  ],

  INSTITUTION_SECURITY: [
    'institution:read',
    'program:read',
    'report:read',
    'report:triage',
    'report:assign',
    'bounty:view',
    // Security team might need to send alerts
    'notification:send',
    'notification:send:in-app',
    'notification:list',
    'notification:read',
  ],

  INSTITUTION_VIEWER: [
    'institution:read',
    'program:read',
    'report:read',
    'bounty:view',
    // Viewers can only read notifications
    'notification:list',
    'notification:read',
  ],

  YEMENI_RESEARCHER: [
    'report:create',
    'report:read',
    'bounty:view',
    // Researchers need to receive notifications
    'notification:list',
    'notification:read',
    'notification:list',
    'notification:read',
    'notification:send',
    'notification:send:email',
    'notification:send:sms',
    'notification:send:push',
    'notification:send:in-app',
    'notification:send:webhook',
  ],

  ACADEMIC_RESEARCHER: [
    'report:create',
    'report:read',
    'bounty:view',
    // Academic researchers also need to receive notifications
    'notification:list',
    'notification:read',
    'notification:send',
    'notification:send:email',
    'notification:send:sms',
    'notification:send:push',
    'notification:send:in-app',
    'notification:send:webhook',
  ],

  YEMENI_COMPLIANCE_MANAGER: [
    'yemeni:view_compliance',
    'yemeni:manage_compliance',
    'yemeni:approve_researcher',
    'yemeni:view_banking',
    'yemeni:generate_reports',
    'user:read',
    // Compliance managers need notification permissions
    'notification:send',
    'notification:send:email',
    'notification:send:sms',
    'notification:list',
    'notification:read',
  ],

  YEMENI_BANKING_OFFICER: [
    'yemeni:view_compliance',
    'yemeni:view_banking',
    'yemeni:generate_reports',
    'user:read',
    // Banking officers need notification permissions
    'notification:send',
    'notification:send:sms',
    'notification:list',
    'notification:read',
  ],
};
// Add to your seed-roles-permissions.ts file or create a new seed file

export const NOTIFICATION_TEMPLATES_DATA: Partial<entities.NotificationTemplateEntity>[] =
  [
    {
      templateKey: 'WELCOME_EMAIL',
      templateName: 'Welcome Email',
      templateNameArabic: 'بريد الترحيب',
      description: 'Sent to new users upon registration',
      descriptionArabic: 'يُرسل إلى المستخدمين الجدد عند التسجيل',
      subjectTemplate: 'Welcome to {{appName}}, {{username}}!',
      subjectTemplateArabic: 'مرحباً بك في {{appName}}، {{username}}!',
      bodyTemplate:
        'Hi {{username}},\n\nWelcome to {{appName}}! We are excited to have you on board.\n\nBest regards,\nThe Team',
      bodyTemplateArabic:
        'مرحباً {{username}}،\n\nمرحباً بك في {{appName}}! نحن متحمسون لانضمامك إلينا.\n\nمع تحيات،\nالفريق',
      bodyHtmlTemplate:
        '<h1>Welcome, {{username}}!</h1><p>We are excited to have you on board.</p>',
      bodyHtmlTemplateArabic:
        '<h1>مرحباً {{username}}!</h1><p>نحن متحمسون لانضمامك إلينا.</p>',
      channels: [NotificationChannel.EMAIL, NotificationChannel.IN_APP],
      category: 'auth',
      isActive: true,
    },
    {
      templateKey: 'EMAIL_VERIFICATION',
      templateName: 'Email Verification',
      templateNameArabic: 'التحقق من البريد الإلكتروني',
      description: 'Sent to verify email address',
      descriptionArabic: 'يُرسل للتحقق من عنوان البريد الإلكتروني',
      subjectTemplate: 'Verify your email for {{appName}}',
      subjectTemplateArabic: 'تحقق من بريدك الإلكتروني في {{appName}}',
      bodyTemplate:
        'Hi {{username}},\n\nPlease verify your email by clicking the link below:\n\n{{verificationLink}}\n\nThis link expires in 24 hours.\n\nThanks,\nThe Team',
      bodyTemplateArabic:
        'مرحباً {{username}}،\n\nيرجى التحقق من بريدك الإلكتروني بالضغط على الرابط أدناه:\n\n{{verificationLink}}\n\nتنتهي صلاحية هذا الرابط بعد ٢٤ ساعة.\n\nشكراً،\nالفريق',
      bodyHtmlTemplate:
        '<p>Hi {{username}},</p><p>Please verify your email by clicking <a href="{{verificationLink}}">this link</a>.</p>',
      bodyHtmlTemplateArabic:
        '<p>مرحباً {{username}}،</p><p>يرجى التحقق من بريدك الإلكتروني بالضغط على <a href="{{verificationLink}}">هذا الرابط</a>.</p>',
      channels: [NotificationChannel.EMAIL],
      category: 'auth',
      isActive: true,
    },
    {
      templateKey: 'PASSWORD_RESET',
      templateName: 'Password Reset',
      templateNameArabic: 'إعادة تعيين كلمة المرور',
      description: 'Sent for password reset requests',
      descriptionArabic: 'يُرسل لطلبات إعادة تعيين كلمة المرور',
      subjectTemplate: 'Reset your {{appName}} password',
      subjectTemplateArabic: 'إعادة تعيين كلمة المرور في {{appName}}',
      bodyTemplate:
        'Hi {{username}},\n\nWe received a request to reset your password. Click the link below:\n\n{{resetLink}}\n\nThis link expires in 1 hour.\n\nIf you did not request this, please ignore this email.\n\nThanks,\nThe Team',
      bodyTemplateArabic:
        'مرحباً {{username}}،\n\nلقد تلقينا طلباً لإعادة تعيين كلمة المرور. انقر على الرابط أدناه:\n\n{{resetLink}}\n\nتنتهي صلاحية هذا الرابط بعد ساعة واحدة.\n\nإذا لم تطلب ذلك، يرجى تجاهل هذا البريد.\n\nشكراً،\nالفريق',
      bodyHtmlTemplate:
        '<p>Hi {{username}},</p><p>We received a request to reset your password. Click <a href="{{resetLink}}">here</a> to reset it.</p>',
      bodyHtmlTemplateArabic:
        '<p>مرحباً {{username}}،</p><p>لقد تلقينا طلباً لإعادة تعيين كلمة المرور. انقر <a href="{{resetLink}}">هنا</a> لإعادة تعيينها.</p>',
      channels: [NotificationChannel.EMAIL],
      category: 'auth',
      isActive: true,
    },
    {
      templateKey: 'REPORT_SUBMITTED',
      templateName: 'Report Submitted Notification',
      templateNameArabic: 'إشعار تقديم تقرير',
      description: 'Sent when a new report is submitted',
      descriptionArabic: 'يُرسل عند تقديم تقرير جديد',
      subjectTemplate: 'New report submitted: {{reportTitle}}',
      subjectTemplateArabic: 'تقرير جديد مقدم: {{reportTitle}}',
      bodyTemplate:
        'A new vulnerability report has been submitted to your institution: {{reportTitle}}.\n\nView it here: {{reportUrl}}',
      bodyTemplateArabic:
        'تم تقديم تقرير ثغرة جديد لمؤسستك: {{reportTitle}}.\n\nعرضه هنا: {{reportUrl}}',
      bodyHtmlTemplate:
        '<p>A new vulnerability report has been submitted to your institution: <strong>{{reportTitle}}</strong>.</p><p><a href="{{reportUrl}}">View it here</a></p>',
      bodyHtmlTemplateArabic:
        '<p>تم تقديم تقرير ثغرة جديد لمؤسستك: <strong>{{reportTitle}}</strong>.</p><p><a href="{{reportUrl}}">عرضه هنا</a></p>',
      channels: [NotificationChannel.EMAIL, NotificationChannel.IN_APP],
      category: 'reports',
      isActive: true,
    },
    {
      templateKey: 'REPORT_STATUS_CHANGED',
      templateName: 'Report Status Changed',
      templateNameArabic: 'تغيير حالة التقرير',
      description: 'Sent when report status changes',
      descriptionArabic: 'يُرسل عندما تتغير حالة التقرير',
      subjectTemplate: 'Report status updated: {{reportTitle}}',
      subjectTemplateArabic: 'تحديث حالة التقرير: {{reportTitle}}',
      bodyTemplate:
        'The status of your report "{{reportTitle}}" has changed to {{newStatus}}.\n\nView it here: {{reportUrl}}',
      bodyTemplateArabic:
        'تغيرت حالة تقريرك "{{reportTitle}}" إلى {{newStatus}}.\n\nعرضه هنا: {{reportUrl}}',
      bodyHtmlTemplate:
        '<p>The status of your report "{{reportTitle}}" has changed to <strong>{{newStatus}}</strong>.</p><p><a href="{{reportUrl}}">View it here</a></p>',
      bodyHtmlTemplateArabic:
        '<p>تغيرت حالة تقريرك "{{reportTitle}}" إلى <strong>{{newStatus}}</strong>.</p><p><a href="{{reportUrl}}">عرضه هنا</a></p>',
      channels: [NotificationChannel.EMAIL, NotificationChannel.IN_APP],
      category: 'reports',
      isActive: true,
    },
    {
      templateKey: 'BOUNTY_AWARDED',
      templateName: 'Bounty Awarded',
      templateNameArabic: 'مكافأة ممنوحة',
      description: 'Sent when a bounty is awarded',
      descriptionArabic: 'يُرسل عند منح مكافأة',
      subjectTemplate: 'Bounty awarded for report: {{reportTitle}}',
      subjectTemplateArabic: 'مكافأة للتقرير: {{reportTitle}}',
      bodyTemplate:
        'Congratulations! You have been awarded a bounty of {{amount}} {{currency}} for your report.\n\nView details: {{bountyUrl}}',
      bodyTemplateArabic:
        'تهانينا! لقد حصلت على مكافأة قدرها {{amount}} {{currency}} لتقريرك.\n\nعرض التفاصيل: {{bountyUrl}}',
      bodyHtmlTemplate:
        '<p>Congratulations!</p><p>You have been awarded a bounty of <strong>{{amount}} {{currency}}</strong> for your report.</p><p><a href="{{bountyUrl}}">View details</a></p>',
      bodyHtmlTemplateArabic:
        '<p>تهانينا!</p><p>لقد حصلت على مكافأة قدرها <strong>{{amount}} {{currency}}</strong> لتقريرك.</p><p><a href="{{bountyUrl}}">عرض التفاصيل</a></p>',
      channels: [NotificationChannel.EMAIL, NotificationChannel.IN_APP],
      category: 'bounties',
      isActive: true,
    },
    {
      templateKey: 'PAYMENT_RECEIVED',
      templateName: 'Payment Received',
      templateNameArabic: 'تم استلام الدفع',
      description: 'Sent when payment is received',
      descriptionArabic: 'يُرسل عند استلام الدفع',
      subjectTemplate: 'Payment received: {{amount}} {{currency}}',
      subjectTemplateArabic: 'تم استلام الدفع: {{amount}} {{currency}}',
      bodyTemplate:
        'Your payment of {{amount}} {{currency}} has been successfully processed.\n\nTransaction ID: {{transactionId}}',
      bodyTemplateArabic:
        'تمت معالجة دفعتك بقيمة {{amount}} {{currency}} بنجاح.\n\nمعرف المعاملة: {{transactionId}}',
      bodyHtmlTemplate:
        '<p>Your payment of <strong>{{amount}} {{currency}}</strong> has been successfully processed.</p><p>Transaction ID: {{transactionId}}</p>',
      bodyHtmlTemplateArabic:
        '<p>تمت معالجة دفعتك بقيمة <strong>{{amount}} {{currency}}</strong> بنجاح.</p><p>معرف المعاملة: {{transactionId}}</p>',
      channels: [NotificationChannel.EMAIL, NotificationChannel.IN_APP],
      category: 'payments',
      isActive: true,
    },
    {
      templateKey: 'INSTITUTION_INVITE',
      templateName: 'Institution Invitation',
      templateNameArabic: 'دعوة مؤسسة',
      description: 'Sent when a user is invited to join an institution',
      descriptionArabic: 'يُرسل عند دعوة مستخدم للانضمام إلى مؤسسة',
      subjectTemplate:
        'You have been invited to join {{institutionName}} on {{appName}}',
      subjectTemplateArabic:
        'لقد تلقيت دعوة للانضمام إلى {{institutionName}} على {{appName}}',
      bodyTemplate:
        'Hi,\n\nYou have been invited to join {{institutionName}} on {{appName}}. Click the link below to accept the invitation:\n\n{{inviteLink}}\n\nThis invitation expires in 7 days.\n\nBest regards,\nThe Team',
      bodyTemplateArabic:
        'مرحباً،\n\nلقد تلقيت دعوة للانضمام إلى {{institutionName}} على {{appName}}. انقر على الرابط أدناه لقبول الدعوة:\n\n{{inviteLink}}\n\nتنتهي صلاحية هذه الدعوة بعد 7 أيام.\n\nمع تحيات،\nالفريق',
      bodyHtmlTemplate:
        '<p>Hi,</p><p>You have been invited to join <strong>{{institutionName}}</strong> on {{appName}}. Click the link below to accept the invitation:</p><p><a href="{{inviteLink}}">{{inviteLink}}</a></p><p>This invitation expires in 7 days.</p><p>Best regards,<br>The Team</p>',
      bodyHtmlTemplateArabic:
        '<p>مرحباً،</p><p>لقد تلقيت دعوة للانضمام إلى <strong>{{institutionName}}</strong> على {{appName}}. انقر على الرابط أدناه لقبول الدعوة:</p><p><a href="{{inviteLink}}">{{inviteLink}}</a></p><p>تنتهي صلاحية هذه الدعوة بعد 7 أيام.</p><p>مع تحيات،<br>الفريق</p>',
      channels: [NotificationChannel.EMAIL],
      category: 'institutions',
      isActive: true,
    },
    {
      templateKey: 'YEMENI_COMPLIANCE_UPDATE',
      templateName: 'Yemeni Compliance Update',
      templateNameArabic: 'تحديث الامتثال اليمني',
      description: 'Sent when Yemeni compliance status changes',
      descriptionArabic: 'يُرسل عندما تتغير حالة الامتثال اليمني',
      subjectTemplate: 'Your Yemeni compliance status has been updated',
      subjectTemplateArabic: 'تم تحديث حالة الامتثال اليمني الخاصة بك',
      bodyTemplate:
        'Your Yemeni compliance verification status is now: {{status}}.\n\n{{message}}',
      bodyTemplateArabic:
        'حالة التحقق من الامتثال اليمني الخاصة بك الآن: {{status}}.\n\n{{message}}',
      bodyHtmlTemplate:
        '<p>Your Yemeni compliance verification status is now: <strong>{{status}}</strong>.</p><p>{{message}}</p>',
      bodyHtmlTemplateArabic:
        '<p>حالة التحقق من الامتثال اليمني الخاصة بك الآن: <strong>{{status}}</strong>.</p><p>{{message}}</p>',
      channels: [NotificationChannel.EMAIL, NotificationChannel.IN_APP],
      category: 'compliance',
      isActive: true,
    },
    {
      templateKey: 'SYSTEM_ALERT',
      templateName: 'System Alert',
      templateNameArabic: 'تنبيه النظام',
      description: 'Sent for system alerts',
      descriptionArabic: 'يُرسل لتنبيهات النظام',
      subjectTemplate: 'System Alert: {{alertType}}',
      subjectTemplateArabic: 'تنبيه النظام: {{alertType}}',
      bodyTemplate: '{{message}}',
      bodyTemplateArabic: '{{message}}',
      bodyHtmlTemplate: '<p>{{message}}</p>',
      bodyHtmlTemplateArabic: '<p>{{message}}</p>',
      channels: [NotificationChannel.EMAIL, NotificationChannel.IN_APP],
      category: 'system',
      isActive: true,
    },
  ];

/**
 * Seed function that inserts roles, permissions, and their associations.
 * It uses the `code` fields to determine existence.
 */
export async function seedRolesAndPermissions(dataSource: DataSource) {
  const roleRepo = dataSource.getRepository(entities.SystemRole);
  const permissionRepo = dataSource.getRepository(entities.Permission);
  const rolePermissionRepo = dataSource.getRepository(entities.RolePermission);
  const userRepo = dataSource.getRepository(entities.User);
  const userRoleRepo = dataSource.getRepository(entities.UserRole);

  // Insert roles (skip if code already exists)
  for (const roleData of ROLES_DATA) {
    const existing = await roleRepo.findOneBy({ roleCode: roleData.roleCode });
    if (!existing) {
      const role = roleRepo.create(roleData);
      await roleRepo.save(role);
      console.log(`Created role: ${roleData.roleCode}`);
    } else {
      console.log(`Role ${roleData.roleCode} already exists, skipping.`);
    }
  }

  // Insert permissions (skip if code already exists)
  for (const permData of PERMISSIONS_DATA) {
    const existing = await permissionRepo.findOneBy({
      permissionCode: permData.permissionCode,
    });
    if (!existing) {
      const perm = permissionRepo.create(permData);
      await permissionRepo.save(perm);
      console.log(`Created permission: ${permData.permissionCode}`);
    } else {
      console.log(
        `Permission ${permData.permissionCode} already exists, skipping.`,
      );
    }
  }

  // Fetch all roles and permissions after insertion (to get fresh IDs)
  const allRoles = await roleRepo.find();
  const allPermissions = await permissionRepo.find();
  const roleMap = Object.fromEntries(allRoles.map((r) => [r.roleCode, r.id]));
  const permMap = Object.fromEntries(
    allPermissions.map((p) => [p.permissionCode, p.id]),
  );

  // Assign permissions to roles
  for (const [roleCode, permCodes] of Object.entries(ROLE_PERMISSIONS_MAP)) {
    const roleId = roleMap[roleCode];
    if (!roleId) {
      console.warn(`Role ${roleCode} not found, skipping assignments.`);
      continue;
    }

    for (const permCode of permCodes) {
      const permissionId = permMap[permCode];
      if (!permissionId) {
        console.warn(
          `Permission ${permCode} not found, skipping assignment to role ${roleCode}.`,
        );
        continue;
      }

      // Check if association already exists (avoid duplicates)
      const existing = await rolePermissionRepo.findOneBy({
        roleId,
        permissionId,
        scopeType: ScopeType.GLOBAL,
        scopeId: undefined,
      });
      if (!existing) {
        const rp = rolePermissionRepo.create({
          roleId,
          permissionId,
          scopeType: ScopeType.GLOBAL,
          grantedAt: new Date(),
          isActive: true,
        });
        await rolePermissionRepo.save(rp);
        console.log(`Assigned ${permCode} to ${roleCode}`);
      }
    }
  }

  const templateRepo = dataSource.getRepository(
    entities.NotificationTemplateEntity,
  );

  for (const templateData of NOTIFICATION_TEMPLATES_DATA) {
    const existing = await templateRepo.findOneBy({
      templateKey: templateData.templateKey,
    });

    if (!existing) {
      const template = templateRepo.create(templateData);
      await templateRepo.save(template);
      console.log(
        `✅ Created notification template: ${templateData.templateKey}`,
      );
    } else {
      console.log(
        `⏩ Notification template ${templateData.templateKey} already exists, skipping.`,
      );
    }
  }
  // ========== Insert allowed scopes for roles ==========
  const roleAllowedScopeRepo = dataSource.getRepository(
    entities.RoleAllowedScope,
  );

  // Define which scope types each role is allowed to be assigned in
  const roleAllowedScopes: Record<string, ScopeType[]> = {
    PLATFORM_ADMIN: [ScopeType.GLOBAL],
    SECURITY_ANALYST: [ScopeType.GLOBAL, ScopeType.INSTITUTION],
    COMPLIANCE_OFFICER: [ScopeType.GLOBAL, ScopeType.INSTITUTION],
    YEMENI_AUDITOR: [ScopeType.GLOBAL],
    INSTITUTION_OWNER: [ScopeType.INSTITUTION],
    INSTITUTION_ADMIN: [ScopeType.INSTITUTION],
    INSTITUTION_SECURITY: [ScopeType.INSTITUTION, ScopeType.PROGRAM],
    INSTITUTION_VIEWER: [ScopeType.INSTITUTION, ScopeType.PROGRAM],
    YEMENI_RESEARCHER: [ScopeType.GLOBAL, ScopeType.PROGRAM], // allow GLOBAL and PROGRAM
    ACADEMIC_RESEARCHER: [ScopeType.GLOBAL, ScopeType.PROGRAM],
    YEMENI_COMPLIANCE_MANAGER: [ScopeType.GLOBAL],
    YEMENI_BANKING_OFFICER: [ScopeType.GLOBAL],
  };

  for (const [roleCode, scopes] of Object.entries(roleAllowedScopes)) {
    const roleId = roleMap[roleCode];
    if (!roleId) {
      console.warn(`Role ${roleCode} not found, skipping allowed scopes.`);
      continue;
    }
    for (const scopeType of scopes) {
      const existing = await roleAllowedScopeRepo.findOneBy({
        roleId,
        scopeType,
      });
      if (!existing) {
        const allowed = roleAllowedScopeRepo.create({
          roleId,
          scopeType,
        });
        await roleAllowedScopeRepo.save(allowed);
        console.log(`✅ Allowed ${roleCode} in scope ${scopeType}`);
      } else {
        console.log(
          `⏩ ${roleCode} already allowed in scope ${scopeType}, skipping.`,
        );
      }
    }
  }


  const adminEmail = 'admin@yemen-bug-bounty.ye'
  let adminUser = await userRepo.findOne({ where: { email: adminEmail } });
  const hashedPassword = await bcrypt.hash('admin', 10);

     if (!adminUser) {
     const admin = userRepo.create({
        username: 'admin',
        email: 'admin@yemen-bug-bounty.ye',
        passwordHash: hashedPassword,
        passwordVersion: 1,
        emailHash:"",
        passwordChangedAt: new Date(),
        passwordExpiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
        phoneNumberHash: 'encrypted_phone', // Placeholder
        phoneVerified: true,
        accountStatus: AccountStatus.ACTIVE,
        securityLevel: SecurityLevel.CRITICAL,
        acceptedYemeniTerms: true,
        yemeniTermsVersion: 1,
        yemeniTermsAcceptedAt: new Date(),
        reputationScore: 1000,
      });
      const savedAdmin = await userRepo.save(admin);

      console.debug('Created admin user');
    } else {
    console.debug('Admin user already exists');
    }




   const platformAdminRole = await roleRepo.findOne({ where: { roleCode: 'PLATFORM_ADMIN' } });

    const complianceOfficerRole = await roleRepo.findOne({ where: { roleCode: 'COMPLIANCE_OFFICER' } });
    const yemeniAuditorRole = await roleRepo.findOne({ where: { roleCode: 'YEMENI_AUDITOR' } });
    const yemeniComplianceManagerRole = await roleRepo.findOne({ where: { roleCode: 'YEMENI_COMPLIANCE_MANAGER' } });

    if(platformAdminRole&& adminUser){

      await userRoleRepo.save({
           userId: adminUser.id,
           roleId: platformAdminRole.id,
           scopeType: ScopeType.GLOBAL,
        
           isActive: true,
         });
         console.debug('Assigned PLATFORM_ADMIN role to admin user');
       
    }
  console.log('Seeding completed.');
}

(async () => {
  const dataSourceOptions = {
    type: 'postgres' as const,
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'my_database',
    entities: entityClasses,
    namingStrategy: new SnakeNamingStrategy(),
    synchronize: false,
  };

  const AppDataSource = new DataSource(dataSourceOptions);
  try {
    await AppDataSource.initialize();
    console.log('Database connected');
    await AppDataSource.synchronize(); // this creates tables if they don't exist
    console.log('Schema synchronized');
    await seedRolesAndPermissions(AppDataSource);
    console.log('Seeding complete');
  } catch (error) {
    console.error('Seeding failed:', error);
  } finally {
    await AppDataSource.destroy();
  }
})();

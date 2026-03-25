/**
 * ============================================================================
 * SEED DATA FOR ACCESS CONTROL AND YEMENI‑SPECIFIC ENTITIES
 * ============================================================================
 *
 * This file contains all seed data required to bootstrap the system with:
 * - System roles (platform administrators, compliance officers, researchers, etc.)
 * - Permissions (fine‑grained access rights)
 * - Role‑permission assignments (which permissions each role possesses)
 * - Role‑allowed‑scope assignments (which scope types each role can be used in)
 * - Yemeni universities, banks, and holidays (for compliance and regional context)
 *
 * SECURITY BEST PRACTICES EMBEDDED:
 * 1. **Principle of Least Privilege** – Permissions are granted only as needed.
 * 2. **Separation of Duties** – Roles like COMPLIANCE_OFFICER and YEMENI_AUDITOR
 *    have distinct permissions to prevent conflict of interest.
 * 3. **Audit Readiness** – All assignments can be traced via `granted_by_user_id`,
 *    `assigned_by_user_id`, etc. (system‑assigned seeds use null; in production
 *    you may use a dedicated system user ID).
 * 4. **Yemeni Compliance** – Roles that require Yemeni verification
 *    (`requiresYemeniVerification: true`) enforce regulatory alignment.
 * 5. **Risk‑Aware Permissions** – Each permission has a `riskLevel` (LOW, MEDIUM,
 *    HIGH, CRITICAL) to drive approval workflows.
 * 6. **Explicit Scoping** – RoleAllowedScope ensures roles cannot be abused
 *    outside their intended context (e.g., INSTITUTION_OWNER cannot be assigned
 *    at GLOBAL scope).
 *
 *  USAGE:
 *   Import these arrays into your seeder script and insert them in the correct
 *   order (roles → permissions → role‑permissions → role‑allowed‑scopes → others).
 *   Use the `ROLE_PERMISSIONS_MAP` and `ROLE_ALLOWED_SCOPES_MAP` to link after
 *   retrieving generated UUIDs.
 *
 *  DEPENDENCIES:
 *   - Enums (ScopeType, PermissionRiskLevel) must be defined in `common/enums`.
 *   - Entities: SystemRole, Permission, RolePermission, RoleAllowedScope,
 *     YemeniUniversity, YemeniBank, YemeniHoliday.
 *
 * ============================================================================
 */

import {
  SystemRole,
  Permission,
  YemeniBank,
  YemeniUniversity,
  YemeniHoliday,
} from 'src/database/entities';
import { PermissionRiskLevel, ScopeType } from 'src/common/enums';

// ----------------------------------------------------------------------------
// SYSTEM ROLES
// ----------------------------------------------------------------------------

/**
 * Seed data for system roles.
 *
 * Security notes:
 * - `isSystemRole: true` marks built‑in roles that cannot be deleted.
 * - `requiresYemeniVerification` and `verificationLevelRequired` enforce
 *   Yemeni regulatory checks before assignment.
 * - `precedenceLevel` helps resolve permission conflicts (lower number = higher precedence).
 * - Soft deletion is supported via `deleted_at` (not set here).
 */
export const ROLES_DATA: Partial<SystemRole>[] = [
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
    verificationLevelRequired: 'FULL',
    isActive: true,
  },
];

// ----------------------------------------------------------------------------
// PERMISSIONS
// ----------------------------------------------------------------------------

/**
 * Seed data for permissions.
 *
 * Security notes:
 * - `riskLevel` now includes `CRITICAL` for the most sensitive operations.
 * - `requiresYemeniApproval` can be added later if needed (defaults to false).
 * - `permissionCategory` groups permissions for easier management.
 */
export const PERMISSIONS_DATA: Partial<Permission>[] = [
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
// ----------------------------------------------------------------------------
// ROLE ↔ PERMISSION MAPPING (used to populate role_permissions)
// ----------------------------------------------------------------------------

/**
 * Maps each role code to an array of permission codes that the role should have.
 *
 * Security notes:
 * - Permissions are granted only where necessary for the role's function.
 * - The mapping will be used to insert records into `role_permissions` after
 *   roles and permissions have been persisted (with their generated UUIDs).
 * - All role-permission grants are system-assigned (`granted_by_user_id = null`)
 *   and scoped globally by default (scope_type = GLOBAL, scope_id = sentinel).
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
    'institution:create',
    'institution:read',
    'institution:update',
    'program:create',
    'program:manage',
    'bounty:create',
    'bounty:approve',
    'bounty:pay',
    'bounty:view',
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
  ],
  YEMENI_AUDITOR: [
    'yemeni:view_compliance',
    'yemeni:generate_reports',
    'user:read',
    'report:read',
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
  ],
  INSTITUTION_SECURITY: [
    'institution:read',
    'program:read',
    'report:read',
    'report:triage',
    'report:assign',
    'bounty:view',
  ],
  INSTITUTION_VIEWER: [
    'institution:read',
    'program:read',
    'report:read',
    'bounty:view',
  ],
  YEMENI_RESEARCHER: ['report:create', 'report:read', 'bounty:view'],
  ACADEMIC_RESEARCHER: ['report:create', 'report:read', 'bounty:view'],
  YEMENI_COMPLIANCE_MANAGER: [
    'yemeni:view_compliance',
    'yemeni:manage_compliance',
    'yemeni:approve_researcher',
    'yemeni:view_banking',
    'yemeni:generate_reports',
    'user:read',
  ],
  YEMENI_BANKING_OFFICER: [
    'yemeni:view_compliance',
    'yemeni:view_banking',
    'yemeni:generate_reports',
    'user:read',
  ],
};

// ----------------------------------------------------------------------------
// ROLE ↔ ALLOWED SCOPE MAPPING (populates role_allowed_scopes)
// ----------------------------------------------------------------------------

/**
 * Defines which scope types each role is permitted to be assigned in.
 * This enforces the principle of least privilege at the role-assignment level.
 *
 * Security notes:
 * - Platform‑wide roles (e.g., PLATFORM_ADMIN) are restricted to GLOBAL scope.
 * - Institution roles are limited to INSTITUTION and/or PROGRAM scopes.
 * - Researchers may operate globally or per‑institution – here they are global.
 *
 * These entries will be inserted into the `role_allowed_scopes` junction table.
 */
export const ROLE_ALLOWED_SCOPES_MAP: Record<string, ScopeType[]> = {
  PLATFORM_ADMIN: [ScopeType.GLOBAL],
  SECURITY_ANALYST: [ScopeType.GLOBAL],
  COMPLIANCE_OFFICER: [ScopeType.GLOBAL],
  YEMENI_AUDITOR: [ScopeType.GLOBAL],
  INSTITUTION_OWNER: [ScopeType.INSTITUTION, ScopeType.PROGRAM],
  INSTITUTION_ADMIN: [ScopeType.INSTITUTION, ScopeType.PROGRAM],
  INSTITUTION_SECURITY: [ScopeType.INSTITUTION],
  INSTITUTION_VIEWER: [ScopeType.INSTITUTION],
  YEMENI_RESEARCHER: [ScopeType.GLOBAL],
  ACADEMIC_RESEARCHER: [ScopeType.GLOBAL],
  YEMENI_COMPLIANCE_MANAGER: [ScopeType.GLOBAL],
  YEMENI_BANKING_OFFICER: [ScopeType.GLOBAL],
};

// ----------------------------------------------------------------------------
// YEMENI UNIVERSITIES
// ----------------------------------------------------------------------------

/**
 * Seed data for Yemeni universities.
 * Used for researcher verification and academic partnerships.
 */
export const UNIVERSITIES_DATA: Partial<YemeniUniversity>[] = [
  {
    id: 'UOS01',
    name: "University of Sana'a",
    nameArabic: 'جامعة صنعاء',
    governorate: "Sana'a",
    city: "Sana'a",
    universityType: 'PUBLIC',
    accreditationStatus: 'ACCREDITED',
    hasSecurityDepartment: false,
    hasBugBountyProgram: false,
    officialEmailDomain: 'sanaauniversity.edu.ye',
    website: 'https://sanaauniversity.edu.ye',
    isActive: true,
  },
  {
    id: 'AU01',
    name: 'Aden University',
    nameArabic: 'جامعة عدن',
    governorate: 'Aden',
    city: 'Aden',
    universityType: 'PUBLIC',
    accreditationStatus: 'ACCREDITED',
    hasSecurityDepartment: false,
    hasBugBountyProgram: false,
    officialEmailDomain: 'adenuniversity.edu.ye',
    website: 'https://adenuniversity.edu.ye',
    isActive: true,
  },
  {
    id: 'TU01',
    name: 'Taiz University',
    nameArabic: 'جامعة تعز',
    governorate: 'Taiz',
    city: 'Taiz',
    universityType: 'PUBLIC',
    accreditationStatus: 'ACCREDITED',
    hasSecurityDepartment: false,
    hasBugBountyProgram: false,
    officialEmailDomain: 'taizuniversity.edu.ye',
    website: 'https://taizuniversity.edu.ye',
    isActive: true,
  },
  {
    id: 'HU01',
    name: 'Hodeidah University',
    nameArabic: 'جامعة الحديدة',
    governorate: 'Al Hudaydah',
    city: 'Al Hudaydah',
    universityType: 'PUBLIC',
    accreditationStatus: 'ACCREDITED',
    hasSecurityDepartment: false,
    hasBugBountyProgram: false,
    officialEmailDomain: 'hodeidahuniversity.edu.ye',
    website: 'https://hodeidahuniversity.edu.ye',
    isActive: true,
  },
  {
    id: 'IU01',
    name: 'Ibb University',
    nameArabic: 'جامعة إب',
    governorate: 'Ibb',
    city: 'Ibb',
    universityType: 'PUBLIC',
    accreditationStatus: 'ACCREDITED',
    hasSecurityDepartment: false,
    hasBugBountyProgram: false,
    officialEmailDomain: 'ibbuniversity.edu.ye',
    website: 'https://ibbuniversity.edu.ye',
    isActive: true,
  },
  {
    id: 'HU02',
    name: 'Hadramout University',
    nameArabic: 'جامعة حضرموت',
    governorate: 'Hadramaut',
    city: 'Mukalla',
    universityType: 'PUBLIC',
    accreditationStatus: 'ACCREDITED',
    hasSecurityDepartment: false,
    hasBugBountyProgram: false,
    officialEmailDomain: 'hadramoutuniversity.edu.ye',
    website: 'https://hadramoutuniversity.edu.ye',
    isActive: true,
  },
  {
    id: 'DU01',
    name: 'Dhamar University',
    nameArabic: 'جامعة ذمار',
    governorate: 'Dhamar',
    city: 'Dhamar',
    universityType: 'PUBLIC',
    accreditationStatus: 'ACCREDITED',
    hasSecurityDepartment: false,
    hasBugBountyProgram: false,
    officialEmailDomain: 'dhamaruniversity.edu.ye',
    website: 'https://dhamaruniversity.edu.ye',
    isActive: true,
  },
  {
    id: 'AU02',
    name: 'Al-Ahgaff University',
    nameArabic: 'جامعة الأحقاف',
    governorate: 'Hadramaut',
    city: 'Mukalla',
    universityType: 'PRIVATE',
    accreditationStatus: 'ACCREDITED',
    hasSecurityDepartment: false,
    hasBugBountyProgram: false,
    officialEmailDomain: 'alahgaff.edu.ye',
    website: 'https://alahgaff.edu.ye',
    isActive: true,
  },
  {
    id: 'SU01',
    name: 'Saba University',
    nameArabic: 'جامعة سبأ',
    governorate: 'Marib',
    city: 'Marib',
    universityType: 'PRIVATE',
    accreditationStatus: 'ACCREDITED',
    hasSecurityDepartment: false,
    hasBugBountyProgram: false,
    officialEmailDomain: 'sabauniversity.edu.ye',
    website: 'https://sabauniversity.edu.ye',
    isActive: true,
  },
  {
    id: 'QU01',
    name: 'Queen Arwa University',
    nameArabic: 'جامعة الملكة أروى',
    governorate: "Sana'a",
    city: "Sana'a",
    universityType: 'PRIVATE',
    accreditationStatus: 'ACCREDITED',
    hasSecurityDepartment: false,
    hasBugBountyProgram: false,
    officialEmailDomain: 'qu.edu.ye',
    website: 'https://qu.edu.ye',
    isActive: true,
  },
];

// ----------------------------------------------------------------------------
// YEMENI BANKS
// ----------------------------------------------------------------------------

/**
 * Seed data for Yemeni banks.
 * Used for bounty payments and compliance tracking.
 */
export const BANKS_DATA: Partial<YemeniBank>[] = [
  {
    bankCode: 'YCB',
    name: 'Yemen Central Bank',
    nameArabic: 'البنك المركزي اليمني',
    swiftCode: 'YMCBYEAD',
    centralBankLicensed: true,
    supportsInternationalTransfers: true,
    hasMobileWallet: false,
    website: 'https://centralbank.gov.ye',
    isActive: true,
  },
  {
    bankCode: 'BY',
    name: 'Bank of Yemen',
    nameArabic: 'بنك اليمن',
    centralBankLicensed: true,
    supportsInternationalTransfers: false,
    hasMobileWallet: true,
    mobileWalletName: 'Bank of Yemen Wallet',
    website: 'https://bankofyemen.com',
    isActive: true,
  },
  {
    bankCode: 'ICBY',
    name: 'International Bank of Yemen',
    nameArabic: 'البنك اليمني الدولي',
    swiftCode: 'IBYNYEAD',
    centralBankLicensed: true,
    supportsInternationalTransfers: true,
    hasMobileWallet: true,
    mobileWalletName: 'IBY Wallet',
    website: 'https://iby.com.ye',
    isActive: true,
  },
  {
    bankCode: 'CYB',
    name: 'Cooperative & Agricultural Bank',
    nameArabic: 'البنك التعاوني الزراعي',
    centralBankLicensed: true,
    supportsInternationalTransfers: false,
    hasMobileWallet: false,
    website: 'https://cabyemen.com',
    isActive: true,
  },
  {
    bankCode: 'TYB',
    name: 'Tadhamon International Bank',
    nameArabic: 'بنك التضامن الدولي',
    swiftCode: 'TIBYYEAD',
    centralBankLicensed: true,
    supportsInternationalTransfers: true,
    hasMobileWallet: true,
    mobileWalletName: 'Tadhamon Wallet',
    website: 'https://tib.com.ye',
    isActive: true,
  },
  {
    bankCode: 'SIB',
    name: 'Saba Islamic Bank',
    nameArabic: 'بنك سبأ الإسلامي',
    swiftCode: 'SIBYYEAD',
    centralBankLicensed: true,
    supportsInternationalTransfers: true,
    hasMobileWallet: true,
    mobileWalletName: 'SIB Mobile',
    website: 'https://sib.com.ye',
    isActive: true,
  },
  {
    bankCode: 'YCBK',
    name: 'Yemen Commercial Bank',
    nameArabic: 'البنك التجاري اليمني',
    swiftCode: 'YCBKYEAD',
    centralBankLicensed: true,
    supportsInternationalTransfers: true,
    hasMobileWallet: false,
    website: 'https://ycb.com.ye',
    isActive: true,
  },
  {
    bankCode: 'BYC',
    name: 'Yemen and Bahrain Bank',
    nameArabic: 'بنك اليمن والبحرين',
    swiftCode: 'YBBKYEAD',
    centralBankLicensed: true,
    supportsInternationalTransfers: true,
    hasMobileWallet: true,
    mobileWalletName: 'YBB Wallet',
    website: 'https://ybb.com.ye',
    isActive: true,
  },
];

// ----------------------------------------------------------------------------
// YEMENI HOLIDAYS
// ----------------------------------------------------------------------------

/**
 * Seed data for Yemeni public holidays.
 * Used to calculate expected delays in bounty processing and compliance deadlines.
 */
export const HOLIDAYS_DATA: Partial<YemeniHoliday>[] = [
  {
    holidayName: 'Eid al-Fitr',
    holidayNameArabic: 'عيد الفطر',
    holidayDate: new Date('2025-04-10'),
    hijriDate: '1446-10-01',
    gregorianYear: 2025,
    holidayType: 'RELIGIOUS',
    holidaySubtype: 'EID_AL_FITR',
    durationDays: 3,
    isRecurring: true,
    affectsBanking: true,
    affectsGovernment: true,
    affectsBusiness: true,
    expectedDelayDays: 2,
  },
  {
    holidayName: 'Eid al-Adha',
    holidayNameArabic: 'عيد الأضحى',
    holidayDate: new Date('2025-06-16'),
    hijriDate: '1446-12-10',
    gregorianYear: 2025,
    holidayType: 'RELIGIOUS',
    holidaySubtype: 'EID_AL_ADHA',
    durationDays: 4,
    isRecurring: true,
    affectsBanking: true,
    affectsGovernment: true,
    affectsBusiness: true,
    expectedDelayDays: 3,
  },
  {
    holidayName: 'Islamic New Year',
    holidayNameArabic: 'رأس السنة الهجرية',
    holidayDate: new Date('2025-07-07'),
    hijriDate: '1447-01-01',
    gregorianYear: 2025,
    holidayType: 'RELIGIOUS',
    holidaySubtype: 'ISLAMIC_NEW_YEAR',
    durationDays: 1,
    isRecurring: true,
    affectsBanking: true,
    affectsGovernment: true,
    affectsBusiness: true,
    expectedDelayDays: 1,
  },
  {
    holidayName: "Prophet's Birthday",
    holidayNameArabic: 'المولد النبوي',
    holidayDate: new Date('2025-09-15'),
    hijriDate: '1447-03-12',
    gregorianYear: 2025,
    holidayType: 'RELIGIOUS',
    holidaySubtype: 'PROPHETS_BIRTHDAY',
    durationDays: 1,
    isRecurring: true,
    affectsBanking: true,
    affectsGovernment: true,
    affectsBusiness: true,
    expectedDelayDays: 1,
  },
  {
    holidayName: 'National Day',
    holidayNameArabic: 'اليوم الوطني',
    holidayDate: new Date('2025-05-22'),
    gregorianYear: 2025,
    holidayType: 'NATIONAL',
    holidaySubtype: 'NATIONAL_DAY',
    durationDays: 1,
    isRecurring: true,
    affectsBanking: true,
    affectsGovernment: true,
    affectsBusiness: true,
    expectedDelayDays: 1,
  },
  {
    holidayName: 'Revolution Day',
    holidayNameArabic: 'عيد الثورة',
    holidayDate: new Date('2025-09-26'),
    gregorianYear: 2025,
    holidayType: 'NATIONAL',
    holidaySubtype: 'REVOLUTION_DAY',
    durationDays: 1,
    isRecurring: true,
    affectsBanking: true,
    affectsGovernment: true,
    affectsBusiness: true,
    expectedDelayDays: 1,
  },
  {
    holidayName: 'Independence Day',
    holidayNameArabic: 'عيد الاستقلال',
    holidayDate: new Date('2025-11-30'),
    gregorianYear: 2025,
    holidayType: 'NATIONAL',
    holidaySubtype: 'INDEPENDENCE_DAY',
    durationDays: 1,
    isRecurring: true,
    affectsBanking: true,
    affectsGovernment: true,
    affectsBusiness: true,
    expectedDelayDays: 1,
  },
];

import { DataSource, DataSourceOptions } from 'typeorm';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';

import * as dotenv from 'dotenv';

import * as entities from '../entities'; // adjust path to your entities index
import { entityClasses } from '../entities';
dotenv.config();
import { ScopeType, PermissionRiskLevel } from 'src/common/enums';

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
    verificationLevelRequired: 'FULL',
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

const permissions = [
  // User Management
  {
    code: 'user:create',
    name: 'create user',
    category: 'user_management',
    riskLevel: 'medium',
    requiresYemenClearance: false,
    minimumClearanceLevel: 3,
  },
  {
    code: 'user:read',
    name: 'View User',
    category: 'user_management',
    riskLevel: 'low',
    requiresYemenClearance: false,
    minimumClearanceLevel: 1,
  },
  {
    code: 'user:update',
    name: 'Update User',
    category: 'user_management',
    riskLevel: 'medium',
    requiresYemenClearance: false,
    minimumClearanceLevel: 3,
  },
  {
    code: 'user:delete',
    name: 'Delete User',
    category: 'user_management',
    riskLevel: 'high',
    requiresYemenClearance: false,
    minimumClearanceLevel: 4,
  },
  {
    code: 'user:manage-roles',
    name: 'Manage User Roles',
    category: 'user_management',
    riskLevel: 'high',
    requiresYemenClearance: false,
    minimumClearanceLevel: 4,
  },

  // Report Management
  {
    code: 'report:submit',
    name: 'Submit Report',
    category: 'report_management',
    riskLevel: 'medium',
    requiresYemenClearance: false,
    minimumClearanceLevel: 1,
  },
  {
    code: 'report:view',
    name: 'View Report',
    category: 'report_management',
    riskLevel: 'medium',
    requiresYemenClearance: true,
    minimumClearanceLevel: 2,
  },
  {
    code: 'report:update',
    name: 'Update Report',
    category: 'report_management',
    riskLevel: 'medium',
    requiresYemenClearance: true,
    minimumClearanceLevel: 2,
  },
  {
    code: 'report:delete',
    name: 'Delete Report',
    category: 'report_management',
    riskLevel: 'high',
    requiresYemenClearance: true,
    minimumClearanceLevel: 3,
  },
  {
    code: 'report:triage',
    name: 'Triage Report',
    category: 'report_management',
    riskLevel: 'high',
    requiresYemenClearance: true,
    minimumClearanceLevel: 3,
  },
  {
    code: 'report:validate',
    name: 'Validate Report',
    category: 'report_management',
    riskLevel: 'high',
    requiresYemenClearance: true,
    minimumClearanceLevel: 3,
  },
  {
    code: 'report:assign',
    name: 'Assign Report',
    category: 'report_management',
    riskLevel: 'medium',
    requiresYemenClearance: true,
    minimumClearanceLevel: 3,
  },
  {
    code: 'report:change-status',
    name: 'Change Report Status',
    category: 'report_management',
    riskLevel: 'medium',
    requiresYemenClearance: true,
    minimumClearanceLevel: 2,
  },
  {
    code: 'report:comment',
    name: 'Comment on Report',
    category: 'report_management',
    riskLevel: 'low',
    requiresYemenClearance: false,
    minimumClearanceLevel: 1,
  },
  {
    code: 'report:attach',
    name: 'Attach Files',
    category: 'report_management',
    riskLevel: 'low',
    requiresYemenClearance: false,
    minimumClearanceLevel: 1,
  },

  // Institution Management
  {
    code: 'institution:create',
    name: 'Create Institution',
    category: 'institution_management',
    riskLevel: 'high',
    requiresYemenClearance: true,
    minimumClearanceLevel: 4,
  },
  {
    code: 'institution:read',
    name: 'View Institution',
    category: 'institution_management',
    riskLevel: 'low',
    requiresYemenClearance: false,
    minimumClearanceLevel: 1,
  },
  {
    code: 'institution:update',
    name: 'Update Institution',
    category: 'institution_management',
    riskLevel: 'medium',
    requiresYemenClearance: true,
    minimumClearanceLevel: 3,
  },
  {
    code: 'institution:delete',
    name: 'Delete Institution',
    category: 'institution_management',
    riskLevel: 'critical',
    requiresYemenClearance: true,
    minimumClearanceLevel: 5,
  },
  {
    code: 'institution:manage-members',
    name: 'Manage Institution Members',
    category: 'institution_management',
    riskLevel: 'high',
    requiresYemenClearance: true,
    minimumClearanceLevel: 3,
  },
  {
    code: 'institution:manage-programs',
    name: 'Manage Bounty Programs',
    category: 'institution_management',
    riskLevel: 'high',
    requiresYemenClearance: true,
    minimumClearanceLevel: 3,
  },

  // Bounty Management
  {
    code: 'bounty:create',
    name: 'Create Bounty',
    category: 'bounty_management',
    riskLevel: 'medium',
    requiresYemenClearance: true,
    minimumClearanceLevel: 2,
  },
  {
    code: 'bounty:read',
    name: 'View Bounty',
    category: 'bounty_management',
    riskLevel: 'low',
    requiresYemenClearance: false,
    minimumClearanceLevel: 1,
  },
  {
    code: 'bounty:update',
    name: 'Update Bounty',
    category: 'bounty_management',
    riskLevel: 'medium',
    requiresYemenClearance: true,
    minimumClearanceLevel: 2,
  },
  {
    code: 'bounty:delete',
    name: 'Delete Bounty',
    category: 'bounty_management',
    riskLevel: 'high',
    requiresYemenClearance: true,
    minimumClearanceLevel: 3,
  },
  {
    code: 'bounty:approve',
    name: 'Approve Bounty',
    category: 'bounty_management',
    riskLevel: 'high',
    requiresYemenClearance: true,
    minimumClearanceLevel: 3,
  },
  {
    code: 'bounty:pay',
    name: 'Pay Bounty',
    category: 'bounty_management',
    riskLevel: 'critical',
    requiresYemenClearance: true,
    minimumClearanceLevel: 4,
  },

  // System Management
  {
    code: 'system:view-config',
    name: 'View System Configuration',
    category: 'system_management',
    riskLevel: 'medium',
    requiresYemenClearance: false,
    minimumClearanceLevel: 3,
  },
  {
    code: 'system:update-config',
    name: 'Update System Configuration',
    category: 'system_management',
    riskLevel: 'critical',
    requiresYemenClearance: false,
    minimumClearanceLevel: 5,
  },
  {
    code: 'system:view-logs',
    name: 'View Audit Logs',
    category: 'system_management',
    riskLevel: 'high',
    requiresYemenClearance: true,
    minimumClearanceLevel: 4,
  },
  {
    code: 'system:manage-backups',
    name: 'Manage Backups',
    category: 'system_management',
    riskLevel: 'high',
    requiresYemenClearance: true,
    minimumClearanceLevel: 4,
  },

  // Audit Management
  {
    code: 'audit:view',
    name: 'View Audit Trails',
    category: 'audit_management',
    riskLevel: 'high',
    requiresYemenClearance: true,
    minimumClearanceLevel: 4,
  },
  {
    code: 'audit:export',
    name: 'Export Audit Data',
    category: 'audit_management',
    riskLevel: 'high',
    requiresYemenClearance: true,
    minimumClearanceLevel: 4,
  },

  // Security Management
  {
    code: 'security:view-events',
    name: 'View Security Events',
    category: 'security_management',
    riskLevel: 'high',
    requiresYemenClearance: true,
    minimumClearanceLevel: 4,
  },
  {
    code: 'security:manage-rules',
    name: 'Manage Anomaly Rules',
    category: 'security_management',
    riskLevel: 'critical',
    requiresYemenClearance: true,
    minimumClearanceLevel: 5,
  },
  {
    code: 'security:respond',
    name: 'Respond to Security Incidents',
    category: 'security_management',
    riskLevel: 'critical',
    requiresYemenClearance: true,
    minimumClearanceLevel: 5,
  },

  // Compliance Management
  {
    code: 'compliance:view',
    name: 'View Compliance Records',
    category: 'compliance_management',
    riskLevel: 'high',
    requiresYemenClearance: true,
    minimumClearanceLevel: 3,
  },
  {
    code: 'compliance:manage',
    name: 'Manage Compliance',
    category: 'compliance_management',
    riskLevel: 'critical',
    requiresYemenClearance: true,
    minimumClearanceLevel: 4,
  },
  {
    code: 'compliance:approve-payment',
    name: 'Approve CB Payments',
    category: 'compliance_management',
    riskLevel: 'critical',
    requiresYemenClearance: true,
    minimumClearanceLevel: 5,
  },
];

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
];
/**
 * Define which permissions belong to which roles.
 * For each role, list permission codes that should be granted.
 * This is a simple mapping; we can expand it later via admin UI.
 */

const rolePermissionsMap = {
  SUPER_ADMIN: permissions.map((p) => p.code), // all permissions

  ADMIN: [
    'user:create',
    'user:read',
    'user:update',
    'user:delete',
    'user:manage-roles',
    'report:view',
    'report:update',
    'report:delete',
    'report:assign',
    'report:change-status',
    'institution:create',
    'institution:read',
    'institution:update',
    'institution:delete',
    'institution:manage-members',
    'bounty:read',
    'bounty:update',
    'bounty:delete',
    'bounty:approve',
    'system:view-config',
    'system:view-logs',
    'system:manage-backups',
    'audit:view',
    'audit:export',
    'security:view-events',
    'compliance:view',
    'compliance:manage',
  ],

  INSTITUTION_ADMIN: [
    'user:read', // view members
    'report:view',
    'report:update',
    'report:delete',
    'report:triage',
    'report:assign',
    'report:change-status',
    'report:comment',
    'institution:read',
    'institution:update',
    'institution:manage-members',
    'institution:manage-programs',
    'bounty:create',
    'bounty:read',
    'bounty:update',
    'bounty:delete',
    'bounty:approve',
    'bounty:pay',
    'compliance:view',
  ],

  INSTITUTION_MEMBER: [
    'report:view',
    'report:update',
    'report:triage',
    'report:comment',
    'report:assign',
    'institution:read',
    'bounty:read',
  ],

  RESEARCHER: [
    'report:submit',
    'report:view',
    'report:update',
    'report:comment',
    'report:attach',
    'bounty:read',
  ],

  VIEWER: ['report:view', 'institution:read', 'bounty:read'],
};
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

/**
 * Seed function that inserts roles, permissions, and their associations.
 * It uses the `code` fields to determine existence.
 */
export async function seedRolesAndPermissions(dataSource: DataSource) {
  const roleRepo = dataSource.getRepository(entities.SystemRole);
  const permissionRepo = dataSource.getRepository(entities.Permission);
  const rolePermissionRepo = dataSource.getRepository(entities.RolePermission);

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
  for (const [roleCode, permCodes] of Object.entries(rolePermissionsMap)) {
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

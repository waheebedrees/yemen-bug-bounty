export const PERMISSIONS = {
  // Yemeni Compliance
  YEMENI_VIEW_COMPLIANCE: 'yemeni:view_compliance',
  YEMENI_MANAGE_COMPLIANCE: 'yemeni:manage_compliance',
  YEMENI_APPROVE_RESEARCHER: 'yemeni:approve_researcher',
  YEMENI_VIEW_BANKING: 'yemeni:view_banking',
  YEMENI_GENERATE_REPORTS: 'yemeni:generate_reports',

  // User Management
  USER_CREATE: 'user:create',
  USER_READ: 'user:read',
  USER_UPDATE: 'user:update',
  USER_DELETE: 'user:delete',
  USER_SUSPEND: 'user:suspend',
  USER_VERIFY_YEMENI: 'user:verify_yemeni',

  // Report Management
  REPORT_CREATE: 'report:create',
  REPORT_READ: 'report:read',
  REPORT_UPDATE: 'report:update',
  REPORT_TRIAGE: 'report:triage',
  REPORT_ASSIGN: 'report:assign',

  // Institution Management
  INSTITUTION_CREATE: 'institution:create',
  INSTITUTION_READ: 'institution:read',
  INSTITUTION_UPDATE: 'institution:update',
  PROGRAM_CREATE: 'program:create',
  PROGRAM_MANAGE: 'program:manage',

  // Bounty Management
  BOUNTY_CREATE: 'bounty:create',
  BOUNTY_APPROVE: 'bounty:approve',
  BOUNTY_PAY: 'bounty:pay',
  BOUNTY_VIEW: 'bounty:view',
} as const;

export type PermissionCode = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

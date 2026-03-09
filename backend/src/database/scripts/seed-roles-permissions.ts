// import { DataSource, DataSourceOptions } from 'typeorm';
// import { SnakeNamingStrategy } from 'typeorm-naming-strategies';

// import * as dotenv from 'dotenv';

// import * as entities from '../entities'; // adjust path to your entities index

// dotenv.config();

// /**
//  * Define roles with their properties.
//  * - code: unique identifier used in the application
//  * - name: display name
//  * - nameAr: Arabic display name (optional)
//  * - description: role description
//  * - isSystemRole: true for built-in roles
//  * - isDefault: if true, new users may be assigned this role by default
//  * - precedence: lower number = higher priority (used for authorization checks)
//  */
// const roles = [
//   {
//     code: 'SUPER_ADMIN',
//     name: 'Super Administrator',
//     nameAr: 'مشرف عام',
//     description: 'Full system access, including all administrative functions',
//     isSystemRole: true,
//     isDefault: false,
//     precedence: 1,
//     requiresYemenVerification: false,
//     minimumClearanceLevel: 5,
//   },
//   {
//     code: 'ADMIN',
//     name: 'Administrator',
//     nameAr: 'مدير النظام',
//     description:
//       'Administrative access to most system functions, except super admin privileges',
//     isSystemRole: true,
//     isDefault: false,
//     precedence: 10,
//     requiresYemenVerification: false,
//     minimumClearanceLevel: 4,
//   },
//   {
//     code: 'INSTITUTION_ADMIN',
//     name: 'Institution Administrator',
//     nameAr: 'مدير المؤسسة',
//     description:
//       'Manages a specific institution, its bounty programs, members, and reports',
//     isSystemRole: true,
//     isDefault: false,
//     precedence: 20,
//     requiresYemenVerification: true,
//     minimumClearanceLevel: 3,
//   },
//   {
//     code: 'INSTITUTION_MEMBER',
//     name: 'Institution Member',
//     nameAr: 'عضو المؤسسة',
//     description:
//       'Member of an institution, can view and triage reports assigned to that institution',
//     isSystemRole: true,
//     isDefault: false,
//     precedence: 30,
//     requiresYemenVerification: true,
//     minimumClearanceLevel: 2,
//   },
//   {
//     code: 'RESEARCHER',
//     name: 'Researcher',
//     nameAr: 'باحث',
//     description: 'Can submit vulnerability reports and view own submissions',
//     isSystemRole: true,
//     isDefault: true,
//     precedence: 40,
//     requiresYemenVerification: false,
//     minimumClearanceLevel: 1,
//   },

//   {
//     code: 'VIEWER',
//     name: 'Viewer',
//     nameAr: 'مشاهد',
//     description:
//       'Read-only access to public information and reports they are explicitly granted access to',
//     isSystemRole: true,
//     isDefault: false,
//     precedence: 50,
//     requiresYemenVerification: false,
//     minimumClearanceLevel: 1,
//   },
// ];

// /**
//  * Define permissions with their properties.
//  * - code: unique permission identifier (e.g., 'user:create')
//  * - name: display name
//  * - category: one of the predefined categories
//  * - riskLevel: critical/high/medium/low/info
//  * - requiresYemenClearance: whether this permission needs Yemen clearance
//  * - minimumClearanceLevel: required clearance level
//  */

// const permissions = [
//   // User Management
//   {
//     code: 'user:create',
//     name: 'create user',
//     category: 'user_management',
//     riskLevel: 'medium',
//     requiresYemenClearance: false,
//     minimumClearanceLevel: 3,
//   },
//   {
//     code: 'user:read',
//     name: 'View User',
//     category: 'user_management',
//     riskLevel: 'low',
//     requiresYemenClearance: false,
//     minimumClearanceLevel: 1,
//   },
//   {
//     code: 'user:update',
//     name: 'Update User',
//     category: 'user_management',
//     riskLevel: 'medium',
//     requiresYemenClearance: false,
//     minimumClearanceLevel: 3,
//   },
//   {
//     code: 'user:delete',
//     name: 'Delete User',
//     category: 'user_management',
//     riskLevel: 'high',
//     requiresYemenClearance: false,
//     minimumClearanceLevel: 4,
//   },
//   {
//     code: 'user:manage-roles',
//     name: 'Manage User Roles',
//     category: 'user_management',
//     riskLevel: 'high',
//     requiresYemenClearance: false,
//     minimumClearanceLevel: 4,
//   },

//   // Report Management
//   {
//     code: 'report:submit',
//     name: 'Submit Report',
//     category: 'report_management',
//     riskLevel: 'medium',
//     requiresYemenClearance: false,
//     minimumClearanceLevel: 1,
//   },
//   {
//     code: 'report:view',
//     name: 'View Report',
//     category: 'report_management',
//     riskLevel: 'medium',
//     requiresYemenClearance: true,
//     minimumClearanceLevel: 2,
//   },
//   {
//     code: 'report:update',
//     name: 'Update Report',
//     category: 'report_management',
//     riskLevel: 'medium',
//     requiresYemenClearance: true,
//     minimumClearanceLevel: 2,
//   },
//   {
//     code: 'report:delete',
//     name: 'Delete Report',
//     category: 'report_management',
//     riskLevel: 'high',
//     requiresYemenClearance: true,
//     minimumClearanceLevel: 3,
//   },
//   {
//     code: 'report:triage',
//     name: 'Triage Report',
//     category: 'report_management',
//     riskLevel: 'high',
//     requiresYemenClearance: true,
//     minimumClearanceLevel: 3,
//   },
//   {
//     code: 'report:validate',
//     name: 'Validate Report',
//     category: 'report_management',
//     riskLevel: 'high',
//     requiresYemenClearance: true,
//     minimumClearanceLevel: 3,
//   },
//   {
//     code: 'report:assign',
//     name: 'Assign Report',
//     category: 'report_management',
//     riskLevel: 'medium',
//     requiresYemenClearance: true,
//     minimumClearanceLevel: 3,
//   },
//   {
//     code: 'report:change-status',
//     name: 'Change Report Status',
//     category: 'report_management',
//     riskLevel: 'medium',
//     requiresYemenClearance: true,
//     minimumClearanceLevel: 2,
//   },
//   {
//     code: 'report:comment',
//     name: 'Comment on Report',
//     category: 'report_management',
//     riskLevel: 'low',
//     requiresYemenClearance: false,
//     minimumClearanceLevel: 1,
//   },
//   {
//     code: 'report:attach',
//     name: 'Attach Files',
//     category: 'report_management',
//     riskLevel: 'low',
//     requiresYemenClearance: false,
//     minimumClearanceLevel: 1,
//   },

//   // Institution Management
//   {
//     code: 'institution:create',
//     name: 'Create Institution',
//     category: 'institution_management',
//     riskLevel: 'high',
//     requiresYemenClearance: true,
//     minimumClearanceLevel: 4,
//   },
//   {
//     code: 'institution:read',
//     name: 'View Institution',
//     category: 'institution_management',
//     riskLevel: 'low',
//     requiresYemenClearance: false,
//     minimumClearanceLevel: 1,
//   },
//   {
//     code: 'institution:update',
//     name: 'Update Institution',
//     category: 'institution_management',
//     riskLevel: 'medium',
//     requiresYemenClearance: true,
//     minimumClearanceLevel: 3,
//   },
//   {
//     code: 'institution:delete',
//     name: 'Delete Institution',
//     category: 'institution_management',
//     riskLevel: 'critical',
//     requiresYemenClearance: true,
//     minimumClearanceLevel: 5,
//   },
//   {
//     code: 'institution:manage-members',
//     name: 'Manage Institution Members',
//     category: 'institution_management',
//     riskLevel: 'high',
//     requiresYemenClearance: true,
//     minimumClearanceLevel: 3,
//   },
//   {
//     code: 'institution:manage-programs',
//     name: 'Manage Bounty Programs',
//     category: 'institution_management',
//     riskLevel: 'high',
//     requiresYemenClearance: true,
//     minimumClearanceLevel: 3,
//   },

//   // Bounty Management
//   {
//     code: 'bounty:create',
//     name: 'Create Bounty',
//     category: 'bounty_management',
//     riskLevel: 'medium',
//     requiresYemenClearance: true,
//     minimumClearanceLevel: 2,
//   },
//   {
//     code: 'bounty:read',
//     name: 'View Bounty',
//     category: 'bounty_management',
//     riskLevel: 'low',
//     requiresYemenClearance: false,
//     minimumClearanceLevel: 1,
//   },
//   {
//     code: 'bounty:update',
//     name: 'Update Bounty',
//     category: 'bounty_management',
//     riskLevel: 'medium',
//     requiresYemenClearance: true,
//     minimumClearanceLevel: 2,
//   },
//   {
//     code: 'bounty:delete',
//     name: 'Delete Bounty',
//     category: 'bounty_management',
//     riskLevel: 'high',
//     requiresYemenClearance: true,
//     minimumClearanceLevel: 3,
//   },
//   {
//     code: 'bounty:approve',
//     name: 'Approve Bounty',
//     category: 'bounty_management',
//     riskLevel: 'high',
//     requiresYemenClearance: true,
//     minimumClearanceLevel: 3,
//   },
//   {
//     code: 'bounty:pay',
//     name: 'Pay Bounty',
//     category: 'bounty_management',
//     riskLevel: 'critical',
//     requiresYemenClearance: true,
//     minimumClearanceLevel: 4,
//   },

//   // System Management
//   {
//     code: 'system:view-config',
//     name: 'View System Configuration',
//     category: 'system_management',
//     riskLevel: 'medium',
//     requiresYemenClearance: false,
//     minimumClearanceLevel: 3,
//   },
//   {
//     code: 'system:update-config',
//     name: 'Update System Configuration',
//     category: 'system_management',
//     riskLevel: 'critical',
//     requiresYemenClearance: false,
//     minimumClearanceLevel: 5,
//   },
//   {
//     code: 'system:view-logs',
//     name: 'View Audit Logs',
//     category: 'system_management',
//     riskLevel: 'high',
//     requiresYemenClearance: true,
//     minimumClearanceLevel: 4,
//   },
//   {
//     code: 'system:manage-backups',
//     name: 'Manage Backups',
//     category: 'system_management',
//     riskLevel: 'high',
//     requiresYemenClearance: true,
//     minimumClearanceLevel: 4,
//   },

//   // Audit Management
//   {
//     code: 'audit:view',
//     name: 'View Audit Trails',
//     category: 'audit_management',
//     riskLevel: 'high',
//     requiresYemenClearance: true,
//     minimumClearanceLevel: 4,
//   },
//   {
//     code: 'audit:export',
//     name: 'Export Audit Data',
//     category: 'audit_management',
//     riskLevel: 'high',
//     requiresYemenClearance: true,
//     minimumClearanceLevel: 4,
//   },

//   // Security Management
//   {
//     code: 'security:view-events',
//     name: 'View Security Events',
//     category: 'security_management',
//     riskLevel: 'high',
//     requiresYemenClearance: true,
//     minimumClearanceLevel: 4,
//   },
//   {
//     code: 'security:manage-rules',
//     name: 'Manage Anomaly Rules',
//     category: 'security_management',
//     riskLevel: 'critical',
//     requiresYemenClearance: true,
//     minimumClearanceLevel: 5,
//   },
//   {
//     code: 'security:respond',
//     name: 'Respond to Security Incidents',
//     category: 'security_management',
//     riskLevel: 'critical',
//     requiresYemenClearance: true,
//     minimumClearanceLevel: 5,
//   },

//   // Compliance Management
//   {
//     code: 'compliance:view',
//     name: 'View Compliance Records',
//     category: 'compliance_management',
//     riskLevel: 'high',
//     requiresYemenClearance: true,
//     minimumClearanceLevel: 3,
//   },
//   {
//     code: 'compliance:manage',
//     name: 'Manage Compliance',
//     category: 'compliance_management',
//     riskLevel: 'critical',
//     requiresYemenClearance: true,
//     minimumClearanceLevel: 4,
//   },
//   {
//     code: 'compliance:approve-payment',
//     name: 'Approve CB Payments',
//     category: 'compliance_management',
//     riskLevel: 'critical',
//     requiresYemenClearance: true,
//     minimumClearanceLevel: 5,
//   },
// ];

// /**
//  * Define which permissions belong to which roles.
//  * For each role, list permission codes that should be granted.
//  * This is a simple mapping; we can expand it later via admin UI.
//  */

// const rolePermissionsMap = {
//   SUPER_ADMIN: permissions.map((p) => p.code), // all permissions

//   ADMIN: [
//     'user:create',
//     'user:read',
//     'user:update',
//     'user:delete',
//     'user:manage-roles',
//     'report:view',
//     'report:update',
//     'report:delete',
//     'report:assign',
//     'report:change-status',
//     'institution:create',
//     'institution:read',
//     'institution:update',
//     'institution:delete',
//     'institution:manage-members',
//     'bounty:read',
//     'bounty:update',
//     'bounty:delete',
//     'bounty:approve',
//     'system:view-config',
//     'system:view-logs',
//     'system:manage-backups',
//     'audit:view',
//     'audit:export',
//     'security:view-events',
//     'compliance:view',
//     'compliance:manage',
//   ],

//   INSTITUTION_ADMIN: [
//     'user:read', // view members
//     'report:view',
//     'report:update',
//     'report:delete',
//     'report:triage',
//     'report:assign',
//     'report:change-status',
//     'report:comment',
//     'institution:read',
//     'institution:update',
//     'institution:manage-members',
//     'institution:manage-programs',
//     'bounty:create',
//     'bounty:read',
//     'bounty:update',
//     'bounty:delete',
//     'bounty:approve',
//     'bounty:pay',
//     'compliance:view',
//   ],

//   INSTITUTION_MEMBER: [
//     'report:view',
//     'report:update',
//     'report:triage',
//     'report:comment',
//     'report:assign',
//     'institution:read',
//     'bounty:read',
//   ],

//   RESEARCHER: [
//     'report:submit',
//     'report:view',
//     'report:update',
//     'report:comment',
//     'report:attach',
//     'bounty:read',
//   ],

//   VIEWER: ['report:view', 'institution:read', 'bounty:read'],
// };

// /**
//  * Seed function that inserts roles, permissions, and their associations.
//  * It uses the `code` fields to determine existence.
//  */
// export async function seedRolesAndPermissions(dataSource: DataSource) {
//   const roleRepo = dataSource.getRepository(entities.SystemRole);
//   const permissionRepo = dataSource.getRepository(entities.Permission);
//   const rolePermissionRepo = dataSource.getRepository(entities.RolePermission);

//   // Insert roles (skip if code already exists)
//   for (const roleData of roles) {
//     const existing = await roleRepo.findOneBy({ roleCode: roleData.code });
//     if (!existing) {
//       const role = roleRepo.create(roleData);
//       await roleRepo.save(role);
//       console.log(`Created role: ${roleData.code}`);
//     } else {
//       console.log(`Role ${roleData.code} already exists, skipping.`);
//     }
//   }

//   // Insert permissions (skip if code already exists)
//   for (const permData of permissions) {
//     const existing = await permissionRepo.findOneBy({
//       permissionCode: permData.code,
//     });
//     if (!existing) {
//       const perm = permissionRepo.create(permData);
//       await permissionRepo.save(perm);
//       console.log(`Created permission: ${permData.code}`);
//     } else {
//       console.log(`Permission ${permData.code} already exists, skipping.`);
//     }
//   }

//   // Fetch all roles and permissions after insertion (to get fresh IDs)
//   const allRoles = await roleRepo.find();
//   const allPermissions = await permissionRepo.find();
//   const roleMap = Object.fromEntries(allRoles.map((r) => [r.roleCode, r.id]));
//   const permMap = Object.fromEntries(
//     allPermissions.map((p) => [p.permissionCode, p.id]),
//   );

//   // Assign permissions to roles
//   for (const [roleCode, permCodes] of Object.entries(rolePermissionsMap)) {
//     const roleId = roleMap[roleCode];
//     if (!roleId) {
//       console.warn(`Role ${roleCode} not found, skipping assignments.`);
//       continue;
//     }

//     for (const permCode of permCodes) {
//       const permissionId = permMap[permCode];
//       if (!permissionId) {
//         console.warn(
//           `Permission ${permCode} not found, skipping assignment to role ${roleCode}.`,
//         );
//         continue;
//       }

//       // Check if association already exists (avoid duplicates)
//       const existing = await rolePermissionRepo.findOneBy({
//         roleId,
//         permissionId,
//         scopeType: entities.ScopeType.GLOBAL,
//         scopeId: undefined,
//       });
//       if (!existing) {
//         const rp = rolePermissionRepo.create({
//           roleId,
//           permissionId,
//           scopeType:  entities.ScopeType.GLOBAL,,
//           grantedAt: new Date(),
//           isActive: true,
//         });
//         await rolePermissionRepo.save(rp);
//         console.log(`Assigned ${permCode} to ${roleCode}`);
//       }
//     }
//   }

//   console.log('Seeding completed.');
// }

// (async () => {
//   const dataSourceOptions = {
//     type: 'postgres' as const,
//     host: process.env.DB_HOST || 'localhost',
//     port: parseInt(process.env.DB_PORT || '5432', 10),
//     username: process.env.DB_USER || 'postgres',
//     password: process.env.DB_PASSWORD || 'postgres',
//     database: process.env.DB_NAME || 'my_database',
//     entities: entities,
//     namingStrategy: new SnakeNamingStrategy(),
//     synchronize: false,
//   };

//   const AppDataSource = new DataSource(dataSourceOptions);
//   try {
//     await AppDataSource.initialize();
//     console.log('Database connected');
//     await AppDataSource.synchronize(); // this creates tables if they don't exist
//     console.log('Schema synchronized');
//     await seedRolesAndPermissions(AppDataSource);
//     console.log('Seeding complete');
//   } catch (error) {
//     console.error('Seeding failed:', error);
//   } finally {
//     await AppDataSource.destroy();
//   }
// })();

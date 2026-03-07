// import { Client } from 'pg';
// import * as dotenv from 'dotenv';

// // Load environment variables
// dotenv.config();

// async function seedRoles() {
//   console.log('🌱 Seeding roles and permissions...');

//   const client = new Client({
//     host: process.env.DB_HOST || 'localhost',
//     port: parseInt(process.env.DB_PORT || '5432', 10),
//     user: process.env.DB_USER || 'postgres',
//     password: process.env.DB_PASSWORD || 'postgres',
//     database: process.env.DB_NAME || 'my_new_database',
//   });

//   try {
//     await client.connect();
//     console.log('Connected to database');

//     // Set search path to bug_bounty as per init.sql
//     await client.query('SET search_path TO my_new_database, public');
//     console.log('Search path set to bug_bounty');

//     // 1. Insert Roles
//     const roles = [
//       [
//         'platform_admin',
//         'Platform Administrator',
//         'مدير النظام',
//         'Full system access',
//         1,
//         true,
//       ],
//       [
//         'security_analyst',
//         'Security Analyst',
//         'محلل أمني',
//         'Review and triage vulnerability reports',
//         10,
//         false,
//       ],
//       [
//         'compliance_officer',
//         'Compliance Officer',
//         'مسؤول الامتثال',
//         'Monitor Yemen compliance requirements',
//         20,
//         true,
//       ],
//       [
//         'hacker',
//         'Security Researcher',
//         'باحث أمني',
//         'Submit vulnerability reports',
//         100,
//         false,
//       ],
//       [
//         'institution_owner',
//         'Institution Owner',
//         'مالك المؤسسة',
//         'Manage institution and bounty programs',
//         30,
//         true,
//       ],
//       [
//         'institution_admin',
//         'Institution Administrator',
//         'مدير المؤسسة',
//         'Manage institution settings',
//         40,
//         true,
//       ],
//       [
//         'institution_security',
//         'Security Team Member',
//         'عضو فريق الأمن',
//         'Triage and respond to reports',
//         50,
//         true,
//       ],
//       [
//         'institution_viewer',
//         'Institution Viewer',
//         'مشاهد المؤسسة',
//         'View-only access to institution reports',
//         60,
//         true,
//       ],
//     ];

//     for (const [
//       code,
//       name,
//       name_ar,
//       description,
//       precedence,
//       requires_yemen_verification,
//     ] of roles) {
//       const roleQuery = `
//             INSERT INTO system_roles (code, name, name_ar, description, precedence, requires_yemen_verification)
//             VALUES ($1, $2, $3, $4, $5, $6)
//             ON CONFLICT (code) DO NOTHING
//         `;
//       await client.query(roleQuery, [
//         code,
//         name,
//         name_ar,
//         description,
//         precedence,
//         requires_yemen_verification,
//       ]);
//     }
//     console.log('Roles seeded');

//     // 2. Insert Permissions
//     const permissionCategories = {
//       user_management: [
//         'user:create',
//         'user:read',
//         'user:update',
//         'user:delete',
//         'user:suspend',
//         'role:assign',
//       ],
//       report_management: [
//         'report:create',
//         'report:read',
//         'report:update',
//         'report:delete',
//         'report:triage',
//         'report:assign',
//         'report:comment',
//         'report:disclose',
//       ],
//       institution_management: [
//         'institution:create',
//         'institution:read',
//         'institution:update',
//         'institution:delete',
//         'program:create',
//         'program:manage',
//       ],
//       bounty_management: [
//         'bounty:create',
//         'bounty:approve',
//         'bounty:pay',
//         'bounty:view',
//       ],
//       system_management: ['config:read', 'config:update', 'audit:read'],
//       security_management: ['security:monitor', 'security:respond'],
//       compliance_management: [
//         'compliance:read',
//         'compliance:update',
//         'compliance:report',
//       ],
//     };

//     for (const [category, codes] of Object.entries(permissionCategories)) {
//       for (const code of codes as string[]) {
//         const name = code
//           .split(':')
//           .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
//           .join(' ');
//         await client.query(
//           `INSERT INTO permissions (code, name, category)
//            VALUES ($1, $2, $3)
//            ON CONFLICT (code) DO NOTHING`,
//           [code, name, category],
//         );
//       }
//     }
//     console.log('Permissions seeded');

//     // 3. Map Permissions to Roles (Basic mapping)
//     // We'll just map all to platform_admin and specific ones to hacker
//     const adminRoleResult = await client.query(
//       "SELECT id FROM system_roles WHERE code = 'platform_admin'",
//     );
//     const hackerRoleResult = await client.query(
//       "SELECT * FROM system_roles WHERE code = 'hacker'",
//     );
//     console.log('hacker_role', hackerRoleResult);
//     if (adminRoleResult.rows.length > 0) {
//       const adminRoleId = adminRoleResult.rows[0].id;
//       const allPermissions = await client.query('SELECT id FROM permissions');
//       for (const perm of allPermissions.rows) {
//         await client.query(
//           `INSERT INTO role_permissions (role_id, permission_id, scope_type, is_active)
//            VALUES ($1, $2, 'global', TRUE)
//            ON CONFLICT DO NOTHING`,
//           [adminRoleId, perm.id],
//         );
//       }
//     }

//     if (hackerRoleResult.rows.length > 0) {
//       const hackerRoleId = hackerRoleResult.rows[0].id;
//       const hackerPerms = [
//         'report:create',
//         'report:read',
//         'report:comment',
//         'bounty:view',
//       ];
//       for (const code of hackerPerms) {
//         const permResult = await client.query(
//           'SELECT id FROM permissions WHERE code = $1',
//           [code],
//         );
//         if (permResult.rows.length > 0) {
//           await client.query(
//             `INSERT INTO role_permissions (role_id, permission_id, scope_type, is_active)
//              VALUES ($1, $2, 'global', TRUE)
//              ON CONFLICT DO NOTHING`,
//             [hackerRoleId, permResult.rows[0].id],
//           );
//         }
//       }
//     }
//     console.log('Role-Permission mappings seeded');

//     console.log(' Seeding complete!');
//   } catch (error) {
//     console.error('Seeding failed:', error);
//   } finally {
//     await client.end();
//   }
// }

// seedRoles();

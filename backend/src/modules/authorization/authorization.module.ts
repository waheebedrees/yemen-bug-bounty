// import { Module, Global, forwardRef } from '@nestjs/common';
// import { TypeOrmModule } from '@nestjs/typeorm';
// import { AuthorizationService } from './authorization.service';
// import { UserModule } from '../user/user.module';
// import {
//   RolePermission,
//   Permission,
//   SystemRole,
//   UserPermission,
//   UserRole,
//   User,
//   VulnerabilityReport,
//   BountyProgram,
//   ProgramAccess,
//   InstitutionMemberEntity,
// } from 'src/database/entities';
// import { AuditModule } from 'src/shared/audit/audit.module';
// import { CacheModule } from '@nestjs/cache-manager';
// import { UserRoleService } from './user-role.service';
// import { UserPermissionService } from './user-permission.service';

// @Global()
// @Module({
//   imports: [
//     TypeOrmModule.forFeature([
//       User,
//       SystemRole,
//       Permission,
//       RolePermission,
//       UserRole,
//       UserPermission,
//       InstitutionMemberEntity,
//       ProgramAccess,
//       VulnerabilityReport,
//       BountyProgram,
//     ]),
//     forwardRef(() => UserModule),
//     forwardRef(() => AuditModule),
//     CacheModule.register({
//       ttl: 300, // seconds
//       max: 100, // maximum number of items in cache
//     }),
//   ],
//   providers: [AuthorizationService, UserRoleService, UserPermissionService],
//   exports: [AuthorizationService],
// })
// export class AuthorizationModule {}

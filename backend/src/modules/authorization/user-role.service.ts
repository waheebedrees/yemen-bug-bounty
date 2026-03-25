// import {
//   Injectable,
//   NotFoundException,
//   BadRequestException,
// } from '@nestjs/common';
// import { InjectRepository } from '@nestjs/typeorm';
// import { Repository, In, IsNull } from 'typeorm';

// import { AssignRoleDto } from './dto/dto';
// import { RbacScope } from 'src/common/interfaces/rbac-scope.interface';
// import {
//   Permission,
//   RolePermission,
//   SystemRole,
//   UserPermission,
//   UserRole,
// } from 'src/database/entities';
// import { ScopeType } from 'src/common/enums';

// @Injectable()
// export class UserRoleService {
//   constructor(
//     @InjectRepository(UserRole)
//     private userRoleRepo: Repository<UserRole>,
//     @InjectRepository(RolePermission)
//     private rolePermissionRepo: Repository<RolePermission>,
//     @InjectRepository(UserPermission)
//     private userPermissionRepo: Repository<UserPermission>,

//     @InjectRepository(SystemRole)
//     private systemRoleRepo: Repository<SystemRole>,
//   ) {}

//   async getActiveRolePermission(roleId: string) {
//     return await this.rolePermissionRepo.find({
//       where: {
//         roleId: roleId,
//         scopeType: ScopeType.GLOBAL,
//         scopeId: IsNull(),
//         isActive: true,
//       },
//     });
//   }

//   async assignRole(dto: AssignRoleDto) {
//     // const {
//     //   userId,
//     //   roleId,
//     //   assignedByUserId,
//     //   assignmentReason,
//     //   scopeId,
//     //   expiresAt,
//     //   requiresApproval,
//     //   yemeniApprovalRequired,
//     // } = dto;
//     // // Check if already assigned active
//     // const existing = await this.userRoleRepo.findOne({
//     //   where: {
//     //     userId,
//     //     roleId,
//     //     scopeType: ScopeType.GLOBAL,
//     //     scopeId: scopeId || IsNull(),
//     //     isActive: true,
//     //   },
//     // });
//     // if (existing)
//     //   throw new BadRequestException(
//     //     'User already has this role in the given scope',
//     //   );
//     // const userRole = this.userRoleRepo.create({
//     //   userId: userId,
//     //   roleId,
//     //   // assignedByUserId:assignedByUserId,
//     //   assignmentReason,
//     //   scopeType: ScopeType.GLOBAL,
//     //   scopeId,
//     //   expiresAt,
//     //   requiresApproval: requiresApproval || false,
//     //   yemeniApprovalRequired: yemeniApprovalRequired || false,
//     //   isActive: true,
//     // });
//     // return this.userRoleRepo.save(userRole);
//   }

//   async removeRole(
//     userId: string,
//     roleId: string,
//     scopeType = ScopeType.GLOBAL,
//     scopeId?: string,
//   ): Promise<void> {
//     await this.userRoleRepo.update(
//       { userId, roleId, scopeType, scopeId: scopeId },
//       { isActive: false },
//     );
//   }

//   async getUserRoles(userId: string, scope?: RbacScope): Promise<UserRole[]> {
//     const qb = this.userRoleRepo
//       .createQueryBuilder('ur')
//       .leftJoinAndSelect('ur.role', 'role')
//       .where('ur.userId = :userId', { userId })
//       .andWhere('ur.isActive = true')
//       .andWhere('(ur.expiresAt IS NULL OR ur.expiresAt > NOW())');

//     if (scope) {
//       qb.andWhere('ur.scopeType = :scopeType', { scopeType: scope.type });
//       if (scope.id) {
//         qb.andWhere('ur.scopeId = :scopeId', { scopeId: scope.id });
//       } else {
//         qb.andWhere('ur.scopeId IS NULL');
//       }
//     } else {
//       qb.andWhere('ur.scopeType = :global', { global: 'GLOBAL' });
//     }

//     return qb.getMany();
//   }

//   async getUserPermissions(
//     userId: string,
//     scope?: RbacScope,
//   ): Promise<Permission[]> {
//     const userRoles = await this.getUserRoles(userId, scope);
//     const roleIds = userRoles.map((ur) => ur.roleId);

//     // Collect permissions from roles
//     let rolePerms: RolePermission[] = [];
//     if (roleIds.length > 0) {
//       const qb = this.rolePermissionRepo
//         .createQueryBuilder('rp')
//         .leftJoinAndSelect('rp.permission', 'permission')
//         .where('rp.roleId IN (:...roleIds)', { roleIds })
//         .andWhere('rp.isActive = true')
//         .andWhere('(rp.expiresAt IS NULL OR rp.expiresAt > NOW())');

//       // Scope matching
//       if (scope) {
//         qb.andWhere(
//           '(rp.scopeType = :global OR (rp.scopeType = :scopeType AND (rp.scopeId = :scopeId OR (rp.scopeId IS NULL AND :scopeId IS NULL))))',
//           {
//             global: 'GLOBAL',
//             scopeType: scope.type,
//             scopeId: scope.id || null,
//           },
//         );
//       } else {
//         qb.andWhere('rp.scopeType = :global', { global: 'GLOBAL' });
//       }

//       rolePerms = await qb.getMany();
//     }

//     // Collect direct user permissions
//     const userPermsQuery = this.userPermissionRepo
//       .createQueryBuilder('up')
//       .leftJoinAndSelect('up.permission', 'permission')
//       .where('up.userId = :userId', { userId })
//       .andWhere('up.isActive = true')
//       .andWhere('(up.expiresAt IS NULL OR up.expiresAt > NOW())');

//     if (scope) {
//       userPermsQuery.andWhere(
//         '(up.scopeType = :global OR (up.scopeType = :scopeType AND (up.scopeId = :scopeId OR (up.scopeId IS NULL AND :scopeId IS NULL))))',
//         {
//           global: 'GLOBAL',
//           scopeType: scope.type,
//           scopeId: scope.id || null,
//         },
//       );
//     } else {
//       userPermsQuery.andWhere('up.scopeType = :global', { global: 'GLOBAL' });
//     }

//     const userPerms = await userPermsQuery.getMany();

//     // Merge: allow/deny precedence
//     const permissionMap = new Map<string, Permission & { isDeny?: boolean }>();
//     rolePerms.forEach((rp) => {
//       permissionMap.set(rp.permission.id, rp.permission);
//     });
//     userPerms.forEach((up) => {
//       if (up.isDeny) {
//         permissionMap.delete(up.permission.id);
//       } else if (up.isAllow) {
//         permissionMap.set(up.permission.id, up.permission);
//       }
//     });

//     return Array.from(permissionMap.values());
//   }

//   async hasPermission(
//     userId: string,
//     permissionCode: string,
//     scope?: RbacScope,
//   ): Promise<boolean> {
//     const perms = await this.getUserPermissions(userId, scope);
//     return perms.some((p) => p.permissionCode === permissionCode);
//   }

//   async hasAnyPermission(
//     userId: string,
//     permissionCodes: string[],
//     scope?: RbacScope,
//   ): Promise<boolean> {
//     const perms = await this.getUserPermissions(userId, scope);
//     const userCodes = perms.map((p) => p.permissionCode);
//     return permissionCodes.some((code) => userCodes.includes(code));
//   }

//   async hasAllPermissions(
//     userId: string,
//     permissionCodes: string[],
//     scope?: RbacScope,
//   ): Promise<boolean> {
//     const perms = await this.getUserPermissions(userId, scope);
//     const userCodes = new Set(perms.map((p) => p.permissionCode));
//     return permissionCodes.every((code) => userCodes.has(code));
//   }

//   async count(where: any) {
//     return await this.userRoleRepo.count({ where });
//   }

//   async getUserSystemRoles(
//     userId: string,
//     scope?: RbacScope,
//   ): Promise<SystemRole[]> {
//     // Build query for user roles
//     const where: any = { userId, isActive: true };
//     if (scope) {
//       where.scopeType = scope.type;
//       where.scopeId = scope.type === 'GLOBAL' ? IsNull() : scope.id;
//     }

//     const userRoles = await this.userRoleRepo.find({ where });
//     if (userRoles.length === 0) return [];

//     // Collect unique role IDs
//     const roleIds = userRoles.map((ur) => ur.roleId);

//     // Fetch the actual SystemRole entities
//     const roles = await this.systemRoleRepo.find({
//       where: { id: In(roleIds) },
//     });

//     return roles;
//   }
// }

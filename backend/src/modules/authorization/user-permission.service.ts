// import {
//   Injectable,
//   NotFoundException,
//   BadRequestException,
// } from '@nestjs/common';
// import { InjectRepository } from '@nestjs/typeorm';
// import { IsNull, Repository } from 'typeorm';

// import { AssignUserPermissionDto } from './dto/dto';
// import { RbacScope } from 'src/common/interfaces/rbac-scope.interface';
// import { Permission, UserPermission } from 'src/database/entities';
// import { ScopeType } from 'src/common/enums';

// @Injectable()
// export class UserPermissionService {
//   constructor(
//     @InjectRepository(UserPermission)
//     private userPermissionRepo: Repository<UserPermission>,
//     @InjectRepository(Permission)
//     private permissionRepo: Repository<Permission>,
//   ) {}

//   async grantDirectPermission(
//     dto: AssignUserPermissionDto,
//   ): Promise<UserPermission> {
//     const {
//       userId,
//       permissionId,
//       isAllow = true,
//       isDeny = false,
//       ...rest
//     } = dto;

//     // Validate allow/deny
//     if (isAllow && isDeny) {
//       throw new BadRequestException('Cannot set both allow and deny to true');
//     }

//     // Check permission exists
//     const permission = await this.permissionRepo.findOne({
//       where: { id: permissionId, isActive: true },
//     });
//     if (!permission) {
//       throw new NotFoundException(
//         `Permission with ID ${permissionId} not found or inactive`,
//       );
//     }

//     // Check for existing active override in same scope
//     const existing = await this.userPermissionRepo.findOne({
//       where: {
//         userId,
//         permissionId,
//         scopeType: dto.scopeType || ScopeType.GLOBAL,
//         scopeId: dto.scopeId,
//         isActive: true,
//       },
//     });
//     if (existing) {
//       throw new BadRequestException(
//         'User already has a direct permission override in this scope',
//       );
//     }

//     const userPermission = this.userPermissionRepo.create({
//       userId,
//       permissionId,
//       isAllow,
//       isDeny,
//       ...rest,
//     });
//     return this.userPermissionRepo.save(userPermission);
//   }

//   async revokeDirectPermission(
//     userId: string,
//     permissionId: string,
//     scopeType = ScopeType.GLOBAL,
//     scopeId?: string,
//   ): Promise<void> {
//     const result = await this.userPermissionRepo.update(
//       { userId, permissionId, scopeType, scopeId: scopeId, isActive: true },
//       { isActive: false },
//     );
//     if (result.affected === 0) {
//       throw new NotFoundException('Active direct permission not found');
//     }
//   }

//   async findActiveForUser(
//     userId: string,
//     scope?: RbacScope,
//   ): Promise<UserPermission[]> {
//     const qb = this.userPermissionRepo
//       .createQueryBuilder('up')
//       .leftJoinAndSelect('up.permission', 'permission')
//       .where('up.userId = :userId', { userId })
//       .andWhere('up.isActive = true')
//       .andWhere('(up.expiresAt IS NULL OR up.expiresAt > NOW())');

//     if (scope) {
//       qb.andWhere(
//         '(up.scopeType = :global OR (up.scopeType = :scopeType AND (up.scopeId = :scopeId OR (up.scopeId IS NULL AND :scopeId IS NULL))))',
//         {
//           global: 'GLOBAL',
//           scopeType: scope.type,
//           scopeId: scope.id || null,
//         },
//       );
//     } else {
//       qb.andWhere('up.scopeType = :global', { global: 'GLOBAL' });
//     }

//     return qb.getMany();
//   }

//   // Approval methods (if required)
//   async approvePermission(
//     id: string,
//     approvedByUserId: string,
//     notes?: string,
//   ): Promise<UserPermission> {
//     const perm = await this.userPermissionRepo.findOne({
//       where: { id, isActive: true },
//     });
//     if (!perm) throw new NotFoundException('Permission override not found');
//     // if (!perm.requiresApproval)
//     //   throw new BadRequestException(
//     //     'This permission does not require approval',
//     //   );

//     // perm.approvedByUserId = approvedByUserId;
//     // perm.approvedAt = new Date();
//     // perm.requiresApproval = false; // clear flag after approval
//     return this.userPermissionRepo.save(perm);
//   }

//   async yemeniApprovePermission(
//     id: string,
//     yemeniApprovedByUserId: string,
//   ): Promise<UserPermission> {
//     const perm = await this.userPermissionRepo.findOne({
//       where: { id, isActive: true },
//     });
//     if (!perm) throw new NotFoundException('Permission override not found');
//     // if (!perm.approvedByUserId)
//     //   throw new BadRequestException('Yemeni approval not required');

//     // perm.approvedByUserId = yemeniApprovedByUserId;
//     // perm.approvedAt = new Date();
//     return this.userPermissionRepo.save(perm);
//   }

//   async getDirectUserPermission(userId: string, scope: RbacScope) {
//     const permissionSet = new Set<string>();
//     const directPermissions = await this.userPermissionRepo.find({
//       where: [
//         // Global scope permissions
//         { userId, scopeType: ScopeType.GLOBAL, scopeId: IsNull() },
//         // Specific scope permissions matching the given scope
//         { userId, scopeType: scope.type, scopeId: scope.id },
//       ],
//       relations: ['permission'],
//     });

//     for (const dp of directPermissions) {
//       // Skip expired permissions
//       if (dp.expiresAt && dp.expiresAt < new Date()) {
//         continue;
//       }

//       if (!dp.isDeny) {
//         // Allow: add permission code
//         if (dp.permission?.permissionCode) {
//           permissionSet.add(dp.permission.permissionCode);
//         }
//       }
//     }
//     for (const dp of directPermissions) {
//       if (dp.expiresAt && dp.expiresAt < new Date()) continue;
//       if (dp.isDeny && dp.permission?.permissionCode) {
//         permissionSet.delete(dp.permission.permissionCode);
//       }
//     }

//     return permissionSet;
//   }
// }

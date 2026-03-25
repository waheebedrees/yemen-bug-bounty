// import {
//   Injectable,
//   Inject,
//   Logger,
//   NotFoundException,
//   BadRequestException,
//   ForbiddenException,
//   ConflictException,
// } from '@nestjs/common';
// import { InjectRepository } from '@nestjs/typeorm';
// import { Repository, EntityManager, In, Not, IsNull, Like } from 'typeorm';

// // Import the service interface and related types
// import {
//   AuthorizationScope,
//   RoleAssignmentOptions,
//   PermissionGrantOptions,
//   UserRoleAssignment,
//   PermissionInterface,
//   RoleInterface,
//   PermissionFilters,
//   RoleFilters,
//   CreateRoleRequest,
//   UpdateRoleRequest,
//   RoleInheritance,
// } from '../../interfaces/responses'; // adjust path

// import { IAuthorizationService } from '../../interfaces/interfaces';
// // Import entities (defined below)
// // import { Role } from './entities/role.entity';
// // import { Permission } from './entities/permission.entity';
// // import { RolePermission } from './entities/role-permission.entity';
// // import { UserRole } from './entities/user-role.entity';
// // import { UserPermission } from './entities/user-permission.entity';
// // import { AuditService } from './audit.service'; // adjust path
// import { PermissionRiskLevel, YemeniVerificationLevel } from '../../enums/enum'; // adjust path

// // ============================================================================
// // TYPEORM ENTITIES (can be moved to separate files later)
// // ============================================================================

// import {
//   Entity,
//   Column,
//   PrimaryGeneratedColumn,
//   CreateDateColumn,
//   UpdateDateColumn,
//   ManyToOne,
//   OneToMany,
//   JoinColumn,
//   Index,
//   Unique,
// } from 'typeorm';

// import { ScopeType } from '../../enums/enum';
// import { ROLES } from 'src/common/constants';

// @Entity('system_roles')
// export class Role {
//   @PrimaryGeneratedColumn('uuid')
//   id: string;

//   @Column({ length: 50, unique: true })
//   roleCode: string;

//   @Column({ length: 100 })
//   roleName: string;

//   @Column({ length: 100, nullable: true })
//   roleNameArabic: string;

//   @Column({ type: 'text', nullable: true })
//   description: string;

//   @Column({ type: 'text', nullable: true })
//   descriptionArabic: string;

//   @Column({ default: false })
//   isSystemRole: boolean;

//   @Column({ default: false })
//   isDefaultRole: boolean;

//   @Column({ default: 100 })
//   precedenceLevel: number;

//   @Column({ default: false })
//   requiresYemeniVerification: boolean;

//   @Column({
//     type: 'enum',
//     enum: YemeniVerificationLevel,
//     default: YemeniVerificationLevel.NONE,
//   })
//   verificationLevelRequired: YemeniVerificationLevel;

//   @Column({ type: 'simple-array', nullable: true })
//   allowedScopeTypes: ScopeType[]; // 'GLOBAL', 'INSTITUTION', 'PROGRAM'

//   @Column({ default: true })
//   isActive: boolean;

//   @Column({ nullable: true })
//   deprecatedAt: Date;

//   @CreateDateColumn()
//   createdAt: Date;

//   @UpdateDateColumn()
//   updatedAt: Date;

//   // Relations
//   @OneToMany(() => RolePermission, (rp) => rp.role)
//   rolePermissions: RolePermission[];

//   @OneToMany(() => UserRole, (ur) => ur.role)
//   userRoles: UserRole[];
// }

// @Entity('permissions')
// export class Permission {
//   @PrimaryGeneratedColumn('uuid')
//   id: string;

//   @Column({ length: 100, unique: true })
//   permissionCode: string;

//   @Column({ length: 200 })
//   permissionName: string;

//   @Column({ length: 200, nullable: true })
//   permissionNameArabic: string;

//   @Column({ type: 'text', nullable: true })
//   description: string;

//   @Column({ type: 'text', nullable: true })
//   descriptionArabic: string;

//   @Column({ length: 50 })
//   permissionCategory: string;

//   @Column({
//     type: 'enum',
//     enum: PermissionRiskLevel,
//     default: 'MEDIUM',
//   })
//   riskLevel: PermissionRiskLevel;

//   @Column({ default: false })
//   requiresYemeniApproval: boolean;

//   @Column({ length: 100, nullable: true })
//   yemeniRegulationReference: string;

//   @Column({ default: true })
//   isActive: boolean;

//   @Column({ nullable: true })
//   deprecatedAt: Date;

//   @CreateDateColumn()
//   createdAt: Date;

//   @UpdateDateColumn()
//   updatedAt: Date;

//   // Relations
//   @OneToMany(() => RolePermission, (rp) => rp.permission)
//   rolePermissions: RolePermission[];
// }

// @Entity('role_permissions')
// @Unique(['roleId', 'permissionId', 'scopeType', 'scopeId'])
// export class RolePermission {
//   @PrimaryGeneratedColumn('uuid')
//   id: string;

//   @Column()
//   roleId: string;

//   @Column()
//   permissionId: string;

//   @Column({ length: 50, default: 'GLOBAL' })
//   scopeType: string;

//   @Column({ nullable: true })
//   scopeId: string; // UUID of institution or program

//   @Column({ default: false })
//   isInherited: boolean;

//   @Column({ nullable: true })
//   inheritedFromRoleId: string;

//   @Column({ nullable: true })
//   grantedById: string; // user who granted

//   @Column({ nullable: true })
//   grantReason: string;

//   @Column({ nullable: true })
//   expiresAt: Date;

//   @Column({ default: true })
//   isActive: boolean;

//   @CreateDateColumn()
//   createdAt: Date;

//   @UpdateDateColumn()
//   updatedAt: Date;

//   // Relations
//   @ManyToOne(() => Role, (role) => role.rolePermissions)
//   @JoinColumn({ name: 'roleId' })
//   role: Role;

//   @ManyToOne(() => Permission, (perm) => perm.rolePermissions)
//   @JoinColumn({ name: 'permissionId' })
//   permission: Permission;
// }

// @Entity('user_roles')
// @Unique(['userId', 'roleId', 'scopeType', 'scopeId'])
// export class UserRole {
//   @PrimaryGeneratedColumn('uuid')
//   id: string;

//   @Column()
//   userId: string;

//   @Column()
//   roleId: string;

//   @Column({ length: 50, default: 'GLOBAL' })
//   scopeType: string;

//   @Column({ nullable: true })
//   scopeId: string;

//   @Column({ nullable: true })
//   assignedById: string;

//   @Column({ nullable: true })
//   assignmentReason: string;

//   @Column({ nullable: true })
//   expiresAt: Date;

//   @Column({ default: true })
//   isActive: boolean;

//   @Column({ default: false })
//   requiresApproval: boolean;

//   @Column({ nullable: true })
//   approvedById: string;

//   @Column({ nullable: true })
//   approvedAt: Date;

//   @Column({ nullable: true })
//   approvalNotes: string;

//   @Column({ default: false })
//   yemeniApprovalRequired: boolean;

//   @Column({ nullable: true })
//   yemeniApprovedById: string;

//   @Column({ nullable: true })
//   yemeniApprovedAt: Date;

//   @CreateDateColumn()
//   createdAt: Date;

//   @UpdateDateColumn()
//   updatedAt: Date;

//   // Relations
//   @ManyToOne(() => Role)
//   @JoinColumn({ name: 'roleId' })
//   role: Role;
// }

// @Entity('user_permissions')
// @Unique(['userId', 'permissionId', 'scopeType', 'scopeId'])
// export class UserPermission {
//   @PrimaryGeneratedColumn('uuid')
//   id: string;

//   @Column()
//   userId: string;

//   @Column()
//   permissionId: string;

//   @Column({ length: 50, default: 'GLOBAL' })
//   scopeType: string;

//   @Column({ nullable: true })
//   scopeId: string;

//   @Column({ default: true })
//   isAllow: boolean;

//   @Column({ default: false })
//   isDeny: boolean;

//   @Column({ default: 100 })
//   precedence: number;

//   @Column({ nullable: true })
//   grantedById: string;

//   @Column({ nullable: true })
//   grantReason: string;

//   @Column({ nullable: true })
//   expiresAt: Date;

//   @Column({ default: true })
//   isActive: boolean;

//   @CreateDateColumn()
//   createdAt: Date;

//   @UpdateDateColumn()
//   updatedAt: Date;

//   // Relations
//   @ManyToOne(() => Permission)
//   @JoinColumn({ name: 'permissionId' })
//   permission: Permission;
// }

// // ============================================================================
// // AUTHORIZATION SERVICE IMPLEMENTATION
// // ============================================================================

// @Injectable()
// export class AuthorizationService implements IAuthorizationService {
//   private readonly logger = new Logger(AuthorizationService.name);

//   constructor(
//     @InjectRepository(Role)
//     private readonly roleRepo: Repository<Role>,
//     @InjectRepository(Permission)
//     private readonly permissionRepo: Repository<Permission>,
//     @InjectRepository(RolePermission)
//     private readonly rolePermissionRepo: Repository<RolePermission>,
//     @InjectRepository(UserRole)
//     private readonly userRoleRepo: Repository<UserRole>,
//     @InjectRepository(UserPermission)
//     private readonly userPermissionRepo: Repository<UserPermission>,
//     // private readonly auditService: AuditService,

//     @Inject('REQUEST') private readonly request: any, // to get current user ID (optional)
//   ) {}

//   // ========================================================================
//   // Permission checks (internal and public)
//   // ========================================================================

//   async checkPermission(
//     userId: string,
//     permission: string,
//     scope?: AuthorizationScope,
//   ): Promise<boolean> {
//     // First check direct user permissions (overrides)
//     const direct = await this.userPermissionRepo.findOne({
//       where: {
//         userId,
//         permission: { permissionCode: permission },
//         scopeType: scope?.institutionId
//           ? 'INSTITUTION'
//           : scope?.programId
//             ? 'PROGRAM'
//             : 'GLOBAL',
//         scopeId: scope?.institutionId || scope?.programId || IsNull(),
//         isActive: true,
//         isAllow: true,
//       },
//     });
//     if (direct) return true;

//     // Check for a deny override (if deny is set, permission is denied regardless of roles)
//     const deny = await this.userPermissionRepo.findOne({
//       where: {
//         userId,
//         permission: { permissionCode: permission },
//         scopeType: scope?.institutionId
//           ? 'INSTITUTION'
//           : scope?.programId
//             ? 'PROGRAM'
//             : 'GLOBAL',
//         scopeId: scope?.institutionId || scope?.programId || IsNull(),
//         isActive: true,
//         isDeny: true,
//       },
//     });
//     if (deny) return false;

//     // Get all roles the user has in this scope (including inherited from broader scopes)
//     const roles = await this.getUserRolesInScope(userId, scope);

//     if (roles.length === 0) return false;

//     // Get all permissions from these roles (including inherited from parent roles)
//     const roleIds = roles.map((r) => r.roleId);
//     const rolePermissions = await this.rolePermissionRepo.find({
//       where: {
//         roleId: In(roleIds),
//         scopeType: scope?.institutionId
//           ? 'INSTITUTION'
//           : scope?.programId
//             ? 'PROGRAM'
//             : 'GLOBAL',
//         scopeId: scope?.institutionId || scope?.programId || IsNull(),
//         isActive: true,
//       },
//       relations: ['permission'],
//     });

//     // Check if any of the role permissions match the requested permission code
//     return rolePermissions.some(
//       (rp) => rp.permission.permissionCode === permission,
//     );
//   }

//   async hasAnyPermission(
//     userId: string,
//     permissions: string[],
//     scope?: AuthorizationScope,
//   ): Promise<boolean> {
//     for (const perm of permissions) {
//       if (await this.checkPermission(userId, perm, scope)) return true;
//     }
//     return false;
//   }

//   async hasAllPermissions(
//     userId: string,
//     permissions: string[],
//     scope?: AuthorizationScope,
//   ): Promise<boolean> {
//     for (const perm of permissions) {
//       if (!(await this.checkPermission(userId, perm, scope))) return false;
//     }
//     return true;
//   }

//   async getUserPermissions(
//     userId: string,
//     scope?: AuthorizationScope,
//   ): Promise<string[]> {
//     // Get direct user permissions
//     const direct = await this.userPermissionRepo.find({
//       where: {
//         userId,
//         scopeType: scope?.institutionId
//           ? 'INSTITUTION'
//           : scope?.programId
//             ? 'PROGRAM'
//             : 'GLOBAL',
//         scopeId: scope?.institutionId || scope?.programId || IsNull(),
//         isActive: true,
//         isAllow: true,
//       },
//       relations: ['permission'],
//     });

//     // Get roles
//     const roles = await this.getUserRolesInScope(userId, scope);
//     const roleIds = roles.map((r) => r.roleId);
//     let rolePerms: RolePermission[] = [];
//     if (roleIds.length > 0) {
//       rolePerms = await this.rolePermissionRepo.find({
//         where: {
//           roleId: In(roleIds),
//           scopeType: scope?.institutionId
//             ? 'INSTITUTION'
//             : scope?.programId
//               ? 'PROGRAM'
//               : 'GLOBAL',
//           scopeId: scope?.institutionId || scope?.programId || IsNull(),
//           isActive: true,
//         },
//         relations: ['permission'],
//       });
//     }

//     // Combine and deduplicate
//     const perms = new Set<string>();
//     direct.forEach((dp) => perms.add(dp.permission.permissionCode));
//     rolePerms.forEach((rp) => perms.add(rp.permission.permissionCode));

//     return Array.from(perms);
//   }

//   // ========================================================================
//   // Role management
//   // ========================================================================

//   async assignRoleToUser(
//     userId: string,
//     roleId: string,
//     // assignorId: string,
//     options?: RoleAssignmentOptions,
//   ): Promise<void> {
//     // Check if role exists and is active
//     const role = await this.roleRepo.findOne({
//       where: { id: roleId, isActive: true },
//     });
//     if (!role) throw new NotFoundException('Role not found or inactive');

//     // Check if the assignor has permission to assign roles
//     const canAssign = await this.checkPermission(assignorId, 'role:assign');
//     if (!canAssign)
//       throw new ForbiddenException('Insufficient permissions to assign roles');

//     // Check scope compatibility
//     if (
//       options?.scopeType &&
//       !role.allowedScopeTypes?.includes(options.scopeType)
//     ) {
//       throw new BadRequestException(
//         `Role cannot be assigned at scope ${options.scopeType}`,
//       );
//     }

//     // If role requires Yemeni verification, check user's verification level
//     if (role.requiresYemeniVerification) {
//       // Assume we have a method to get user's verification level
//       const userLevel = await this.getUserVerificationLevel(userId);
//       const requiredLevel = role.verificationLevelRequired;
//       if (!this.meetsVerificationLevel(userLevel, requiredLevel)) {
//         throw new ForbiddenException(
//           'User does not meet required Yemeni verification level',
//         );
//       }
//     }

//     // Create assignment
//     const userRole = this.userRoleRepo.create({
//       userId,
//       roleId,
//       scopeType: options?.scopeType || 'GLOBAL',
//       scopeId: options?.scopeId,
//       assignedById: assignorId,
//       assignmentReason: options?.reason,
//       expiresAt: options?.expiresAt,
//       isActive: true,
//     });
//     await this.userRoleRepo.save(userRole);

//     // Audit log
//     // await this.auditService.log({
//     //   action: 'ASSIGN_ROLE',
//     //   userId: assignorId,
//     //   entityType: 'USER',
//     //   entityId: userId,
//     //   metadata: { roleId, scope: options },
//     // });
//   }

//   async removeRoleFromUser(
//     userId: string,
//     roleId: string,
//     revokerId: string,
//     scope?: AuthorizationScope,
//   ): Promise<void> {
//     const scopeType = scope?.institutionId
//       ? 'INSTITUTION'
//       : scope?.programId
//         ? 'PROGRAM'
//         : 'GLOBAL';
//     const scopeId = scope?.institutionId || scope?.programId || IsNull();

//     const assignment = await this.userRoleRepo.findOne({
//       where: { userId, roleId, scopeType, scopeId, isActive: true },
//     });
//     if (!assignment) throw new NotFoundException('Role assignment not found');

//     // Check permission to revoke
//     const canRevoke = await this.checkPermission(revokerId, 'role:revoke');
//     if (!canRevoke)
//       throw new ForbiddenException('Insufficient permissions to revoke roles');

//     // Soft delete
//     assignment.isActive = false;
//     await this.userRoleRepo.save(assignment);

//     // await this.auditService.log({
//     //   action: 'REVOKE_ROLE',
//     //   userId: revokerId,
//     //   entityType: 'USER',
//     //   entityId: userId,
//     //   metadata: { roleId, scope },
//     // });
//   }

//   async getUserRoles(
//     userId: string,
//     scope?: AuthorizationScope,
//   ): Promise<UserRoleAssignment[]> {
//     const where: any = { userId, isActive: true };
//     if (scope) {
//       where.scopeType = scope.institutionId
//         ? 'INSTITUTION'
//         : scope.programId
//           ? 'PROGRAM'
//           : 'GLOBAL';
//       where.scopeId = scope.institutionId || scope.programId || null;
//     }
//     const assignments = await this.userRoleRepo.find({
//       where,
//       relations: ['role'],
//     });
//     return assignments.map((a) => ({
//       roleId: a.roleId,
//       roleCode: a.role.roleCode,
//       roleName: a.role.roleName,
//       scopeType: a.scopeType,
//       scopeId: a.scopeId,
//       assignedAt: a.createdAt,
//       expiresAt: a.expiresAt,
//       assignedBy: a.assignedById,
//     }));
//   }

//   async hasRole(
//     userId: string,
//     roleCode: string,
//     scope?: AuthorizationScope,
//   ): Promise<boolean> {
//     const roles = await this.getUserRoles(userId, scope);
//     return roles.some((r) => r.roleCode === roleCode);
//   }

//   async getUsersWithRole(
//     roleId: string,
//     scope?: AuthorizationScope,
//   ): Promise<string[]> {
//     const where: any = { roleId, isActive: true };
//     if (scope) {
//       where.scopeType = scope.institutionId
//         ? 'INSTITUTION'
//         : scope.programId
//           ? 'PROGRAM'
//           : 'GLOBAL';
//       where.scopeId = scope.institutionId || scope.programId || null;
//     }
//     const assignments = await this.userRoleRepo.find({ where });
//     return assignments.map((a) => a.userId);
//   }

//   // ========================================================================
//   // Direct user permissions
//   // ========================================================================

//   async grantUserPermission(
//     userId: string,
//     permissionId: string,
//     grantorId: string,
//     options?: PermissionGrantOptions,
//   ): Promise<void> {
//     const perm = await this.permissionRepo.findOne({
//       where: { id: permissionId, isActive: true },
//     });
//     if (!perm) throw new NotFoundException('Permission not found');

//     const canGrant = await this.checkPermission(grantorId, 'permission:grant');
//     if (!canGrant)
//       throw new ForbiddenException(
//         'Insufficient permissions to grant permissions',
//       );

//     const userPerm = this.userPermissionRepo.create({
//       userId,
//       permissionId,
//       scopeType: options?.scopeType || ScopeType.GLOBAL,
//       scopeId: options?.scopeId,
//       isAllow: !options?.isDeny,
//       isDeny: options?.isDeny || false,
//       precedence: options?.precedence || 100,
//       grantedById: grantorId,
//       grantReason: options?.reason,
//       expiresAt: options?.expiresAt,
//       isActive: true,
//     });
//     await this.userPermissionRepo.save(userPerm);

//     // await this.auditService.log({
//     //   action: 'GRANT_PERMISSION',
//     //   userId: grantorId,
//     //   entityType: 'USER',
//     //   entityId: userId,
//     //   metadata: { permissionId, options },
//     // });
//   }

//   async revokeUserPermission(
//     userId: string,
//     permissionId: string,
//     revokerId: string,
//     scope?: AuthorizationScope,
//   ): Promise<void> {
//     const scopeType = scope?.institutionId
//       ? 'INSTITUTION'
//       : scope?.programId
//         ? 'PROGRAM'
//         : 'GLOBAL';
//     const scopeId = scope?.institutionId || scope?.programId || IsNull();

//     const userPerm = await this.userPermissionRepo.findOne({
//       where: { userId, permissionId, scopeType, scopeId, isActive: true },
//     });
//     if (!userPerm) throw new NotFoundException('User permission not found');

//     const canRevoke = await this.checkPermission(
//       revokerId,
//       'permission:revoke',
//     );
//     if (!canRevoke)
//       throw new ForbiddenException(
//         'Insufficient permissions to revoke permissions',
//       );

//     userPerm.isActive = false;
//     await this.userPermissionRepo.save(userPerm);

//     // await this.auditService.log({
//     //   action: 'REVOKE_PERMISSION',
//     //   userId: revokerId,
//     //   entityType: 'USER',
//     //   entityId: userId,
//     //   metadata: { permissionId, scope },
//     // });
//   }

//   // ========================================================================
//   // Role-permission assignments
//   // ========================================================================

//   async assignPermissionToRole(
//     roleId: string,
//     permissionId: string,
//     grantorId: string,
//     options?: PermissionGrantOptions,
//   ): Promise<void> {
//     const role = await this.roleRepo.findOne({
//       where: { id: roleId, isActive: true },
//     });
//     if (!role) throw new NotFoundException('Role not found');

//     const perm = await this.permissionRepo.findOne({
//       where: { id: permissionId, isActive: true },
//     });
//     if (!perm) throw new NotFoundException('Permission not found');

//     const canManage = await this.checkPermission(grantorId, 'role:manage');
//     if (!canManage)
//       throw new ForbiddenException(
//         'Insufficient permissions to manage role permissions',
//       );

//     const rp = this.rolePermissionRepo.create({
//       roleId,
//       permissionId,
//       scopeType: options?.scopeType || 'GLOBAL',
//       scopeId: options?.scopeId,
//       grantedById: grantorId,
//       grantReason: options?.reason,
//       expiresAt: options?.expiresAt,
//       isActive: true,
//     });
//     await this.rolePermissionRepo.save(rp);

//     // await this.auditService.log({
//     //   action: 'ASSIGN_PERMISSION_TO_ROLE',
//     //   userId: grantorId,
//     //   entityType: 'ROLE',
//     //   entityId: roleId,
//     //   metadata: { permissionId, options },
//     // });
//   }

//   async removePermissionFromRole(
//     roleId: string,
//     permissionId: string,
//     revokerId: string,
//     scope?: AuthorizationScope,
//   ): Promise<void> {
//     const scopeType = scope?.institutionId
//       ? 'INSTITUTION'
//       : scope?.programId
//         ? 'PROGRAM'
//         : 'GLOBAL';
//     const scopeId = scope?.institutionId || scope?.programId || IsNull();

//     const rp = await this.rolePermissionRepo.findOne({
//       where: { roleId, permissionId, scopeType, scopeId, isActive: true },
//     });
//     if (!rp)
//       throw new NotFoundException('Role-permission assignment not found');

//     const canManage = await this.checkPermission(revokerId, 'role:manage');
//     if (!canManage)
//       throw new ForbiddenException(
//         'Insufficient permissions to manage role permissions',
//       );

//     rp.isActive = false;
//     await this.rolePermissionRepo.save(rp);

//     // await this.auditService.log({
//     //   action: 'REMOVE_PERMISSION_FROM_ROLE',
//     //   userId: revokerId,
//     //   entityType: 'ROLE',
//     //   entityId: roleId,
//     //   metadata: { permissionId, scope },
//     // });
//   }

//   async getRolePermissions(
//     roleId: string,
//     scope?: AuthorizationScope,
//   ): Promise<PermissionInterface[]> {
//     const where: any = { roleId, isActive: true };
//     if (scope) {
//       where.scopeType = scope.institutionId
//         ? 'INSTITUTION'
//         : scope.programId
//           ? 'PROGRAM'
//           : 'GLOBAL';
//       where.scopeId = scope.institutionId || scope.programId || IsNull();
//     }
//     const rps = await this.rolePermissionRepo.find({
//       where,
//       relations: ['permission'],
//     });
//     return rps.map((rp) => this.mapPermissionToInterface(rp.permission));
//   }

//   // ========================================================================
//   // Resource ownership helpers
//   // ========================================================================

//   async checkResourcePermission(
//     userId: string,
//     resourceOwnerId: string,
//     permissionAny: string,
//     permissionOwn: string,
//     scope?: AuthorizationScope,
//   ): Promise<boolean> {
//     if (userId === resourceOwnerId) {
//       return this.checkPermission(userId, permissionOwn, scope);
//     }
//     return this.checkPermission(userId, permissionAny, scope);
//   }

//   // ========================================================================
//   // Permission and role listing
//   // ========================================================================

//   async listPermissions(
//     filters?: PermissionFilters,
//   ): Promise<PermissionInterface[]> {
//     const qb = this.permissionRepo.createQueryBuilder('p');
//     if (filters?.category)
//       qb.andWhere('p.permissionCategory = :category', {
//         category: filters.category,
//       });
//     if (filters?.riskLevel)
//       qb.andWhere('p.riskLevel = :riskLevel', { riskLevel: filters.riskLevel });
//     if (filters?.isActive !== undefined)
//       qb.andWhere('p.isActive = :isActive', { isActive: filters.isActive });
//     if (filters?.search) {
//       qb.andWhere(
//         '(p.permissionCode ILIKE :search OR p.permissionName ILIKE :search)',
//         {
//           search: `%${filters.search}%`,
//         },
//       );
//     }
//     const perms = await qb.getMany();
//     return perms.map((p) => this.mapPermissionToInterface(p));
//   }
//   async listRoles(filters?: RoleFilters): Promise<RoleInterface[]> {
//     const qb = this.roleRepo.createQueryBuilder('r');
//     if (filters?.isSystemRole !== undefined)
//       qb.andWhere('r.isSystemRole = :isSystemRole', {
//         isSystemRole: filters.isSystemRole,
//       });
//     if (filters?.isDefaultRole !== undefined)
//       qb.andWhere('r.isDefaultRole = :isDefaultRole', {
//         isDefaultRole: filters.isDefaultRole,
//       });
//     if (filters?.isActive !== undefined)
//       qb.andWhere('r.isActive = :isActive', { isActive: filters.isActive });
//     if (filters?.allowedScopeType) {
//       qb.andWhere(':allowedScopeType = ANY(r.allowedScopeTypes)', {
//         allowedScopeType: filters.allowedScopeType,
//       });
//     }
//     if (filters?.search) {
//       qb.andWhere('(r.roleCode ILIKE :search OR r.roleName ILIKE :search)', {
//         search: `%${filters.search}%`,
//       });
//     }
//     const roles = await qb.getMany();
//     return roles.map((r) => this.mapRoleToInterface(r));
//   }

//   // ========================================================================
//   // Role CRUD
//   // ========================================================================

//   async createRole(
//     data: CreateRoleRequest,
//     creatorId: string,
//   ): Promise<RoleInterface> {
//     // Check permission
//     const canCreate = await this.checkPermission(creatorId, 'role:create');
//     if (!canCreate)
//       throw new ForbiddenException('Insufficient permissions to create roles');

//     // Check code uniqueness
//     const existing = await this.roleRepo.findOne({
//       where: { roleCode: data.code },
//     });
//     if (existing) throw new ConflictException('Role code already exists');

//     const role = this.roleRepo.create({
//       roleCode: data.code,
//       roleName: data.name,
//       roleNameArabic: data.nameArabic,
//       description: data.description,
//       descriptionArabic: data.descriptionArabic,
//       allowedScopeTypes: data.allowedScopeTypes,
//       isSystemRole: data.isSystemRole ?? false,
//       isDefaultRole: data.isDefaultRole ?? false,
//       precedenceLevel: data.precedenceLevel ?? 100,
//       requiresYemeniVerification: data.requiresYemeniVerification ?? false,
//       verificationLevelRequired:
//         data.verificationLevelRequired ?? YemeniVerificationLevel.NONE,
//       isActive: true,
//     });
//     const saved = await this.roleRepo.save(role);

//     // await this.auditService.log({
//     //   action: 'CREATE_ROLE',
//     //   userId: creatorId,
//     //   entityType: 'ROLE',
//     //   entityId: role.id,
//     //   metadata: data,
//     // });

//     return this.mapRoleToInterface(saved);
//   }

//   async updateRole(
//     roleId: string,
//     data: UpdateRoleRequest,
//     updaterId: string,
//   ): Promise<RoleInterface> {
//     const role = await this.roleRepo.findOne({ where: { id: roleId } });
//     if (!role) throw new NotFoundException('Role not found');

//     // System roles may have restrictions
//     if (role.isSystemRole) {
//       const canEditSystem = await this.checkPermission(
//         updaterId,
//         'role:edit:system',
//       );
//       if (!canEditSystem) {
//         throw new ForbiddenException('Cannot modify system roles');
//       }
//     } else {
//       const canEdit = await this.checkPermission(updaterId, 'role:edit');
//       if (!canEdit)
//         throw new ForbiddenException(
//           'Insufficient permissions to update roles',
//         );
//     }

//     // Update fields
//     Object.assign(role, data);
//     const saved = await this.roleRepo.save(role);

//     // await this.auditService.log({
//     //   action: 'UPDATE_ROLE',
//     //   userId: updaterId,
//     //   entityType: 'ROLE',
//     //   entityId: roleId,
//     //   metadata: data,
//     // });

//     // Audit
//     return this.mapRoleToInterface(saved);
//   }

//   async deleteRole(roleId: string, deleterId: string): Promise<void> {
//     const role = await this.roleRepo.findOne({ where: { id: roleId } });
//     if (!role) throw new NotFoundException('Role not found');
//     if (role.isSystemRole) {
//       throw new ForbiddenException('Cannot delete system roles');
//     }

//     // Check if any users are assigned to this role
//     const assignments = await this.userRoleRepo.count({
//       where: { roleId, isActive: true },
//     });
//     if (assignments > 0) {
//       throw new BadRequestException(
//         'Cannot delete role with active assignments',
//       );
//     }

//     const canDelete = await this.checkPermission(deleterId, 'role:delete');
//     if (!canDelete)
//       throw new ForbiddenException('Insufficient permissions to delete roles');

//     // Soft delete (or hard delete – here we soft delete)
//     role.isActive = false;
//     role.deprecatedAt = new Date();
//     await this.roleRepo.save(role);

//     // await this.auditService.log({
//     //   action: 'DELETE_ROLE',
//     //   userId: deleterId,
//     //   entityType: 'ROLE',
//     //   entityId: roleId,
//     // });
//   }

//   // ========================================================================
//   // Role inheritance (optional)
//   // ========================================================================

//   async setRoleInheritance(
//     roleId: string,
//     inheritsFromRoleId: string | null,
//     updaterId: string,
//   ): Promise<void> {
//     // For simplicity, we might store inheritance in a separate table.
//     // Since we have `inheritedFromRoleId` in RolePermission, but that's per-permission.
//     // For full role inheritance, we need a RoleInheritance entity.
//     // This is a placeholder.
//     throw new Error('Not implemented');
//   }

//   async getRoleInheritance(roleId: string): Promise<RoleInheritance> {
//     throw new Error('Not implemented');
//   }

//   // ========================================================================
//   // Program‑scoped helpers
//   // ========================================================================

//   async assignProgramRole(
//     userId: string,
//     roleId: string,
//     programId: string,
//     assignorId: string,
//     options?: Omit<RoleAssignmentOptions, 'scopeType' | 'scopeId'>,
//   ): Promise<void> {
//     return this.assignRoleToUser(userId, roleId, assignorId, {
//       ...options,
//       scopeType: ScopeType.PROGRAM,
//       scopeId: programId,
//     });
//   }

//   async removeProgramRole(
//     userId: string,
//     roleId: string,
//     programId: string,
//     revokerId: string,
//   ): Promise<void> {
//     return this.removeRoleFromUser(userId, roleId, revokerId, { programId });
//   }

//   async getUsersWithProgramRole(
//     roleId: string,
//     programId: string,
//   ): Promise<string[]> {
//     return this.getUsersWithRole(roleId, { programId });
//   }

//   async getUserProgramRoles(
//     userId: string,
//     programId: string,
//   ): Promise<UserRoleAssignment[]> {
//     return this.getUserRoles(userId, { programId });
//   }

//   async checkProgramPermission(
//     userId: string,
//     permission: string,
//     programId: string,
//   ): Promise<boolean> {
//     return this.checkPermission(userId, permission, { programId });
//   }

//   async getUserProgramPermissions(
//     userId: string,
//     programId: string,
//   ): Promise<string[]> {
//     return this.getUserPermissions(userId, { programId });
//   }

//   async isProgramRole(roleId: string): Promise<boolean> {
//     const role = await this.roleRepo.findOne({ where: { id: roleId } });
//     return role?.allowedScopeTypes?.includes(ScopeType.PROGRAM) ?? false;
//   }

//   async getProgramRoles(): Promise<RoleInterface[]> {
//     const roles = await this.roleRepo.find({
//       where: { allowedScopeTypes: In([ScopeType.PROGRAM]), isActive: true },
//       order: { precedenceLevel: 'ASC' },
//     });
//     return roles
//       .filter((r) => r.allowedScopeTypes.includes(ScopeType.PROGRAM))
//       .map((r) => this.mapRoleToInterface(r));
//   }

//   async canManageProgram(userId: string, programId: string): Promise<boolean> {
//     return this.checkPermission(userId, 'program:manage', { programId });
//   }

//   async canReviewProgramReports(
//     userId: string,
//     programId: string,
//   ): Promise<boolean> {
//     return this.checkPermission(userId, 'program:reports:review', {
//       programId,
//     });
//   }

//   async canTriageProgramReports(
//     userId: string,
//     programId: string,
//   ): Promise<boolean> {
//     return this.checkPermission(userId, 'program:reports:triage', {
//       programId,
//     });
//   }

//   async canViewProgramReports(
//     userId: string,
//     programId: string,
//   ): Promise<boolean> {
//     return this.checkPermission(userId, 'program:reports:view', { programId });
//   }

//   async canManageProgramAccess(
//     userId: string,
//     programId: string,
//   ): Promise<boolean> {
//     return this.checkPermission(userId, 'program:access:manage', { programId });
//   }

//   private async hasRoles(
//     userId: string,
//     roleCodes: string[],
//   ): Promise<boolean> {
//     const count = await this.userRoleRepo
//       .createQueryBuilder('ur')
//       .innerJoin('ur.role', 'role')
//       .where('ur.user_id = :userId', { userId })
//       .andWhere('ur.isActive = true')
//       .andWhere('role.roleCode IN (:...roleCodes)', { roleCodes })
//       .getCount();
//     return count > 0;
//   }
//   async isAdmin(userId: string): Promise<boolean> {
//     return this.hasRoles(userId, [ROLES.PLATFORM_ADMIN]);
//   }

//   async isComplianceOfficer(userId: string): Promise<boolean> {
//     return this.hasRoles(userId, [
//       ROLES.COMPLIANCE_OFFICER,
//       ROLES.YEMENI_AUDITOR,
//       ROLES.YEMENI_COMPLIANCE_MANAGER,
//     ]);
//   }

//   // ========================================================================
//   // Private helpers
//   // ========================================================================

//   private async getUserRolesInScope(
//     userId: string,
//     scope?: AuthorizationScope,
//   ): Promise<UserRole[]> {
//     // We need to consider that a user may have roles at broader scopes that also apply.
//     // For example, if scope is program, we also include roles assigned at institution and global.
//     const whereConditions: any[] = [{ userId, isActive: true }];

//     if (scope) {
//       if (scope.programId) {
//         // Include roles at program, institution (if program belongs to institution), and global
//         // We need to get the institutionId from the program (via a service)
//         // For now, assume we have a method to get institutionId.
//         const institutionId = await this.getInstitutionIdForProgram(
//           scope.programId,
//         );
//         whereConditions.push({
//           userId,
//           isActive: true,
//           scopeType: 'PROGRAM',
//           scopeId: scope.programId,
//         });
//         if (institutionId) {
//           whereConditions.push({
//             userId,
//             isActive: true,
//             scopeType: 'INSTITUTION',
//             scopeId: institutionId,
//           });
//         }
//         whereConditions.push({
//           userId,
//           isActive: true,
//           scopeType: 'GLOBAL',
//           scopeId: null,
//         });
//       } else if (scope.institutionId) {
//         whereConditions.push({
//           userId,
//           isActive: true,
//           scopeType: 'INSTITUTION',
//           scopeId: scope.institutionId,
//         });
//         whereConditions.push({
//           userId,
//           isActive: true,
//           scopeType: 'GLOBAL',
//           scopeId: null,
//         });
//       }
//     } else {
//       // No scope – only global roles
//       whereConditions.push({
//         userId,
//         isActive: true,
//         scopeType: 'GLOBAL',
//         scopeId: null,
//       });
//     }

//     // Combine with OR
//     const assignments = await this.userRoleRepo.find({
//       where: whereConditions,
//     });

//     return assignments;
//   }

//   private async getInstitutionIdForProgram(
//     programId: string,
//   ): Promise<string | null> {
//     // This would call a program service or repository
//     // Placeholder
//     return null;
//   }

//   private async getUserVerificationLevel(
//     userId: string,
//   ): Promise<YemeniVerificationLevel> {
//     // Call user service or repository
//     // Placeholder
//     return YemeniVerificationLevel.NONE;
//   }

//   private meetsVerificationLevel(
//     userLevel: YemeniVerificationLevel,
//     required: YemeniVerificationLevel,
//   ): boolean {
//     const order = {
//       [YemeniVerificationLevel.NONE]: 0,
//       [YemeniVerificationLevel.BASIC]: 1,
//       [YemeniVerificationLevel.ACADEMIC]: 2,
//       [YemeniVerificationLevel.FULL]: 3,
//       [YemeniVerificationLevel.GOVERNMENT]: 4,
//     };
//     return order[userLevel] >= order[required];
//   }

//   private mapPermissionToInterface(perm: Permission): PermissionInterface {
//     return {
//       id: perm.id,
//       code: perm.permissionCode,
//       name: perm.permissionName,
//       nameArabic: perm.permissionNameArabic,
//       description: perm.description,
//       descriptionArabic: perm.descriptionArabic,
//       category: perm.permissionCategory,
//       riskLevel: perm.riskLevel as any, // cast if needed
//       requiresYemeniApproval: perm.requiresYemeniApproval,
//       isActive: perm.isActive,
//       createdAt: perm.createdAt,
//       updatedAt: perm.updatedAt,
//     };
//   }

//   private mapRoleToInterface(role: Role): RoleInterface {
//     return {
//       id: role.id,
//       code: role.roleCode,
//       name: role.roleName,
//       nameArabic: role.roleNameArabic,
//       description: role.description,
//       descriptionArabic: role.descriptionArabic,
//       allowedScopeTypes: role.allowedScopeTypes as any,
//       isSystemRole: role.isSystemRole,
//       isDefaultRole: role.isDefaultRole,
//       precedenceLevel: role.precedenceLevel,
//       requiresYemeniVerification: role.requiresYemeniVerification,
//       verificationLevelRequired: role.verificationLevelRequired as any,
//       isActive: role.isActive,
//       createdAt: role.createdAt,
//       updatedAt: role.updatedAt,
//     };
//   }
// }
